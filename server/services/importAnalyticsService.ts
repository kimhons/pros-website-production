import { getDb } from "../db";
import { importAnalytics, jobImportLogs, jobImportSources } from "../../drizzle/schema";
import { eq, and, gte, lte, sql, desc } from "drizzle-orm";

/**
 * Import Analytics Service
 * Tracks and aggregates job import metrics for optimization insights
 */
class ImportAnalyticsService {
  /**
   * Record analytics for a completed sync operation
   */
  async recordSyncAnalytics(params: {
    sourceId: number;
    jobsImported: number;
    jobsUpdated: number;
    jobsSkipped: number;
    duplicatesDetected: number;
    success: boolean;
    rulesAppliedCount: number;
    syncDurationMs: number;
  }): Promise<void> {
    const db = await getDb();
    if (!db) {
      console.error("[ImportAnalytics] Database not available");
      return;
    }

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Start of day

      // Check if analytics record exists for today
      const existing = await db
        .select()
        .from(importAnalytics)
        .where(
          and(
            eq(importAnalytics.sourceId, params.sourceId),
            eq(importAnalytics.date, today)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        // Update existing record (aggregate)
        const record = existing[0];
        const totalSyncs = record.syncSuccessCount + record.syncFailureCount + 1;
        const newAvgDuration = Math.round(
          (record.avgSyncDurationMs * (totalSyncs - 1) + params.syncDurationMs) / totalSyncs
        );

        await db
          .update(importAnalytics)
          .set({
            jobsImported: record.jobsImported + params.jobsImported,
            jobsUpdated: record.jobsUpdated + params.jobsUpdated,
            jobsSkipped: record.jobsSkipped + params.jobsSkipped,
            duplicatesDetected: record.duplicatesDetected + params.duplicatesDetected,
            syncSuccessCount: params.success ? record.syncSuccessCount + 1 : record.syncSuccessCount,
            syncFailureCount: params.success ? record.syncFailureCount : record.syncFailureCount + 1,
            rulesAppliedCount: record.rulesAppliedCount + params.rulesAppliedCount,
            avgSyncDurationMs: newAvgDuration,
            updatedAt: new Date(),
          })
          .where(eq(importAnalytics.id, record.id));
      } else {
        // Create new record
        await db.insert(importAnalytics).values({
          sourceId: params.sourceId,
          date: today,
          jobsImported: params.jobsImported,
          jobsUpdated: params.jobsUpdated,
          jobsSkipped: params.jobsSkipped,
          duplicatesDetected: params.duplicatesDetected,
          syncSuccessCount: params.success ? 1 : 0,
          syncFailureCount: params.success ? 0 : 1,
          rulesAppliedCount: params.rulesAppliedCount,
          avgSyncDurationMs: params.syncDurationMs,
        });
      }

      console.log(`[ImportAnalytics] Recorded analytics for source ${params.sourceId}`);
    } catch (error) {
      console.error("[ImportAnalytics] Error recording analytics:", error);
    }
  }

  /**
   * Get analytics for a specific source within a date range
   */
  async getSourceAnalytics(params: {
    sourceId: number;
    startDate: Date;
    endDate: Date;
  }): Promise<{
    totalJobsImported: number;
    totalJobsUpdated: number;
    totalJobsSkipped: number;
    duplicateDetectionRate: number;
    syncSuccessRate: number;
    avgRulesPerSync: number;
    avgSyncDuration: number;
    dailyMetrics: any[];
  }> {
    const db = await getDb();
    if (!db) {
      return {
        totalJobsImported: 0,
        totalJobsUpdated: 0,
        totalJobsSkipped: 0,
        duplicateDetectionRate: 0,
        syncSuccessRate: 0,
        avgRulesPerSync: 0,
        avgSyncDuration: 0,
        dailyMetrics: [],
      };
    }

    try {
      const metrics = await db
        .select()
        .from(importAnalytics)
        .where(
          and(
            eq(importAnalytics.sourceId, params.sourceId),
            gte(importAnalytics.date, params.startDate),
            lte(importAnalytics.date, params.endDate)
          )
        )
        .orderBy(desc(importAnalytics.date));

      const totalJobsImported = metrics.reduce((sum, m) => sum + m.jobsImported, 0);
      const totalJobsUpdated = metrics.reduce((sum, m) => sum + m.jobsUpdated, 0);
      const totalJobsSkipped = metrics.reduce((sum, m) => sum + m.jobsSkipped, 0);
      const totalDuplicates = metrics.reduce((sum, m) => sum + m.duplicatesDetected, 0);
      const totalSuccesses = metrics.reduce((sum, m) => sum + m.syncSuccessCount, 0);
      const totalFailures = metrics.reduce((sum, m) => sum + m.syncFailureCount, 0);
      const totalRules = metrics.reduce((sum, m) => sum + m.rulesAppliedCount, 0);
      const totalSyncs = totalSuccesses + totalFailures;

      const duplicateDetectionRate = totalJobsImported > 0
        ? (totalDuplicates / (totalJobsImported + totalDuplicates)) * 100
        : 0;

      const syncSuccessRate = totalSyncs > 0
        ? (totalSuccesses / totalSyncs) * 100
        : 0;

      const avgRulesPerSync = totalSyncs > 0
        ? totalRules / totalSyncs
        : 0;

      const avgSyncDuration = metrics.length > 0
        ? metrics.reduce((sum, m) => sum + m.avgSyncDurationMs, 0) / metrics.length
        : 0;

      return {
        totalJobsImported,
        totalJobsUpdated,
        totalJobsSkipped,
        duplicateDetectionRate: Math.round(duplicateDetectionRate * 10) / 10,
        syncSuccessRate: Math.round(syncSuccessRate * 10) / 10,
        avgRulesPerSync: Math.round(avgRulesPerSync * 10) / 10,
        avgSyncDuration: Math.round(avgSyncDuration),
        dailyMetrics: metrics,
      };
    } catch (error) {
      console.error("[ImportAnalytics] Error getting source analytics:", error);
      throw error;
    }
  }

