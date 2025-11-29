import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { jobImportSources, importAnalytics } from "../drizzle/schema";

/**
 * Tests for Weekly Import Performance Reports
 */

describe("Weekly Import Reports", () => {
  let adminContext: any;
  let testSourceId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Create test admin user context
    adminContext = {
      user: {
        id: 1,
        openId: "test-admin",
        name: "Test Admin",
        email: "admin@test.com",
        role: "admin" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      },
      req: {} as any,
      res: {} as any,
    };

    // Create test import source
    const result = await db.insert(jobImportSources).values({
      name: "Test Weekly Report Source",
      source: "indeed",
      apiKey: "test-key",
      syncFrequency: 24,
      isActive: 1,
    });

    testSourceId = Number(result[0].insertId);

    // Add some test analytics data
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await db.insert(importAnalytics).values({
      sourceId: testSourceId,
      date: today,
      jobsImported: 50,
      jobsUpdated: 20,
      jobsSkipped: 5,
      duplicatesDetected: 10,
      syncSuccessCount: 3,
      syncFailureCount: 0,
      rulesAppliedCount: 75,
      avgSyncDurationMs: 5000,
    });
  });

  describe("Weekly Report Service", () => {
    it("should have weeklyImportReportService available", async () => {
      const { weeklyImportReportService } = await import("./services/weeklyImportReport");
      
      expect(weeklyImportReportService).toBeDefined();
      expect(weeklyImportReportService.generateReportData).toBeDefined();
      expect(weeklyImportReportService.generateReportEmail).toBeDefined();
      expect(weeklyImportReportService.sendWeeklyReport).toBeDefined();
    });

    it("should generate report data with proper structure", async () => {
      const { weeklyImportReportService } = await import("./services/weeklyImportReport");
      
      const reportData = await weeklyImportReportService.generateReportData();

      expect(reportData).toHaveProperty("weekStart");
      expect(reportData).toHaveProperty("weekEnd");
      expect(reportData).toHaveProperty("totalJobsImported");
      expect(reportData).toHaveProperty("totalJobsUpdated");
      expect(reportData).toHaveProperty("totalJobsSkipped");
      expect(reportData).toHaveProperty("overallSuccessRate");
      expect(reportData).toHaveProperty("overallDuplicateRate");
      expect(reportData).toHaveProperty("topSources");
      expect(reportData).toHaveProperty("issuesDetected");
      expect(reportData).toHaveProperty("weekOverWeekChange");

      expect(Array.isArray(reportData.topSources)).toBe(true);
      expect(Array.isArray(reportData.issuesDetected)).toBe(true);
      expect(typeof reportData.overallSuccessRate).toBe("number");
      expect(typeof reportData.overallDuplicateRate).toBe("number");
    });

    it("should generate HTML email with all sections", async () => {
      const { weeklyImportReportService } = await import("./services/weeklyImportReport");
      
      const reportData = await weeklyImportReportService.generateReportData();
      const emailHtml = weeklyImportReportService.generateReportEmail(reportData);

      // Check email structure
      expect(emailHtml).toContain("<!DOCTYPE html>");
      expect(emailHtml).toContain("Weekly Import Report");
      expect(emailHtml).toContain("Performance Summary");
      expect(emailHtml).toContain("Total Jobs Imported");
      expect(emailHtml).toContain("Success Rate");
      expect(emailHtml).toContain("Duplicate Detection");

      // Check for metrics
      expect(emailHtml).toContain(reportData.totalJobsImported.toLocaleString());
      expect(emailHtml).toContain(`${reportData.overallSuccessRate}%`);

      // Check for CTA link
      expect(emailHtml).toContain("/admin/import-analytics");
      expect(emailHtml).toContain("View Detailed Analytics");
    });

    it("should handle top sources in email", async () => {
      const { weeklyImportReportService } = await import("./services/weeklyImportReport");
      
      const reportData = await weeklyImportReportService.generateReportData();
      const emailHtml = weeklyImportReportService.generateReportEmail(reportData);

      if (reportData.topSources.length > 0) {
        expect(emailHtml).toContain("Top Performing Sources");
        expect(emailHtml).toContain(reportData.topSources[0].name);
      }
    });

    it("should handle issues in email", async () => {
      const { weeklyImportReportService } = await import("./services/weeklyImportReport");
      
      const reportData = await weeklyImportReportService.generateReportData();
      const emailHtml = weeklyImportReportService.generateReportEmail(reportData);

      if (reportData.issuesDetected.length > 0) {
        expect(emailHtml).toContain("Issues Requiring Attention");
      } else {
        expect(emailHtml).toContain("No Issues Detected");
      }
    });
  });

  describe("Weekly Report Scheduler", () => {
    it("should have weeklyReportScheduler available", async () => {
      const { weeklyReportScheduler } = await import("./services/weeklyReportScheduler");
      
      expect(weeklyReportScheduler).toBeDefined();
      expect(weeklyReportScheduler.start).toBeDefined();
      expect(weeklyReportScheduler.stop).toBeDefined();
      expect(weeklyReportScheduler.triggerNow).toBeDefined();
      expect(weeklyReportScheduler.getStatus).toBeDefined();
    });

    it("should return proper status structure", async () => {
      const { weeklyReportScheduler } = await import("./services/weeklyReportScheduler");
      
      const status = weeklyReportScheduler.getStatus();

      expect(status).toHaveProperty("isRunning");
      expect(status).toHaveProperty("lastRunTime");
      expect(status).toHaveProperty("nextRunTime");
      expect(typeof status.isRunning).toBe("boolean");
    });

    it("should be able to start and stop scheduler", async () => {
      const { weeklyReportScheduler } = await import("./services/weeklyReportScheduler");
      
      weeklyReportScheduler.start();
      let status = weeklyReportScheduler.getStatus();
      expect(status.isRunning).toBe(true);

      weeklyReportScheduler.stop();
      status = weeklyReportScheduler.getStatus();
      expect(status.isRunning).toBe(false);

      // Restart for other tests
      weeklyReportScheduler.start();
    });
  });

  describe("tRPC Endpoints", () => {
    it("should have getWeeklyReportStatus endpoint", async () => {
      const caller = appRouter.createCaller(adminContext);
      
      const status = await caller.jobImport.getWeeklyReportStatus();

      expect(status).toHaveProperty("isRunning");
      expect(status).toHaveProperty("lastRunTime");
      expect(status).toHaveProperty("nextRunTime");
    });

    it("should have previewWeeklyReport endpoint", async () => {
      const caller = appRouter.createCaller(adminContext);
      
      const preview = await caller.jobImport.previewWeeklyReport();

      expect(preview).toHaveProperty("weekStart");
      expect(preview).toHaveProperty("weekEnd");
      expect(preview).toHaveProperty("totalJobsImported");
      expect(preview).toHaveProperty("overallSuccessRate");
      expect(preview).toHaveProperty("topSources");
      expect(preview).toHaveProperty("issuesDetected");
    });

    it("should have triggerWeeklyReport endpoint", async () => {
      const caller = appRouter.createCaller(adminContext);
      
      // This will attempt to send email, which may fail in test environment
      // but the endpoint should exist and return proper structure
      const result = await caller.jobImport.triggerWeeklyReport();

      expect(result).toHaveProperty("success");
      expect(typeof result.success).toBe("boolean");
      
      if (!result.success) {
        expect(result).toHaveProperty("error");
      }
    });
  });

  describe("UI Components", () => {
    it("should have WeeklyReportSettings component", async () => {
      const fs = await import("fs/promises");
      const componentPath = "/home/ubuntu/pros-website/client/src/components/WeeklyReportSettings.tsx";
      
      const exists = await fs.access(componentPath).then(() => true).catch(() => false);
      expect(exists).toBe(true);

      if (exists) {
        const content = await fs.readFile(componentPath, "utf-8");
        expect(content).toContain("WeeklyReportSettings");
        expect(content).toContain("getWeeklyReportStatus");
        expect(content).toContain("triggerWeeklyReport");
        expect(content).toContain("previewWeeklyReport");
        expect(content).toContain("Weekly Performance Reports");
      }
    });

    it("should be integrated into ImportAnalytics page", async () => {
      const fs = await import("fs/promises");
      const pagePath = "/home/ubuntu/pros-website/client/src/pages/admin/ImportAnalytics.tsx";
      
      const content = await fs.readFile(pagePath, "utf-8");
      expect(content).toContain("WeeklyReportSettings");
      expect(content).toContain("import { WeeklyReportSettings }");
    });
  });

  describe("Integration", () => {
    it("should have scheduler initialized in server startup", async () => {
      const fs = await import("fs/promises");
      const serverPath = "/home/ubuntu/pros-website/server/_core/index.ts";
      
      const content = await fs.readFile(serverPath, "utf-8");
      expect(content).toContain("weeklyReportScheduler");
      expect(content).toContain("Weekly report scheduler started");
    });

    it("should calculate week-over-week changes", async () => {
      const { weeklyImportReportService } = await import("./services/weeklyImportReport");
      
      const reportData = await weeklyImportReportService.generateReportData();

      expect(reportData.weekOverWeekChange).toHaveProperty("importsChange");
      expect(reportData.weekOverWeekChange).toHaveProperty("successRateChange");
      expect(typeof reportData.weekOverWeekChange.importsChange).toBe("number");
      expect(typeof reportData.weekOverWeekChange.successRateChange).toBe("number");
    });

    it("should detect issues based on thresholds", async () => {
      const { weeklyImportReportService } = await import("./services/weeklyImportReport");
      
      const reportData = await weeklyImportReportService.generateReportData();

      reportData.issuesDetected.forEach(issue => {
        expect(issue).toHaveProperty("sourceName");
        expect(issue).toHaveProperty("issue");
        expect(issue).toHaveProperty("severity");
        expect(["high", "medium", "low"]).toContain(issue.severity);
      });
    });
  });
});
