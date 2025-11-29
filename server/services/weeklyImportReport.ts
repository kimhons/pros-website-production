import { importAnalyticsService } from "./importAnalyticsService";
import { getDb } from "../db";
import { jobImportSources } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Weekly Import Report Service
 * Generates comprehensive weekly performance reports for job import system
 */

export interface WeeklyReportData {
  weekStart: Date;
  weekEnd: Date;
  totalJobsImported: number;
  totalJobsUpdated: number;
  totalJobsSkipped: number;
  overallSuccessRate: number;
  overallDuplicateRate: number;
  topSources: Array<{
    name: string;
    imported: number;
    successRate: number;
  }>;
  issuesDetected: Array<{
    sourceName: string;
    issue: string;
    severity: "high" | "medium" | "low";
  }>;
  weekOverWeekChange: {
    importsChange: number;
    successRateChange: number;
  };
}

class WeeklyImportReportService {
  /**
   * Generate weekly report data
   */
  async generateReportData(): Promise<WeeklyReportData> {
    const now = new Date();
    const weekEnd = new Date(now);
    weekEnd.setHours(23, 59, 59, 999);
    
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 7);
    weekStart.setHours(0, 0, 0, 0);

    // Get previous week for comparison
    const prevWeekEnd = new Date(weekStart);
    prevWeekEnd.setMilliseconds(-1);
    const prevWeekStart = new Date(prevWeekEnd);
    prevWeekStart.setDate(prevWeekStart.getDate() - 7);
    prevWeekStart.setHours(0, 0, 0, 0);

    // Get top sources for current week
    const topSources = await importAnalyticsService.getTopSources({
      startDate: weekStart,
      endDate: weekEnd,
      limit: 5,
    });

    // Calculate overall metrics
    let totalJobsImported = 0;
    let totalJobsUpdated = 0;
    let totalJobsSkipped = 0;
    let totalDuplicates = 0;
    let totalSuccesses = 0;
    let totalFailures = 0;

    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const allSources = await db.select().from(jobImportSources);

    for (const source of allSources) {
      const analytics = await importAnalyticsService.getSourceAnalytics({
        sourceId: source.id,
        startDate: weekStart,
        endDate: weekEnd,
      });

      totalJobsImported += analytics.totalJobsImported;
      totalJobsUpdated += analytics.totalJobsUpdated;
      totalJobsSkipped += analytics.totalJobsSkipped;
      
      // Calculate duplicates from rate
      const duplicates = Math.round(
        (analytics.duplicateDetectionRate / 100) * 
        (analytics.totalJobsImported + analytics.totalJobsSkipped)
      );
      totalDuplicates += duplicates;

      // Calculate successes/failures from rate
      const totalSyncs = analytics.dailyMetrics.reduce(
        (sum, m) => sum + m.syncSuccessCount + m.syncFailureCount, 
        0
      );
      const successes = Math.round((analytics.syncSuccessRate / 100) * totalSyncs);
      totalSuccesses += successes;
      totalFailures += (totalSyncs - successes);
    }

    const overallSuccessRate = totalSuccesses + totalFailures > 0
      ? (totalSuccesses / (totalSuccesses + totalFailures)) * 100
      : 0;

    const overallDuplicateRate = totalJobsImported + totalDuplicates > 0
      ? (totalDuplicates / (totalJobsImported + totalDuplicates)) * 100
      : 0;

    // Get previous week metrics for comparison
    let prevWeekImports = 0;
    let prevWeekSuccesses = 0;
    let prevWeekFailures = 0;

    for (const source of allSources) {
      const prevAnalytics = await importAnalyticsService.getSourceAnalytics({
        sourceId: source.id,
        startDate: prevWeekStart,
        endDate: prevWeekEnd,
      });

      prevWeekImports += prevAnalytics.totalJobsImported;
      
      const totalSyncs = prevAnalytics.dailyMetrics.reduce(
        (sum, m) => sum + m.syncSuccessCount + m.syncFailureCount,
        0
      );
      const successes = Math.round((prevAnalytics.syncSuccessRate / 100) * totalSyncs);
      prevWeekSuccesses += successes;
      prevWeekFailures += (totalSyncs - successes);
    }

    const prevWeekSuccessRate = prevWeekSuccesses + prevWeekFailures > 0
      ? (prevWeekSuccesses / (prevWeekSuccesses + prevWeekFailures)) * 100
      : 0;

    const importsChange = prevWeekImports > 0
      ? ((totalJobsImported - prevWeekImports) / prevWeekImports) * 100
      : 0;

    const successRateChange = prevWeekSuccessRate > 0
      ? overallSuccessRate - prevWeekSuccessRate
      : 0;

    // Detect issues
    const issuesDetected: WeeklyReportData["issuesDetected"] = [];

