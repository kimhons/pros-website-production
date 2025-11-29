import { getDb } from "../db";
import { jobImportSources, jobs } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { jobImportService, ExternalJob } from "./jobImportService";
import { fieldMappingEngine } from "./fieldMappingEngine";

export interface PreviewJob {
  raw: ExternalJob;
  transformed: ExternalJob;
  appliedRules: {
    field: string;
    ruleName: string;
    pattern: string;
    replacement: string;
  }[];
  action: "create" | "update" | "skip";
  existingJobId?: number;
}

/**
 * Preview job import without committing to database
 * Returns raw and transformed data for side-by-side comparison
 */
export async function previewImport(sourceId: number, limit: number = 10): Promise<{
  success: boolean;
  source?: {
    id: number;
    name: string;
    type: string;
  };
  previewJobs: PreviewJob[];
  totalFound: number;
  error?: string;
}> {
  const db = await getDb();
  if (!db) {
    return {
      success: false,
      previewJobs: [],
      totalFound: 0,
      error: "Database not available",
    };
  }

  try {
    // Get source configuration
    const sources = await db.select().from(jobImportSources).where(eq(jobImportSources.id, sourceId)).limit(1);
    const source = sources[0];

    if (!source || !source.isActive) {
      throw new Error("Source not found or inactive");
    }

    // Get adapter
    const adapter = jobImportService["adapters"].get(source.source);
    if (!adapter) {
      throw new Error(`No adapter found for source type: ${source.source}`);
    }

    // Parse config
    const config = source.config ? JSON.parse(source.config) : {};
    config.apiKey = source.apiKey;
    config.apiSecret = source.apiSecret;

    // Validate config
    if (!adapter.validateConfig(config)) {
      throw new Error("Invalid source configuration");
    }

    // Fetch jobs from external source
    const externalJobs = await adapter.fetchJobs(config);
    const totalFound = externalJobs.length;

    // Process limited number of jobs for preview
    const previewJobs: PreviewJob[] = [];
    const jobsToPreview = externalJobs.slice(0, limit);

    for (const externalJob of jobsToPreview) {
      try {
        // Check if job already exists
        const existing = await db
          .select()
          .from(jobs)
          .where(eq(jobs.externalJobId, externalJob.externalId))
          .limit(1);

        // Apply field mapping rules and track which rules were applied
        const mappedJob = await fieldMappingEngine.applyMappings(externalJob);
        
        // Get applied rules for this job
        const appliedRules = await fieldMappingEngine.getAppliedRules(externalJob);

        previewJobs.push({
          raw: externalJob,
          transformed: mappedJob,
          appliedRules,
          action: existing.length > 0 ? "update" : "create",
          existingJobId: existing.length > 0 ? existing[0].id : undefined,
        });
      } catch (error) {
        console.error(`[PreviewImport] Error processing job ${externalJob.externalId}:`, error);
        // Continue with other jobs
      }
    }

    return {
      success: true,
      source: {
        id: source.id,
        name: source.name,
        type: source.source,
      },
      previewJobs,
      totalFound,
    };
  } catch (error: any) {
    console.error("[PreviewImport] Error:", error);
    return {
      success: false,
      previewJobs: [],
      totalFound: 0,
      error: error.message,
    };
  }
}
