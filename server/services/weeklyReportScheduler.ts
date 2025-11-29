import { weeklyImportReportService } from "./weeklyImportReport";

/**
 * Weekly Report Scheduler
 * Manages scheduled delivery of weekly import performance reports
 */
class WeeklyReportScheduler {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;
  private lastRunTime: Date | null = null;
  private nextRunTime: Date | null = null;

  /**
   * Start the scheduler
   * Runs every Monday at 8:00 AM
   */
  start() {
    if (this.isRunning) {
      console.log("[WeeklyReportScheduler] Already running");
      return;
    }

    this.isRunning = true;
    console.log("[WeeklyReportScheduler] Starting scheduler");

    // Check immediately on start
    this.checkAndSendReport();

    // Then check every hour
    this.intervalId = setInterval(() => {
      this.checkAndSendReport();
    }, 60 * 60 * 1000); // Check every hour

    console.log("[WeeklyReportScheduler] Scheduler started - checking every hour");
  }

  /**
   * Stop the scheduler
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("[WeeklyReportScheduler] Scheduler stopped");
  }

  /**
   * Check if it's time to send the report and send if needed
   */
  private async checkAndSendReport() {
    try {
      const now = new Date();
      
      // Check if it's Monday (1) and between 8:00 AM and 9:00 AM
      const isMonday = now.getDay() === 1;
      const hour = now.getHours();
      const isTargetHour = hour === 8;

      if (!isMonday || !isTargetHour) {
        // Calculate next run time for logging
        this.calculateNextRunTime();
        return;
      }

      // Check if we already sent today
      if (this.lastRunTime) {
        const lastRunDate = new Date(this.lastRunTime);
        const isSameDay = 
          lastRunDate.getFullYear() === now.getFullYear() &&
          lastRunDate.getMonth() === now.getMonth() &&
          lastRunDate.getDate() === now.getDate();

        if (isSameDay) {
          console.log("[WeeklyReportScheduler] Report already sent today");
          return;
        }
      }

      console.log("[WeeklyReportScheduler] Sending weekly report...");
      const result = await weeklyImportReportService.sendWeeklyReport();

      if (result.success) {
        this.lastRunTime = now;
        console.log("[WeeklyReportScheduler] Weekly report sent successfully");
      } else {
        console.error("[WeeklyReportScheduler] Failed to send report:", result.error);
      }

      this.calculateNextRunTime();
    } catch (error) {
      console.error("[WeeklyReportScheduler] Error in checkAndSendReport:", error);
    }
  }

  /**
   * Calculate the next scheduled run time
   */
  private calculateNextRunTime() {
    const now = new Date();
    const next = new Date(now);

    // Find next Monday at 8 AM
    const daysUntilMonday = (8 - now.getDay()) % 7 || 7;
    next.setDate(now.getDate() + daysUntilMonday);
    next.setHours(8, 0, 0, 0);

    // If we're past 8 AM on Monday, schedule for next Monday
    if (now.getDay() === 1 && now.getHours() >= 9) {
      next.setDate(next.getDate() + 7);
    }

    this.nextRunTime = next;
  }

  /**
   * Manually trigger report sending (for testing)
   */
  async triggerNow(): Promise<{ success: boolean; error?: string }> {
    console.log("[WeeklyReportScheduler] Manually triggering report...");
    const result = await weeklyImportReportService.sendWeeklyReport();
    
    if (result.success) {
      this.lastRunTime = new Date();
      this.calculateNextRunTime();
    }
    
    return result;
  }

  /**
   * Get scheduler status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      lastRunTime: this.lastRunTime,
      nextRunTime: this.nextRunTime,
    };
  }
}

export const weeklyReportScheduler = new WeeklyReportScheduler();