    for (const source of allSources) {
      const analytics = await importAnalyticsService.getSourceAnalytics({
        sourceId: source.id,
        startDate: weekStart,
        endDate: weekEnd,
      });

      // Check for low success rate
      if (analytics.syncSuccessRate < 70 && analytics.syncSuccessRate > 0) {
        issuesDetected.push({
          sourceName: source.name,
          issue: `Low success rate: ${analytics.syncSuccessRate.toFixed(1)}%`,
          severity: analytics.syncSuccessRate < 50 ? "high" : "medium",
        });
      }

      // Check for no imports
      if (analytics.totalJobsImported === 0 && source.isActive) {
        issuesDetected.push({
          sourceName: source.name,
          issue: "No jobs imported this week",
          severity: "medium",
        });
      }

      // Check for high duplicate rate
      if (analytics.duplicateDetectionRate > 80) {
        issuesDetected.push({
          sourceName: source.name,
          issue: `Very high duplicate rate: ${analytics.duplicateDetectionRate.toFixed(1)}%`,
          severity: "low",
        });
      }
    }

    return {
      weekStart,
      weekEnd,
      totalJobsImported,
      totalJobsUpdated,
      totalJobsSkipped,
      overallSuccessRate: Math.round(overallSuccessRate * 10) / 10,
      overallDuplicateRate: Math.round(overallDuplicateRate * 10) / 10,
      topSources: topSources.map(s => ({
        name: s.sourceName,
        imported: s.totalImported,
        successRate: s.successRate,
      })),
      issuesDetected,
      weekOverWeekChange: {
        importsChange: Math.round(importsChange * 10) / 10,
        successRateChange: Math.round(successRateChange * 10) / 10,
      },
    };
  }

  /**
   * Generate HTML email for weekly report
   */
  generateReportEmail(data: WeeklyReportData): string {
    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", { 
        month: "short", 
        day: "numeric", 
        year: "numeric" 
      });
    };

    const getChangeIndicator = (value: number) => {
      if (value > 0) return `<span style="color: #16a34a;">▲ +${value.toFixed(1)}%</span>`;
      if (value < 0) return `<span style="color: #dc2626;">▼ ${value.toFixed(1)}%</span>`;
      return '<span style="color: #6b7280;">— 0%</span>';
    };

    const getSeverityColor = (severity: string) => {
      switch (severity) {
        case "high": return "#dc2626";
        case "medium": return "#f59e0b";
        case "low": return "#3b82f6";
        default: return "#6b7280";
      }
    };

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Weekly Import Performance Report</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 32px; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                📊 Weekly Import Report
              </h1>
              <p style="margin: 8px 0 0 0; color: #e0e7ff; font-size: 16px;">
                ${formatDate(data.weekStart)} - ${formatDate(data.weekEnd)}
              </p>
            </td>
          </tr>

          <!-- Summary Metrics -->
          <tr>
            <td style="padding: 32px;">
              <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 20px; font-weight: 600;">
                📈 Performance Summary
              </h2>
              
              <table width="100%" cellpadding="12" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 6px;">
                <tr style="background-color: #f9fafb;">
                  <td style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
                    <div style="font-size: 14px; color: #6b7280; margin-bottom: 4px;">Total Jobs Imported</div>
                    <div style="font-size: 32px; font-weight: 700; color: #1f2937;">
                      ${data.totalJobsImported.toLocaleString()}
                    </div>
                    <div style="font-size: 14px; margin-top: 4px;">
                      ${getChangeIndicator(data.weekOverWeekChange.importsChange)} vs last week
                    </div>
                  </td>
                  <td style="padding: 16px; border-bottom: 1px solid #e5e7eb; border-left: 1px solid #e5e7eb;">
                    <div style="font-size: 14px; color: #6b7280; margin-bottom: 4px;">Jobs Updated</div>
                    <div style="font-size: 32px; font-weight: 700; color: #2563eb;">
                      ${data.totalJobsUpdated.toLocaleString()}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px;">
                    <div style="font-size: 14px; color: #6b7280; margin-bottom: 4px;">Success Rate</div>
                    <div style="font-size: 32px; font-weight: 700; color: ${data.overallSuccessRate >= 90 ? '#16a34a' : data.overallSuccessRate >= 70 ? '#f59e0b' : '#dc2626'};">
                      ${data.overallSuccessRate}%
                    </div>
                    <div style="font-size: 14px; margin-top: 4px;">
                      ${getChangeIndicator(data.weekOverWeekChange.successRateChange)} vs last week
                    </div>
                  </td>
                  <td style="padding: 16px; border-left: 1px solid #e5e7eb;">
                    <div style="font-size: 14px; color: #6b7280; margin-bottom: 4px;">Duplicate Detection</div>
                    <div style="font-size: 32px; font-weight: 700; color: #8b5cf6;">
                      ${data.overallDuplicateRate}%
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Top Sources -->
          ${data.topSources.length > 0 ? `
          <tr>
            <td style="padding: 0 32px 32px 32px;">
              <h2 style="margin: 0 0 16px 0; color: #1f2937; font-size: 20px; font-weight: 600;">
                🏆 Top Performing Sources
              </h2>
              
              ${data.topSources.map((source, index) => `
                <div style="padding: 16px; margin-bottom: 12px; border: 1px solid #e5e7eb; border-radius: 6px; background-color: ${index === 0 ? '#fef3c7' : '#f9fafb'};">
                  <div style="display: flex; align-items: center; justify-content: space-between;">
                    <div>
                      <div style="font-size: 18px; font-weight: 600; color: #1f2937; margin-bottom: 4px;">
                        ${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '📌'} ${source.name}
                      </div>
                      <div style="font-size: 14px; color: #6b7280;">
                        ${source.imported.toLocaleString()} jobs imported
                      </div>
                    </div>
                    <div style="text-align: right;">
                      <div style="font-size: 24px; font-weight: 700; color: ${source.successRate >= 90 ? '#16a34a' : '#f59e0b'};">
                        ${source.successRate}%
                      </div>
                      <div style="font-size: 12px; color: #6b7280;">success rate</div>
                    </div>
                  </div>
                </div>
              `).join('')}
            </td>
          </tr>
          ` : ''}

          <!-- Issues Detected -->
          ${data.issuesDetected.length > 0 ? `
          <tr>
            <td style="padding: 0 32px 32px 32px;">
              <h2 style="margin: 0 0 16px 0; color: #1f2937; font-size: 20px; font-weight: 600;">
                ⚠️ Issues Requiring Attention
              </h2>
              
              ${data.issuesDetected.map(issue => `
                <div style="padding: 16px; margin-bottom: 12px; border-left: 4px solid ${getSeverityColor(issue.severity)}; background-color: #fef2f2; border-radius: 4px;">
                  <div style="font-weight: 600; color: #1f2937; margin-bottom: 4px;">
                    ${issue.sourceName}
                  </div>
                  <div style="font-size: 14px; color: #6b7280;">
                    ${issue.issue}
                  </div>
                  <div style="font-size: 12px; color: ${getSeverityColor(issue.severity)}; margin-top: 4px; text-transform: uppercase; font-weight: 600;">
                    ${issue.severity} priority
                  </div>
                </div>
              `).join('')}
            </td>
          </tr>
          ` : `
          <tr>
            <td style="padding: 0 32px 32px 32px;">
              <div style="padding: 20px; background-color: #f0fdf4; border: 1px solid #86efac; border-radius: 6px; text-align: center;">
                <div style="font-size: 18px; color: #16a34a; font-weight: 600;">
                  ✅ No Issues Detected
                </div>
                <div style="font-size: 14px; color: #15803d; margin-top: 4px;">
                  All import sources are performing well!
                </div>
              </div>
            </td>
          </tr>
          `}

          <!-- Footer CTA -->
          <tr>
            <td style="padding: 32px; background-color: #f9fafb; border-radius: 0 0 8px 8px; border-top: 1px solid #e5e7eb;">
              <div style="text-align: center;">
                <a href="${process.env.VITE_APP_URL || 'http://localhost:3000'}/admin/import-analytics" 
                   style="display: inline-block; padding: 14px 32px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                  View Detailed Analytics →
                </a>
              </div>
              <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #6b7280;">
                This is an automated weekly report. To manage your notification preferences, visit the admin dashboard.
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim();
  }

  /**
   * Send weekly report to all admins
   */
  async sendWeeklyReport(): Promise<{ success: boolean; error?: string }> {
    try {
      const { sendEmail } = await import("../_core/email");
      const { getAdminUsers } = await import("../db");

      const reportData = await this.generateReportData();
      const emailHtml = this.generateReportEmail(reportData);

      const admins = await getAdminUsers();
      if (admins.length === 0) {
        console.log("[WeeklyReport] No admin users found to send report");
        return { success: false, error: "No admin users found" };
      }

      const recipients = admins
        .filter(admin => admin.email)
        .map(admin => admin.email as string);

      if (recipients.length === 0) {
        console.log("[WeeklyReport] No admin users with email addresses");
        return { success: false, error: "No admin email addresses" };
      }

      // Send to each admin individually
      for (const recipient of recipients) {
        await sendEmail({
          to: recipient,
          subject: `📊 Weekly Import Report - ${reportData.weekStart.toLocaleDateString()} to ${reportData.weekEnd.toLocaleDateString()}`,
          html: emailHtml,
        });
      }

      console.log(`[WeeklyReport] Sent to ${recipients.length} admins`);
      return { success: true };
    } catch (error) {
      console.error("[WeeklyReport] Error sending report:", error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : "Unknown error" 
      };
    }
  }
}

export const weeklyImportReportService = new WeeklyImportReportService();
