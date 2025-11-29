import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "../server/routers";
import type { AppRouter } from "../server/routers";
import { getDb } from "../server/db";
import { jobImportSources, importAnalytics, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Tests for Job Import Advanced Features:
 * 1. Email notifications for import failures
 * 2. Import preview mode with side-by-side comparison
 * 3. Import analytics dashboard
 */

describe("Job Import Enhancements", () => {
  let testSourceId: number;
  let adminContext: any;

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

    // Create a test import source
    const result = await db.insert(jobImportSources).values({
      name: "Test Import Source",
      source: "indeed",
      apiKey: "test-key",
      syncFrequency: 24,
      isActive: 1,
    });

    testSourceId = Number(result[0].insertId);
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;

    // Cleanup test data
    await db.delete(jobImportSources).where(eq(jobImportSources.id, testSourceId));
    await db.delete(importAnalytics).where(eq(importAnalytics.sourceId, testSourceId));
  });

  describe("Email Notifications", () => {
    it("should have generateImportFailureEmail function available", async () => {
      const { generateImportFailureEmail } = await import("../server/_core/email");
      
      expect(generateImportFailureEmail).toBeDefined();
      expect(typeof generateImportFailureEmail).toBe("function");
    });

    it("should generate proper email HTML with all required fields", async () => {
      const { generateImportFailureEmail } = await import("../server/_core/email");
      
      const emailHtml = generateImportFailureEmail({
        sourceName: "Test Source",
        sourceType: "indeed",
        errorMessage: "API connection failed",
        errorDetails: "Network timeout after 30s",
        jobsImported: 5,
        jobsFailed: 10,
        managementLink: "http://localhost:3000/admin/job-imports",
      });

      // Check email contains key information
      expect(emailHtml).toContain("Test Source");
      expect(emailHtml).toContain("indeed");
      expect(emailHtml).toContain("API connection failed");
      expect(emailHtml).toContain("Network timeout after 30s");
      expect(emailHtml).toContain("5"); // jobs imported
      expect(emailHtml).toContain("10"); // jobs failed
      expect(emailHtml).toContain("http://localhost:3000/admin/job-imports");
      expect(emailHtml).toContain("Job Import Failure");
    });

    it("should handle email without error details", async () => {
      const { generateImportFailureEmail } = await import("../server/_core/email");
      
      const emailHtml = generateImportFailureEmail({
        sourceName: "Test Source",
        sourceType: "linkedin",
        errorMessage: "Unknown error",
        jobsImported: 0,
        jobsFailed: 5,
        managementLink: "http://localhost:3000/admin/job-imports",
      });

      expect(emailHtml).toContain("Unknown error");
      expect(emailHtml).not.toContain("Additional Details:");
    });
  });

  describe("Import Preview Mode", () => {
    it("should have preview import endpoint available", async () => {
      const caller = appRouter.createCaller(adminContext);
      
      // This will fail because the source doesn't have valid API credentials,
      // but it proves the endpoint exists and is accessible
      try {
        await caller.jobImport.previewImport({ id: testSourceId, limit: 5 });
      } catch (error: any) {
        // Expected to fail with invalid config, not with "procedure not found"
        expect(error.message).not.toContain("procedure");
      }
    });

    it("should have previewImport service function", async () => {
      const { previewImport } = await import("../server/services/jobImportPreview");
      
      expect(previewImport).toBeDefined();
      expect(typeof previewImport).toBe("function");
    });

    it("should return proper preview structure", async () => {
      const { previewImport } = await import("../server/services/jobImportPreview");
      
      // Will fail due to invalid API key, but should return proper error structure
      const result = await previewImport(testSourceId, 5);
      
      expect(result).toHaveProperty("success");
      expect(result).toHaveProperty("previewJobs");
      expect(result).toHaveProperty("totalFound");
      expect(Array.isArray(result.previewJobs)).toBe(true);
    });

    it("should have field mapping engine with getAppliedRules method", async () => {
      const { fieldMappingEngine } = await import("../server/services/fieldMappingEngine");
      
      expect(fieldMappingEngine.getAppliedRules).toBeDefined();
      expect(typeof fieldMappingEngine.getAppliedRules).toBe("function");
    });

    it("should track applied rules for preview", async () => {
      const { fieldMappingEngine } = await import("../server/services/fieldMappingEngine");
      
      const testJob = {
        externalId: "test-123",
        title: "Medical Physicist",
        department: "Physics",
        location: "Washington, DC",
        employmentType: "full-time" as const,
        description: "Test description",
        requirements: "Test requirements",
      };

      const appliedRules = await fieldMappingEngine.getAppliedRules(testJob);
      
      expect(Array.isArray(appliedRules)).toBe(true);
      // Rules array may be empty if no mapping rules are configured
      appliedRules.forEach(rule => {
        expect(rule).toHaveProperty("field");
        expect(rule).toHaveProperty("ruleName");
        expect(rule).toHaveProperty("pattern");
        expect(rule).toHaveProperty("replacement");
      });
    });
  });

  describe("Import Analytics Dashboard", () => {
    it("should have importAnalytics table in schema", async () => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Try to query the table (will return empty but proves table exists)
      const result = await db.select().from(importAnalytics).limit(1);
      expect(Array.isArray(result)).toBe(true);
    });

    it("should have analytics service available", async () => {
      const { importAnalyticsService } = await import("../server/services/importAnalyticsService");
      
      expect(importAnalyticsService).toBeDefined();
      expect(importAnalyticsService.recordSyncAnalytics).toBeDefined();
      expect(importAnalyticsService.getSourceAnalytics).toBeDefined();
      expect(importAnalyticsService.getTopSources).toBeDefined();
      expect(importAnalyticsService.getRuleEffectiveness).toBeDefined();
    });

    it("should record sync analytics", async () => {
      const { importAnalyticsService } = await import("../server/services/importAnalyticsService");
      
      await importAnalyticsService.recordSyncAnalytics({
        sourceId: testSourceId,
        jobsImported: 10,
        jobsUpdated: 5,
        jobsSkipped: 2,
        duplicatesDetected: 3,
        success: true,
        rulesAppliedCount: 15,
        syncDurationMs: 5000,
      });

      // Verify analytics were recorded
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const analytics = await db
        .select()
        .from(importAnalytics)
        .where(eq(importAnalytics.sourceId, testSourceId))
        .limit(1);

      expect(analytics.length).toBeGreaterThan(0);
      expect(analytics[0].jobsImported).toBeGreaterThanOrEqual(10);
      expect(analytics[0].syncSuccessCount).toBeGreaterThanOrEqual(1);
    });

    it("should get source analytics with proper structure", async () => {
      const { importAnalyticsService } = await import("../server/services/importAnalyticsService");
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      const endDate = new Date();

      const analytics = await importAnalyticsService.getSourceAnalytics({
        sourceId: testSourceId,
        startDate,
        endDate,
      });

      expect(analytics).toHaveProperty("totalJobsImported");
      expect(analytics).toHaveProperty("totalJobsUpdated");
      expect(analytics).toHaveProperty("totalJobsSkipped");
      expect(analytics).toHaveProperty("duplicateDetectionRate");
      expect(analytics).toHaveProperty("syncSuccessRate");
      expect(analytics).toHaveProperty("avgRulesPerSync");
      expect(analytics).toHaveProperty("avgSyncDuration");
      expect(analytics).toHaveProperty("dailyMetrics");
      expect(Array.isArray(analytics.dailyMetrics)).toBe(true);
    });

    it("should get top sources", async () => {
      const { importAnalyticsService } = await import("../server/services/importAnalyticsService");
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      const endDate = new Date();

      const topSources = await importAnalyticsService.getTopSources({
        startDate,
        endDate,
        limit: 5,
      });

      expect(Array.isArray(topSources)).toBe(true);
      topSources.forEach(source => {
        expect(source).toHaveProperty("sourceId");
        expect(source).toHaveProperty("sourceName");
        expect(source).toHaveProperty("totalImported");
        expect(source).toHaveProperty("totalUpdated");
        expect(source).toHaveProperty("successRate");
      });
    });

    it("should get rule effectiveness metrics", async () => {
      const { importAnalyticsService } = await import("../server/services/importAnalyticsService");
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      const endDate = new Date();

      const effectiveness = await importAnalyticsService.getRuleEffectiveness({
        startDate,
        endDate,
      });

      expect(effectiveness).toHaveProperty("totalRulesApplied");
      expect(effectiveness).toHaveProperty("avgRulesPerJob");
      expect(effectiveness).toHaveProperty("ruleApplicationTrend");
      expect(Array.isArray(effectiveness.ruleApplicationTrend)).toBe(true);
    });

    it("should have analytics tRPC endpoints", async () => {
      const caller = appRouter.createCaller(adminContext);
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      const endDate = new Date();

      // Test getAnalytics endpoint
      const analytics = await caller.jobImport.getAnalytics({
        sourceId: testSourceId,
        startDate,
        endDate,
      });
      expect(analytics).toBeDefined();

      // Test getTopSources endpoint
      const topSources = await caller.jobImport.getTopSources({
        startDate,
        endDate,
        limit: 5,
      });
      expect(Array.isArray(topSources)).toBe(true);

      // Test getRuleEffectiveness endpoint
      const ruleEffectiveness = await caller.jobImport.getRuleEffectiveness({
        startDate,
        endDate,
      });
      expect(ruleEffectiveness).toBeDefined();
    });
  });

  describe("Integration Tests", () => {
    it("should have preview mode integrated in job import management UI", async () => {
      // This test verifies the UI component exists
      const fs = await import("fs/promises");
      const componentPath = "/home/ubuntu/pros-website/client/src/components/ImportPreviewModal.tsx";
      
      const exists = await fs.access(componentPath).then(() => true).catch(() => false);
      expect(exists).toBe(true);

      if (exists) {
        const content = await fs.readFile(componentPath, "utf-8");
        expect(content).toContain("ImportPreviewModal");
        expect(content).toContain("previewImport");
        expect(content).toContain("grid grid-cols-2"); // Side-by-side layout using grid
      }
    });

    it("should have analytics dashboard page", async () => {
      const fs = await import("fs/promises");
      const pagePath = "/home/ubuntu/pros-website/client/src/pages/admin/ImportAnalytics.tsx";
      
      const exists = await fs.access(pagePath).then(() => true).catch(() => false);
      expect(exists).toBe(true);

      if (exists) {
        const content = await fs.readFile(pagePath, "utf-8");
        expect(content).toContain("ImportAnalytics");
        expect(content).toContain("getAnalytics");
        expect(content).toContain("getTopSources");
        expect(content).toContain("getRuleEffectiveness");
      }
    });

    it("should have analytics route registered", async () => {
      const fs = await import("fs/promises");
      const appPath = "/home/ubuntu/pros-website/client/src/App.tsx";
      
      const content = await fs.readFile(appPath, "utf-8");
      expect(content).toContain("ImportAnalytics");
      expect(content).toContain("/admin/import-analytics");
    });

    it("should have analytics link in dashboard navigation", async () => {
      const fs = await import("fs/promises");
      const layoutPath = "/home/ubuntu/pros-website/client/src/components/DashboardLayout.tsx";
      
      const content = await fs.readFile(layoutPath, "utf-8");
      expect(content).toContain("Import Analytics");
      expect(content).toContain("/admin/import-analytics");
    });
  });
});