  /**
   * Get top performing sources by import volume
   */
  async getTopSources(params: {
    startDate: Date;
    endDate: Date;
    limit?: number;
  }): Promise<{
    sourceId: number;
    sourceName: string;
    totalImported: number;
    totalUpdated: number;
    successRate: number;
  }[]> {
    const db = await getDb();
    if (!db) {
      return [];
    }

    try {
      const metrics = await db
        .select({
          sourceId: importAnalytics.sourceId,
          totalImported: sql<number>`SUM(${importAnalytics.jobsImported})`,
          totalUpdated: sql<number>`SUM(${importAnalytics.jobsUpdated})`,
          totalSuccess: sql<number>`SUM(${importAnalytics.syncSuccessCount})`,
          totalFailure: sql<number>`SUM(${importAnalytics.syncFailureCount})`,
        })
        .from(importAnalytics)
        .where(
          and(
            gte(importAnalytics.date, params.startDate),
            lte(importAnalytics.date, params.endDate)
          )
        )
        .groupBy(importAnalytics.sourceId)
        .orderBy(desc(sql`SUM(${importAnalytics.jobsImported})`))
        .limit(params.limit || 10);

      // Get source names
      const result = [];
      for (const metric of metrics) {
        const sources = await db
          .select()
          .from(jobImportSources)
          .where(eq(jobImportSources.id, metric.sourceId))
          .limit(1);

        const totalSyncs = Number(metric.totalSuccess) + Number(metric.totalFailure);
        const successRate = totalSyncs > 0
          ? (Number(metric.totalSuccess) / totalSyncs) * 100
          : 0;

        result.push({
          sourceId: metric.sourceId,
          sourceName: sources[0]?.name || `Source ${metric.sourceId}`,
          totalImported: Number(metric.totalImported),
          totalUpdated: Number(metric.totalUpdated),
          successRate: Math.round(successRate * 10) / 10,
        });
      }

      return result;
    } catch (error) {
      console.error("[ImportAnalytics] Error getting top sources:", error);
      return [];
    }
  }

  /**
   * Get mapping rule effectiveness metrics
   */
  async getRuleEffectiveness(params: {
    startDate: Date;
    endDate: Date;
  }): Promise<{
    totalRulesApplied: number;
    avgRulesPerJob: number;
    ruleApplicationTrend: any[];
  }> {
    const db = await getDb();
    if (!db) {
      return {
        totalRulesApplied: 0,
        avgRulesPerJob: 0,
        ruleApplicationTrend: [],
      };
    }

    try {
      const metrics = await db
        .select()
        .from(importAnalytics)
        .where(
          and(
            gte(importAnalytics.date, params.startDate),
            lte(importAnalytics.date, params.endDate)
          )
        )
        .orderBy(importAnalytics.date);

      const totalRulesApplied = metrics.reduce((sum, m) => sum + m.rulesAppliedCount, 0);
      const totalJobs = metrics.reduce((sum, m) => sum + m.jobsImported + m.jobsUpdated, 0);
      const avgRulesPerJob = totalJobs > 0 ? totalRulesApplied / totalJobs : 0;

      return {
        totalRulesApplied,
        avgRulesPerJob: Math.round(avgRulesPerJob * 10) / 10,
        ruleApplicationTrend: metrics.map(m => ({
          date: m.date,
          rulesApplied: m.rulesAppliedCount,
          jobsProcessed: m.jobsImported + m.jobsUpdated,
        })),
      };
    } catch (error) {
      console.error("[ImportAnalytics] Error getting rule effectiveness:", error);
      return {
        totalRulesApplied: 0,
        avgRulesPerJob: 0,
        ruleApplicationTrend: [],
      };
    }
  }
}

export const importAnalyticsService = new ImportAnalyticsService();
