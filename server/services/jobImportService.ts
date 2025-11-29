import { getDb } from "../db";
import { jobImportSources, jobImportLogs, jobs, users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { fieldMappingEngine } from "./fieldMappingEngine";
import { sendEmail, generateImportFailureEmail } from "../_core/email";

/**
 * Generic job data structure from external sources
 */
export interface ExternalJob {
  externalId: string;
  title: string;
  department: string;
  location: string;
  employmentType: "full-time" | "part-time" | "contract" | "locum-tenens";
  clearanceRequired?: "none" | "public-trust" | "secret" | "top-secret";
  description: string;
  requirements: string;
  benefits?: string;
  salaryRange?: string;
  postedDate?: Date;
  closingDate?: Date;
  sourceUrl?: string;
}

/**
 * Job import adapter interface
 */
export interface JobImportAdapter {
  name: string;
  fetchJobs(config: any): Promise<ExternalJob[]>;
  validateConfig(config: any): boolean;
}

/**
 * Indeed API Adapter
 */
export class IndeedAdapter implements JobImportAdapter {
  name = "indeed";

  async fetchJobs(config: any): Promise<ExternalJob[]> {
    const { apiKey, query, location, radius, jobType } = config;

    // Indeed API endpoint (example - actual endpoint may vary)
    const url = new URL("https://api.indeed.com/ads/apisearch");
    url.searchParams.append("publisher", apiKey);
    url.searchParams.append("q", query || "radiation oncology");
    url.searchParams.append("l", location || "");
    url.searchParams.append("radius", radius || "50");
    url.searchParams.append("jt", jobType || "fulltime");
    url.searchParams.append("format", "json");
    url.searchParams.append("v", "2");
    url.searchParams.append("limit", "100");

    try {
      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error(`Indeed API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      return (data.results || []).map((job: any) => ({
        externalId: job.jobkey,
        title: job.jobtitle,
        department: this.mapDepartment(job.jobtitle),
        location: `${job.city}, ${job.state}`,
        employmentType: this.mapEmploymentType(job.jobtype),
        clearanceRequired: "none",
        description: job.snippet || job.formattedRelativeTime || "",
        requirements: "See full job posting for requirements",
        benefits: job.formattedRelativeTime,
        salaryRange: job.salary || undefined,
        postedDate: job.date ? new Date(job.date) : undefined,
        sourceUrl: job.url,
      }));
    } catch (error) {
      console.error("[IndeedAdapter] Error fetching jobs:", error);
      throw error;
    }
  }

  validateConfig(config: any): boolean {
    return !!config.apiKey;
  }

  private mapDepartment(title: string): string {
    const lower = title.toLowerCase();
    if (lower.includes("physicist")) return "Medical Physics";
    if (lower.includes("dosimetrist")) return "Dosimetry";
    if (lower.includes("therapist")) return "Radiation Therapy";
    if (lower.includes("oncologist")) return "Radiation Oncology";
    if (lower.includes("nurse")) return "Nursing";
    return "Other";
  }

  private mapEmploymentType(type: string): "full-time" | "part-time" | "contract" | "locum-tenens" {
    const lower = type?.toLowerCase() || "";
    if (lower.includes("part")) return "part-time";
    if (lower.includes("contract")) return "contract";
    if (lower.includes("temporary") || lower.includes("locum")) return "locum-tenens";
    return "full-time";
  }
}

/**
 * LinkedIn API Adapter
 */
export class LinkedInAdapter implements JobImportAdapter {
  name = "linkedin";

  async fetchJobs(config: any): Promise<ExternalJob[]> {
    const { apiKey, apiSecret, keywords, location, jobType } = config;

    // LinkedIn API requires OAuth 2.0 authentication
    // This is a simplified example - actual implementation would need proper OAuth flow
    const accessToken = await this.getAccessToken(apiKey, apiSecret);

    const url = new URL("https://api.linkedin.com/v2/jobSearch");
    url.searchParams.append("keywords", keywords || "radiation oncology");
    url.searchParams.append("location", location || "United States");
    url.searchParams.append("count", "100");

    try {
      const response = await fetch(url.toString(), {
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "X-Restli-Protocol-Version": "2.0.0",
        },
      });

      if (!response.ok) {
        throw new Error(`LinkedIn API error: ${response.statusText}`);
      }

      const data = await response.json();

      return (data.elements || []).map((job: any) => ({
        externalId: job.id,
        title: job.title,
        department: this.mapDepartment(job.title),
        location: job.location?.name || "Remote",
        employmentType: this.mapEmploymentType(job.employmentStatus),
        clearanceRequired: "none",
        description: job.description || "",
        requirements: job.formattedDescription || "See full job posting for requirements",
        benefits: job.benefits,
        salaryRange: job.salary ? `${job.salary.min}-${job.salary.max}` : undefined,
        postedDate: job.listedAt ? new Date(job.listedAt) : undefined,
        closingDate: job.expireAt ? new Date(job.expireAt) : undefined,
        sourceUrl: job.applyUrl,
      }));
    } catch (error) {
      console.error("[LinkedInAdapter] Error fetching jobs:", error);
      throw error;
    }
  }

  validateConfig(config: any): boolean {
    return !!config.apiKey && !!config.apiSecret;
  }

  private async getAccessToken(clientId: string, clientSecret: string): Promise<string> {
    // Simplified OAuth flow - in production, this should use proper token management
    const response = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    const data = await response.json();
    return data.access_token;
  }

  private mapDepartment(title: string): string {
    const lower = title.toLowerCase();
    if (lower.includes("physicist")) return "Medical Physics";
    if (lower.includes("dosimetrist")) return "Dosimetry";
    if (lower.includes("therapist")) return "Radiation Therapy";
    if (lower.includes("oncologist")) return "Radiation Oncology";
    if (lower.includes("nurse")) return "Nursing";
    return "Other";
  }

  private mapEmploymentType(status: string): "full-time" | "part-time" | "contract" | "locum-tenens" {
    const lower = status?.toLowerCase() || "";
    if (lower.includes("part")) return "part-time";
    if (lower.includes("contract")) return "contract";
    if (lower.includes("temporary")) return "locum-tenens";
    return "full-time";
  }
}

/**
 * Custom RSS/Scraper Adapter
 */
export class CustomAdapter implements JobImportAdapter {
  name = "custom";

  async fetchJobs(config: any): Promise<ExternalJob[]> {
    const { feedUrl, selector } = config;

    // This adapter can handle RSS feeds or custom scraping
    // Implementation would depend on the specific source format
    
    try {
      const response = await fetch(feedUrl);
      const text = await response.text();

      // Parse RSS/XML or HTML based on content type
      // This is a placeholder - actual implementation would use proper parsing
      
      return [];
    } catch (error) {
      console.error("[CustomAdapter] Error fetching jobs:", error);
      throw error;
    }
  }

  validateConfig(config: any): boolean {
    return !!config.feedUrl;
  }
}

/**
 * Job Import Service
 */
export class JobImportService {
  private adapters: Map<string, JobImportAdapter> = new Map();

  constructor() {
    this.registerAdapter(new IndeedAdapter());
    this.registerAdapter(new LinkedInAdapter());
    this.registerAdapter(new CustomAdapter());
  }

  registerAdapter(adapter: JobImportAdapter) {
    this.adapters.set(adapter.name, adapter);
  }

  async syncJobs(sourceId: number, previewMode: boolean = false): Promise<{
    success: boolean;
    jobsFound: number;
    jobsImported: number;
    jobsUpdated: number;
    jobsSkipped: number;
    error?: string;
  }> {
    const db = await getDb();
    if (!db) {
      return {
        success: false,
        jobsFound: 0,
        jobsImported: 0,
        jobsUpdated: 0,
        jobsSkipped: 0,
        error: "Database not available",
      };
    }

    const syncStartedAt = new Date();
    let jobsFound = 0;
    let jobsImported = 0;
    let jobsUpdated = 0;
    let jobsSkipped = 0;
    let errorMessage: string | undefined;

    try {
      // Get source configuration
      const sources = await db.select().from(jobImportSources).where(eq(jobImportSources.id, sourceId)).limit(1);
      const source = sources[0];

      if (!source || !source.isActive) {
        throw new Error("Source not found or inactive");
      }

      // Get adapter
      const adapter = this.adapters.get(source.source);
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
      jobsFound = externalJobs.length;

      // Process each job
      for (const externalJob of externalJobs) {
        try {
          // Check if job already exists
          const existing = await db
            .select()
            .from(jobs)
            .where(eq(jobs.externalJobId, externalJob.externalId))
            .limit(1);

          // Apply field mapping rules
          const mappedJob = await fieldMappingEngine.applyMappings(externalJob);

          // Skip database operations in preview mode
          if (!previewMode) {
            if (existing.length > 0) {
              // Update existing job
              await db
                .update(jobs)
                .set({
                  title: mappedJob.title,
                  description: mappedJob.description,
                  requirements: mappedJob.requirements,
                  benefits: mappedJob.benefits,
                  salaryRange: mappedJob.salaryRange,
                  updatedAt: new Date(),
                })
                .where(eq(jobs.id, existing[0].id));
              jobsUpdated++;
            } else {
              // Create new job
              await db.insert(jobs).values({
                employerId: null, // Imported jobs have no employer
                title: mappedJob.title,
                department: mappedJob.department,
                location: mappedJob.location,
                employmentType: mappedJob.employmentType,
                clearanceRequired: mappedJob.clearanceRequired || "none",
                description: mappedJob.description,
                requirements: mappedJob.requirements,
                benefits: mappedJob.benefits,
                salaryRange: mappedJob.salaryRange,
                externalJobId: externalJob.externalId,
                importSourceId: sourceId,
                postedDate: externalJob.postedDate || new Date(),
                closingDate: externalJob.closingDate,
                isActive: 1,
              });
              jobsImported++;
            }
          } else {
            // In preview mode, just count what would happen
            if (existing.length > 0) {
              jobsUpdated++;
            } else {
              jobsImported++;
            }
          }
        } catch (error) {
          console.error(`[JobImportService] Error processing job ${externalJob.externalId}:`, error);
          jobsSkipped++;
        }
      }

      // Update source last sync time
      await db
        .update(jobImportSources)
        .set({ lastSyncAt: new Date() })
        .where(eq(jobImportSources.id, sourceId));

      // Log successful sync
      await db.insert(jobImportLogs).values({
        sourceId,
        status: jobsSkipped > 0 ? "partial" : "success",
        jobsFound,
        jobsImported,
        jobsUpdated,
        jobsSkipped,
        syncStartedAt,
        syncCompletedAt: new Date(),
      });

      return {
        success: true,
        jobsFound,
        jobsImported,
        jobsUpdated,
        jobsSkipped,
      };
    } catch (error: any) {
      errorMessage = error.message;
      console.error("[JobImportService] Sync error:", error);

      // Log failed sync
      await db.insert(jobImportLogs).values({
        sourceId,
        status: "failed",
        jobsFound,
        jobsImported,
        jobsUpdated,
        jobsSkipped,
        errorMessage,
        syncStartedAt,
        syncCompletedAt: new Date(),
      });

      // Send email notification to admins about the failure
      try {
        const sources = await db.select().from(jobImportSources).where(eq(jobImportSources.id, sourceId)).limit(1);
        const source = sources[0];
        
        if (source) {
          // Get all admin users
          const admins = await db.select().from(users).where(eq(users.role, "admin"));
          
          const managementLink = `http://localhost:3000/employer/job-imports`; // TODO: Use production URL in production
          
          const emailHtml = generateImportFailureEmail({
            sourceName: source.name,
            sourceType: source.source,
            errorMessage: errorMessage || "Unknown error",
            errorDetails: error.stack,
            jobsImported,
            jobsFailed: jobsSkipped,
            managementLink,
          });

          // Send email to all admins
          for (const admin of admins) {
            if (admin.email) {
              await sendEmail({
                to: admin.email,
                subject: `⚠️ Job Import Failure: ${source.name}`,
                html: emailHtml,
              }).catch(err => {
                console.error(`[JobImportService] Failed to send email to ${admin.email}:`, err);
              });
            }
          }
          
          console.log(`[JobImportService] Sent failure notification emails to ${admins.length} admin(s)`);
        }
      } catch (emailError) {
        console.error("[JobImportService] Failed to send email notification:", emailError);
        // Don't throw - email failure shouldn't prevent error reporting
      }

      return {
        success: false,
        jobsFound,
        jobsImported,
        jobsUpdated,
        jobsSkipped,
        error: errorMessage,
      };
    }
  }

  /**
   * Alias for syncJobs for backward compatibility
   */
  async syncSource(sourceId: number): Promise<{
    success: boolean;
    jobsFound: number;
    jobsImported: number;
    jobsUpdated: number;
    jobsSkipped: number;
    error?: string;
  }> {
    return this.syncJobs(sourceId, false);
  }

  async syncAllActiveSources(): Promise<void> {
    const db = await getDb();
    if (!db) {
      console.error("[JobImportService] Database not available");
      return;
    }

    const sources = await db
      .select()
      .from(jobImportSources)
      .where(eq(jobImportSources.isActive, 1));

    for (const source of sources) {
      // Check if sync is due based on frequency
      if (source.lastSyncAt) {
        const hoursSinceLastSync = (Date.now() - source.lastSyncAt.getTime()) / (1000 * 60 * 60);
        if (hoursSinceLastSync < source.syncFrequency) {
          console.log(`[JobImportService] Skipping source ${source.id} - not due for sync`);
          continue;
        }
      }

      console.log(`[JobImportService] Syncing source ${source.id}: ${source.name}`);
      await this.syncSource(source.id);
    }
  }
}

// Export singleton instance
export const jobImportService = new JobImportService();
