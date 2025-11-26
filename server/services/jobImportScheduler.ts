import { getJobImportSources, updateJobImportSource } from "../db";
import { jobImportService } from "./jobImportService";

/**
 * Job Import Scheduler
 * Automatically syncs active import sources based on their configured frequency
 */
class JobImportScheduler {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;
  private readonly CHECK_INTERVAL_MS = 60 * 60 * 1000; // Check every hour

  /**
   * Start the scheduler
   */
  start() {
    if (this.isRunning) {
      console.log("[JobImportScheduler] Already running");
      return;
    }

    console.log("[JobImportScheduler] Starting automated scheduler");
    this.isRunning = true;

    // Run immediately on start
    this.checkAndSyncSources();

    // Then run every hour
    this.intervalId = setInterval(() => {
      this.checkAndSyncSources();
    }, this.CHECK_INTERVAL_MS);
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
    console.log("[JobImportScheduler] Stopped");
  }

  /**
   * Check all active sources and sync if needed
   */
  private async checkAndSyncSources() {
    try {
      console.log("[JobImportScheduler] Checking sources for scheduled sync");
      
      const sources = await getJobImportSources();
      const activeSources = sources.filter(s => s.isActive);

      console.log(`[JobImportScheduler] Found ${activeSources.length} active sources`);

      for (const source of activeSources) {
        try {
          if (this.shouldSync(source)) {
            console.log(`[JobImportScheduler] Triggering sync for source: ${source.name}`);
            
            // Update last sync attempt time
            await updateJobImportSource(source.id, {
              lastSyncAt: new Date(),
            });

            // Trigger sync (don't await to allow parallel processing)
            jobImportService.syncSource(source.id).then(result => {
              if (result.success) {
                console.log(`[JobImportScheduler] Sync completed for ${source.name}: ${result.jobsImported} imported, ${result.jobsUpdated} updated`);
              } else {
                console.error(`[JobImportScheduler] Sync failed for ${source.name}: ${result.error}`);
              }
            }).catch(error => {
              console.error(`[JobImportScheduler] Sync error for ${source.name}:`, error);
            });
          }
        } catch (error) {
          console.error(`[JobImportScheduler] Error processing source ${source.name}:`, error);
        }
      }
    } catch (error) {
      console.error("[JobImportScheduler] Error in checkAndSyncSources:", error);
    }
  }

  /**
   * Determine if a source should be synced based on frequency and last sync time
   */
  private shouldSync(source: any): boolean {
    // If never synced, sync now
    if (!source.lastSyncAt) {
      return true;
    }

    const now = new Date();
    const lastSync = new Date(source.lastSyncAt);
    const hoursSinceLastSync = (now.getTime() - lastSync.getTime()) / (1000 * 60 * 60);

    // Sync if the configured frequency has elapsed
    return hoursSinceLastSync >= source.syncFrequency;
  }

  /**
   * Get scheduler status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      checkInterval: this.CHECK_INTERVAL_MS,
    };
  }

  /**
   * Manually trigger a check (for testing)
   */
  async triggerCheck() {
    await this.checkAndSyncSources();
  }
}

// Export singleton instance
export const jobImportScheduler = new JobImportScheduler();
