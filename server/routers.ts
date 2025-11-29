import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { getDb } from "./db";
import { storagePut } from "./storage";
import { applications, jobs, users, workHistory, skills, education, emailPreferences, jobMatches, matchFeedback } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { invokeLLM } from "./_core/llm";
import * as ai from "./_core/ai";
import { notifyNewApplication, notifyNewContact } from "./notificationService";
import { sendApplicationConfirmationEmail, sendStatusChangeEmail } from "./emailService";
import { generateCapabilityStatementPDF } from "./capabilityStatement";
import { TRPCError } from "@trpc/server";
import { assessmentRouter } from "./api/routers/assessment";
import * as matchingService from "./matchingService";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  // Public routes
  public: router({
    // Public: Get shared comparison by token
    getSharedComparison: publicProcedure
      .input(z.object({
        token: z.string(),
        password: z.string().optional(),
      }))
      .query(async ({ input }) => {
        const share = await db.getSharedComparisonByToken(input.token);
        
        if (!share || !share.isActive) {
          throw new Error("Share not found or has been revoked");
        }
        
        // Check expiration
        if (share.expiresAt && new Date(share.expiresAt) < new Date()) {
          throw new Error("Share link has expired");
        }
        
        // Check view limit
        if (share.maxViews && share.viewCount >= share.maxViews) {
          throw new Error("Share link has reached its view limit");
        }
        
        // Check password if required
        if (share.passwordHash) {
          if (!input.password) {
            throw new Error("Password required");
          }
          const bcrypt = await import('bcryptjs');
          const isValid = await bcrypt.compare(input.password, share.passwordHash);
          if (!isValid) {
            throw new Error("Invalid password");
          }
        }
        
        // Increment view count
        await db.incrementShareViewCount(share.id);
        
        // Get comparison data
        const comparison = await db.getSavedComparisonById(share.comparisonId);
        if (!comparison) {
          throw new Error("Comparison not found");
        }
        
        return {
          comparison,
          comparisonData: JSON.parse(comparison.comparisonData),
        };
      }),
  }),
  
  // Capability Statement PDF
  capabilityStatement: router({
    download: publicProcedure.query(async () => {
      const pdfBuffer = await generateCapabilityStatementPDF();
      return {
        data: pdfBuffer.toString('base64'),
        filename: 'PROS_Capability_Statement.pdf',
      };
    }),
  }),
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  jobs: router({
    // Public: Get all active jobs
    list: publicProcedure.query(async () => {
      return await db.getAllActiveJobs();
    }),

    // Public: Get single job by ID
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const job = await db.getJobById(input.id);
        if (!job) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Job not found' });
        }
        return job;
      }),

    // Admin: Create new job
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        department: z.string().min(1),
        location: z.string().min(1),
        employmentType: z.enum(["full-time", "part-time", "contract", "locum-tenens"]),
        clearanceRequired: z.enum(["none", "public-trust", "secret", "top-secret"]),
        description: z.string().min(1),
        requirements: z.string().min(1),
        benefits: z.string().optional(),
        salaryRange: z.string().optional(),
        closingDate: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        const jobId = await db.createJob(input);
        
        // Trigger automatic match calculation in background (non-blocking)
        // This runs asynchronously and won't delay the response
        matchingService.calculateMatchesForJob(jobId)
          .then((matchCount) => {
            console.log(`[Auto-Match] Calculated ${matchCount} candidate matches for job ${jobId}`);
          })
          .catch((error) => {
            console.error(`[Auto-Match] Failed to calculate matches for job ${jobId}:`, error);
            // Don't throw - matching failure shouldn't block job creation
          });
        
        return { success: true };
      }),

    // Admin: Update job
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        department: z.string().min(1).optional(),
        location: z.string().min(1).optional(),
        employmentType: z.enum(["full-time", "part-time", "contract", "locum-tenens"]).optional(),
        clearanceRequired: z.enum(["none", "public-trust", "secret", "top-secret"]).optional(),
        description: z.string().min(1).optional(),
        requirements: z.string().min(1).optional(),
        benefits: z.string().optional(),
        salaryRange: z.string().optional(),
        isActive: z.number().optional(),
        closingDate: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        
        // Check if job is being activated
        const wasActivated = updates.isActive === 1;
        
        await db.updateJob(id, updates);
        
        // Trigger automatic match calculation if job was activated
        if (wasActivated) {
          matchingService.calculateMatchesForJob(id)
            .then((matchCount) => {
              console.log(`[Auto-Match] Calculated ${matchCount} candidate matches for activated job ${id}`);
            })
            .catch((error) => {
              console.error(`[Auto-Match] Failed to calculate matches for job ${id}:`, error);
              // Don't throw - matching failure shouldn't block job update
            });
        }
        
        return { success: true };
      }),

    // Admin: Delete job (soft delete)
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteJob(input.id);
        return { success: true };
      }),
  }),

  applications: router({
    // Public: Submit application
    submit: publicProcedure
      .input(z.object({
        jobId: z.number(),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().min(1),
        resumeFile: z.object({
          name: z.string(),
          data: z.string(), // base64 encoded
          type: z.string(),
        }).optional(), // Optional: can use existing resume from profile
        resumeUrl: z.string().optional(), // Optional: use existing resume URL from profile
        resumeFileName: z.string().optional(), // Optional: filename of existing resume
        coverLetter: z.string().optional(),
        yearsExperience: z.number().optional(),
        currentClearance: z.string().optional(),
        certifications: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Use profile resume URL if provided, otherwise upload new resume
        let resumeUrl: string;
        let resumeFileName: string;
        
        if (input.resumeUrl && input.resumeFileName) {
          // Use existing resume from profile
          resumeUrl = input.resumeUrl;
          resumeFileName = input.resumeFileName;
        } else if (input.resumeFile) {
          // Upload new resume to S3
          const resumeBuffer = Buffer.from(input.resumeFile.data, 'base64');
          const timestamp = Date.now();
          const sanitizedName = input.resumeFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
          const fileKey = `resumes/${input.jobId}/${timestamp}-${sanitizedName}`;
          
          const result = await storagePut(
            fileKey,
            resumeBuffer,
            input.resumeFile.type
          );
          resumeUrl = result.url;
          resumeFileName = input.resumeFile.name;
        } else {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Either resumeFile or resumeUrl must be provided'
          });
        }

        // Create application record
        const { applicationId } = await db.createApplication({
          jobId: input.jobId,
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          resumeUrl,
          resumeFileName,
          coverLetter: input.coverLetter,
          yearsExperience: input.yearsExperience,
          currentClearance: input.currentClearance,
          certifications: input.certifications,
        });

        // Get job details for notification
        const job = await db.getJobById(input.jobId);
        
        // Get all admin users to notify
        const adminUsers = await db.getAdminUsers();
        
        // Send notification to all admins
        for (const admin of adminUsers) {
          await notifyNewApplication(
            admin.id,
            applicationId,
            `${input.firstName} ${input.lastName}`,
            job?.title || 'Unknown Position'
          );
        }

        // Send confirmation email to candidate
        await sendApplicationConfirmationEmail({
          candidateName: `${input.firstName} ${input.lastName}`,
          candidateEmail: input.email,
          jobTitle: job?.title || 'Unknown Position',
          jobId: input.jobId,
          applicationId,
          resumeFileName: input.resumeFileName || input.resumeFile?.name,
          submittedAt: new Date(),
        });

        // Check for high-match candidate and send admin alert
        // Try to find match score for this candidate-job pair
        try {
          const database = await db.getDb();
          if (database) {
            // Try to find user by email to get match score
            const candidateUsers = await database
              .select()
              .from(users)
              .where(eq(users.email, input.email))
              .limit(1);

            if (candidateUsers.length > 0) {
              const candidateUser = candidateUsers[0];
              
              // Get match score for this job-candidate pair
              const matches = await database
                .select()
                .from(jobMatches)
                .where(
                  and(
                    eq(jobMatches.userId, candidateUser.id),
                    eq(jobMatches.jobId, input.jobId)
                  )
                )
                .limit(1);

              if (matches.length > 0) {
                const match = matches[0];
                const matchScore = typeof match.matchScore === 'string' 
                  ? parseFloat(match.matchScore) 
                  : match.matchScore;

                // Send admin alert if match score is ≥85%
                if (matchScore >= 85) {
                  const matchReasons = match.matchReasons 
                    ? JSON.parse(match.matchReasons) 
                    : [];

                  // Send alert to all admin users
                  const { sendAdminCandidateAlert } = await import('./emailService');
                  for (const admin of adminUsers) {
                    if (admin.email) {
                      await sendAdminCandidateAlert(
                        admin.email,
                        `${input.firstName} ${input.lastName}`,
                        input.email,
                        job?.title || 'Unknown Position',
                        matchScore,
                        matchReasons
                      ).catch(error => {
                        console.error(`[Admin Alert] Failed to send to ${admin.email}:`, error);
                        // Don't throw - alert failure shouldn't block application
                      });
                    }
                  }

                  console.log(`[Admin Alert] High-match candidate (${matchScore}%) applied for ${job?.title}`);
                }
              }
            }
          }
        } catch (error) {
          console.error('[Admin Alert] Error checking match score:', error);
          // Don't throw - match check failure shouldn't block application
        }

        return { success: true, applicationId };
      }),

    // Admin: Get all applications
    listAll: adminProcedure.query(async () => {
      return await db.getAllApplications();
    }),

    // Admin: Get applications for specific job
    listByJob: adminProcedure
      .input(z.object({ jobId: z.number() }))
      .query(async ({ input }) => {
        return await db.getApplicationsByJobId(input.jobId);
      }),

    // Protected: Get current user's applications
    getMyApplications: protectedProcedure
      .query(async ({ ctx }) => {
        const database = await db.getDb();
        if (!database) return [];

        const userApplications = await database.select({
          id: applications.id,
          jobId: applications.jobId,
          jobTitle: jobs.title,
          status: applications.status,
          submittedAt: applications.submittedAt,
          resumeFileName: applications.resumeFileName,
        })
        .from(applications)
        .leftJoin(jobs, eq(applications.jobId, jobs.id))
        .where(eq(applications.email, ctx.user.email || ''));

        return userApplications;
      }),

    // Admin: Update application status
    updateApplicationStatus: adminProcedure
      .input(z.object({
        applicationId: z.number(),
        status: z.enum(["new", "reviewing", "interview", "offer", "rejected", "hired"]),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await db.getDb();
        if (!database) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
        }

        // Get application details
        const app = await database.select()
          .from(applications)
          .where(eq(applications.id, input.applicationId))
          .limit(1);

        if (app.length === 0) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Application not found' });
        }

        const application = app[0];
        const oldStatus = application.status;

        // Update status
        await database.update(applications)
          .set({ status: input.status })
          .where(eq(applications.id, input.applicationId));

        // Get job title
        const job = await database.select({ title: jobs.title })
          .from(jobs)
          .where(eq(jobs.id, application.jobId))
          .limit(1);

        // Send status change email
        await sendStatusChangeEmail({
          candidateName: `${application.firstName} ${application.lastName}`,
          candidateEmail: application.email,
          jobTitle: job[0]?.title || 'Unknown Position',
          oldStatus,
          newStatus: input.status,
          message: input.message,
        });

        return { success: true };
      }),

    // Admin: Get all candidate resumes
    getAllResumes: adminProcedure
      .input(z.object({
        jobId: z.number().optional(),
        status: z.enum(["new", "reviewing", "interview", "offer", "rejected", "hired"]).optional(),
        search: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        const database = await db.getDb();
        if (!database) return [];

        let query = database.select({
          id: applications.id,
          firstName: applications.firstName,
          lastName: applications.lastName,
          email: applications.email,
          phone: applications.phone,
          resumeUrl: applications.resumeUrl,
          resumeFileName: applications.resumeFileName,
          jobId: applications.jobId,
          jobTitle: jobs.title,
          status: applications.status,
          submittedAt: applications.submittedAt,
        })
        .from(applications)
        .leftJoin(jobs, eq(applications.jobId, jobs.id));

        // Apply filters
        const conditions = [];
        if (input?.jobId) {
          conditions.push(eq(applications.jobId, input.jobId));
        }
        if (input?.status) {
          conditions.push(eq(applications.status, input.status));
        }

        if (conditions.length > 0) {
          query = query.where(and(...conditions)) as any;
        }

        let results = await query;

        // Apply search filter (client-side for simplicity)
        if (input?.search) {
          const searchLower = input.search.toLowerCase();
          results = results.filter((r: any) => 
            r.firstName.toLowerCase().includes(searchLower) ||
            r.lastName.toLowerCase().includes(searchLower) ||
            r.email.toLowerCase().includes(searchLower) ||
            (r.jobTitle && r.jobTitle.toLowerCase().includes(searchLower))
          );
        }

        return results;
      }),

    // Admin: Update application status
    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["new", "reviewing", "interview", "offer", "rejected", "hired"]),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateApplicationStatus(input.id, input.status, input.notes);
        return { success: true };
      }),
  }),

  contacts: router({
    // Public: Submit contact form
    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        organization: z.string().optional(),
        subject: z.string().min(1),
        message: z.string().min(1),
        inquiryType: z.enum(["staffing", "technology", "partnership", "general"]),
      }))
      .mutation(async ({ input }) => {
        await db.createContact(input);
        
        // Get all admin users to notify
        const adminUsers = await db.getAdminUsers();
        
        // Send notification to all admins
        for (const admin of adminUsers) {
          await notifyNewContact(
            admin.id,
            0, // We don't have the contact ID, using 0 as placeholder
            input.name,
            input.inquiryType
          );
        }
        
        return { success: true };
      }),

    // Admin: Get all contacts
    listAll: adminProcedure.query(async () => {
      return await db.getAllContacts();
    }),

    // Admin: Update contact status
    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["new", "contacted", "resolved"]),
      }))
      .mutation(async ({ input }) => {
        await db.updateContactStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  protocols: router({
    // Protected: Get all protocols
    list: protectedProcedure.query(async () => {
      return await db.getAllProtocols();
    }),

    // Protected: Get single protocol by ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const protocol = await db.getProtocolById(input.id);
        if (!protocol) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Protocol not found' });
        }
        return protocol;
      }),

    // Protected: Get user's favorite protocols
    getFavorites: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserFavoriteProtocols(ctx.user.id);
    }),

    // Protected: Add protocol to favorites
    addFavorite: protectedProcedure
      .input(z.object({ protocolId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.addProtocolFavorite(ctx.user.id, input.protocolId);
        return { success: true };
      }),

    // Protected: Remove protocol from favorites
    removeFavorite: protectedProcedure
      .input(z.object({ protocolId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.removeProtocolFavorite(ctx.user.id, input.protocolId);
        return { success: true };
      }),

    // Protected: Check if protocol is favorited
    isFavorited: protectedProcedure
      .input(z.object({ protocolId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.isProtocolFavorited(ctx.user.id, input.protocolId);
      }),

    // Admin: Create new protocol
    create: adminProcedure
      .input(z.object({
        title: z.string(),
        diseasesite: z.string(),
        stage: z.string().optional(),
        modality: z.string(),
        intent: z.enum(["definitive", "adjuvant", "neoadjuvant", "palliative"]),
        totalDose: z.string(),
        fractions: z.number(),
        dosePerFraction: z.string(),
        targetVolume: z.string().optional(),
        oarConstraints: z.string().optional(),
        technique: z.string().optional(),
        clinicalNotes: z.string().optional(),
        references: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createProtocol({ ...input, createdBy: ctx.user.id });
        return { success: true };
      }),

    // Admin: Update protocol
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        diseasesite: z.string().optional(),
        stage: z.string().optional(),
        modality: z.string().optional(),
        intent: z.enum(["definitive", "adjuvant", "neoadjuvant", "palliative"]).optional(),
        totalDose: z.string().optional(),
        fractions: z.number().optional(),
        dosePerFraction: z.string().optional(),
        targetVolume: z.string().optional(),
        oarConstraints: z.string().optional(),
        technique: z.string().optional(),
        clinicalNotes: z.string().optional(),
        references: z.string().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateProtocol(id, updates);
        return { success: true };
      }),

    // Admin: Delete protocol (soft delete)
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProtocol(input.id);
        return { success: true };
      }),
  }),

  newsletter: router({
    // Public: Get all published newsletter issues
    listIssues: publicProcedure.query(async () => {
      return await db.getAllPublishedNewsletterIssues();
    }),

    // Public: Get single newsletter issue with articles
    getIssue: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const issue = await db.getNewsletterIssueById(input.id);
        if (!issue) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Newsletter issue not found' });
        }
        const articles = await db.getNewsletterArticlesByIssueId(input.id);
        return { issue, articles };
      }),

    // Public: Subscribe to newsletter
    subscribe: publicProcedure
      .input(z.object({
        email: z.string().email(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        organization: z.string().optional(),
        jobTitle: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createNewsletterSubscriber(
          input.email,
          input.firstName,
          input.lastName,
          input.organization,
          input.jobTitle
        );
        return { success: true };
      }),
  }),

  admin: router({
    // Get all jobs (including inactive)
    getAllJobs: adminProcedure.query(async () => {
      return await db.getAllJobs();
    }),

    // Get all applications
    getAllApplications: adminProcedure.query(async () => {
      return await db.getAllApplications();
    }),

    // Get all contacts
    getAllContacts: adminProcedure.query(async () => {
      return await db.getAllContacts();
    }),

    // Get all newsletter subscribers
    getAllSubscribers: adminProcedure.query(async () => {
      return await db.getAllNewsletterSubscribers();
    }),

    // Get all blog posts (including unpublished)
    getAllBlogPosts: adminProcedure.query(async () => {
      return await db.getAllBlogPosts();
    }),

    // Get dashboard statistics
    getStats: adminProcedure.query(async () => {
      const activeJobs = await db.countActiveJobs();
      const pendingApplications = await db.countPendingApplications();
      const unreadContacts = await db.countUnreadContacts();
      const newsletterSubscribers = await db.countNewsletterSubscribers();
      
      return {
        activeJobs,
        pendingApplications,
        unreadContacts,
        newsletterSubscribers,
        recentActivity: [],
      };
    }),

    // AI: Generate job description
    generateJobDescription: adminProcedure
      .input(z.object({
        title: z.string(),
        department: z.string(),
        location: z.string(),
        clearance: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await ai.generateJobDescription(input);
      }),

    // AI: Analyze resume
    analyzeResume: adminProcedure
      .input(z.object({
        resumeText: z.string(),
        jobDescription: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await ai.analyzeResume(input.resumeText, input.jobDescription);
      }),

    // AI: Generate contact response
    generateContactResponse: adminProcedure
      .input(z.object({
        type: z.string(),
        name: z.string(),
        organization: z.string().optional(),
        message: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await ai.generateContactResponse(input);
      }),

    // Email Monitoring: Get notification logs
    getNotificationLogs: adminProcedure
      .input(z.object({
        dateFilter: z.enum(['all', 'today', 'week', 'month']),
        typeFilter: z.enum(['weekly_digest', 'admin_alert', 'instant_match']).optional(),
      }))
      .query(async ({ input }) => {
        const database = await db.getDb();
        if (!database) return [];

        const { notificationLog } = await import('../drizzle/schema');
        const { gte, eq, and } = await import('drizzle-orm');

        // Calculate date threshold
        let dateThreshold: Date | undefined;
        if (input.dateFilter !== 'all') {
          const now = new Date();
          if (input.dateFilter === 'today') {
            dateThreshold = new Date(now.setHours(0, 0, 0, 0));
          } else if (input.dateFilter === 'week') {
            dateThreshold = new Date(now.setDate(now.getDate() - 7));
          } else if (input.dateFilter === 'month') {
            dateThreshold = new Date(now.setMonth(now.getMonth() - 1));
          }
        }

        // Build query conditions
        const conditions = [];
        if (dateThreshold) {
          conditions.push(gte(notificationLog.sentAt, dateThreshold));
        }
        if (input.typeFilter) {
          conditions.push(eq(notificationLog.type, input.typeFilter));
        }

        // Query logs with user info
        const logs = await database
          .select({
            id: notificationLog.id,
            userId: notificationLog.userId,
            type: notificationLog.type,
            jobIds: notificationLog.jobIds,
            sentAt: notificationLog.sentAt,
            userName: users.name,
            userEmail: users.email,
          })
          .from(notificationLog)
          .leftJoin(users, eq(notificationLog.userId, users.id))
          .where(conditions.length > 0 ? and(...conditions) : undefined)
          .orderBy(notificationLog.sentAt)
          .limit(100);

        return logs;
      }),

    // Email Monitoring: Get statistics
    getEmailStatistics: adminProcedure
      .input(z.object({
        dateFilter: z.enum(['all', 'today', 'week', 'month']),
      }))
      .query(async ({ input }) => {
        const database = await db.getDb();
        if (!database) {
          return {
            totalSent: 0,
            successful: 0,
            failed: 0,
            pending: 0,
            weeklyDigests: 0,
            adminAlerts: 0,
            instantMatches: 0,
          };
        }

        const { notificationLog } = await import('../drizzle/schema');
        const { gte, eq } = await import('drizzle-orm');

        // Calculate date threshold
        let dateThreshold: Date | undefined;
        if (input.dateFilter !== 'all') {
          const now = new Date();
          if (input.dateFilter === 'today') {
            dateThreshold = new Date(now.setHours(0, 0, 0, 0));
          } else if (input.dateFilter === 'week') {
            dateThreshold = new Date(now.setDate(now.getDate() - 7));
          } else if (input.dateFilter === 'month') {
            dateThreshold = new Date(now.setMonth(now.getMonth() - 1));
          }
        }

        // Query all logs
        const logs = await database
          .select()
          .from(notificationLog)
          .where(dateThreshold ? gte(notificationLog.sentAt, dateThreshold) : undefined);

        // Calculate statistics
        const totalSent = logs.length;
        const weeklyDigests = logs.filter(l => l.type === 'weekly_digest').length;
        const adminAlerts = logs.filter(l => l.type === 'admin_alert').length;
        const instantMatches = logs.filter(l => l.type === 'instant_match').length;

        return {
          totalSent,
          successful: totalSent, // All logged emails are considered successful
          failed: 0, // Failed emails are not logged
          pending: 0, // No pending tracking yet
          weeklyDigests,
          adminAlerts,
          instantMatches,
        };
      }),

    // Email Monitoring: Send test weekly digests
    sendTestWeeklyDigests: adminProcedure
      .mutation(async () => {
        const { sendAllWeeklyDigests } = await import('./emailService');
        const result = await sendAllWeeklyDigests();
        return result;
      }),

    // Email Monitoring: Get email trends over time
    getEmailTrends: adminProcedure
      .input(z.object({
        dateFilter: z.enum(['week', 'month', 'year']),
      }))
      .query(async ({ input }) => {
        const database = await db.getDb();
        if (!database) return [];

        const { notificationLog } = await import('../drizzle/schema');
        const { gte } = await import('drizzle-orm');

        // Calculate date threshold
        const now = new Date();
        let dateThreshold: Date;
        if (input.dateFilter === 'week') {
          dateThreshold = new Date(now.setDate(now.getDate() - 7));
        } else if (input.dateFilter === 'month') {
          dateThreshold = new Date(now.setMonth(now.getMonth() - 1));
        } else {
          dateThreshold = new Date(now.setFullYear(now.getFullYear() - 1));
        }

        // Query logs within date range
        const logs = await database
          .select()
          .from(notificationLog)
          .where(gte(notificationLog.sentAt, dateThreshold))
          .orderBy(notificationLog.sentAt);

        // Group by date
        const trendMap = new Map<string, { date: string; count: number; weeklyDigest: number; adminAlert: number; instantMatch: number }>();
        
        logs.forEach(log => {
          const dateKey = log.sentAt.toISOString().split('T')[0]; // YYYY-MM-DD
          if (!trendMap.has(dateKey)) {
            trendMap.set(dateKey, {
              date: dateKey,
              count: 0,
              weeklyDigest: 0,
              adminAlert: 0,
              instantMatch: 0,
            });
          }
          const trend = trendMap.get(dateKey)!;
          trend.count++;
          if (log.type === 'weekly_digest') trend.weeklyDigest++;
          if (log.type === 'admin_alert') trend.adminAlert++;
          if (log.type === 'instant_match') trend.instantMatch++;
        });

        return Array.from(trendMap.values()).sort((a, b) => a.date.localeCompare(b.date));
      }),

    // Email Monitoring: Get hourly activity patterns
    getEmailActivityPattern: adminProcedure
      .query(async () => {
        const database = await db.getDb();
        if (!database) return [];

        const { notificationLog } = await import('../drizzle/schema');

        // Query all logs
        const logs = await database.select().from(notificationLog);

        // Group by hour
        const hourMap = new Map<number, number>();
        for (let i = 0; i < 24; i++) {
          hourMap.set(i, 0);
        }

        logs.forEach(log => {
          const hour = log.sentAt.getHours();
          hourMap.set(hour, (hourMap.get(hour) || 0) + 1);
        });

        return Array.from(hourMap.entries()).map(([hour, count]) => ({
          hour: `${hour.toString().padStart(2, '0')}:00`,
          count,
        }));
      }),

    // Email Monitoring: Get click-through rate statistics
    getClickThroughStats: adminProcedure
      .query(async () => {
        const database = await db.getDb();
        if (!database) return { totalSent: 0, totalClicks: 0, ctr: 0, byEmailType: [] };

        const { notificationLog, emailClicks } = await import('../drizzle/schema');
        const { isNotNull } = await import('drizzle-orm');

        // Count total emails sent
        const sentLogs = await database.select().from(notificationLog);
        const totalSent = sentLogs.length;

        // Count total clicks (only records with clickedAt set)
        const clickLogs = await database.select().from(emailClicks).where(isNotNull(emailClicks.clickedAt));
        const totalClicks = clickLogs.length;

        const ctr = totalSent > 0 ? (totalClicks / totalSent) * 100 : 0;

        // Calculate CTR by email type
        const typeStats = new Map<string, { sent: number; clicks: number }>();
        
        sentLogs.forEach(log => {
          const current = typeStats.get(log.type) || { sent: 0, clicks: 0 };
          current.sent++;
          typeStats.set(log.type, current);
        });

        clickLogs.forEach(click => {
          const current = typeStats.get(click.emailType) || { sent: 0, clicks: 0 };
          current.clicks++;
          typeStats.set(click.emailType, current);
        });

        const byEmailType = Array.from(typeStats.entries()).map(([type, stats]) => ({
          emailType: type,
          sent: stats.sent,
          clicks: stats.clicks,
          ctr: stats.sent > 0 ? (stats.clicks / stats.sent) * 100 : 0,
        }));

        return {
          totalSent,
          totalClicks,
          ctr: parseFloat(ctr.toFixed(2)),
          byEmailType,
        };
      }),

    // Email Monitoring: Get top clicked jobs
    getTopClickedJobs: adminProcedure
      .input(z.object({ limit: z.number().default(10) }))
      .query(async ({ input }) => {
        const database = await db.getDb();
        if (!database) return [];

        const { emailClicks, jobs } = await import('../drizzle/schema');
        const { isNotNull, eq, desc, sql } = await import('drizzle-orm');

        // Get click counts per job
        const clickCounts = await database
          .select({
            jobId: emailClicks.jobId,
            clickCount: sql<number>`count(*)`
          })
          .from(emailClicks)
          .where(isNotNull(emailClicks.clickedAt))
          .groupBy(emailClicks.jobId)
          .orderBy(desc(sql`count(*)`))  
          .limit(input.limit);

        // Get job details
        const topJobs = [];
        for (const { jobId, clickCount } of clickCounts) {
          const jobResult = await database.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
          if (jobResult.length > 0) {
            topJobs.push({
              jobId,
              jobTitle: jobResult[0].title,
              department: jobResult[0].department,
              location: jobResult[0].location,
              clickCount: Number(clickCount),
            });
          }
        }

        return topJobs;
      }),

    // Feedback Analytics: Get overall satisfaction rate
    getFeedbackStats: adminProcedure
      .query(async () => {
        const database = await getDb();
        if (!database) return { totalFeedback: 0, thumbsUp: 0, thumbsDown: 0, satisfactionRate: 0 };

        const allFeedback = await database.select().from(matchFeedback);
        const thumbsUp = allFeedback.filter(f => f.rating === 'thumbs_up').length;
        const thumbsDown = allFeedback.filter(f => f.rating === 'thumbs_down').length;
        const total = allFeedback.length;

        return {
          totalFeedback: total,
          thumbsUp,
          thumbsDown,
          satisfactionRate: total > 0 ? Math.round((thumbsUp / total) * 100) : 0,
        };
      }),

    // Feedback Analytics: Get feedback reason breakdown
    getFeedbackReasons: adminProcedure
      .query(async () => {
        const database = await getDb();
        if (!database) return [];

        const negativeFeedback = await database.select()
          .from(matchFeedback)
          .where(eq(matchFeedback.rating, 'thumbs_down'));

        const reasonCounts: Record<string, number> = {};
        
        negativeFeedback.forEach(feedback => {
          if (feedback.feedbackReasons) {
            const reasons = JSON.parse(feedback.feedbackReasons);
            reasons.forEach((reason: string) => {
              reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
            });
          }
        });

        return Object.entries(reasonCounts)
          .map(([reason, count]) => ({ reason, count }))
          .sort((a, b) => b.count - a.count);
      }),

    // Feedback Analytics: Get jobs with most negative feedback
    getJobsWithNegativeFeedback: adminProcedure
      .query(async () => {
        const database = await getDb();
        if (!database) return [];

        const negativeFeedback = await database.select()
          .from(matchFeedback)
          .where(eq(matchFeedback.rating, 'thumbs_down'));

        const jobCounts: Record<number, number> = {};
        negativeFeedback.forEach(feedback => {
          jobCounts[feedback.jobId] = (jobCounts[feedback.jobId] || 0) + 1;
        });

        const topJobs = [];
        for (const [jobIdStr, count] of Object.entries(jobCounts).sort((a, b) => b[1] - a[1]).slice(0, 10)) {
          const jobId = parseInt(jobIdStr);
          const jobResult = await database.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
          if (jobResult.length > 0) {
            topJobs.push({
              jobId,
              jobTitle: jobResult[0].title,
              department: jobResult[0].department,
              location: jobResult[0].location,
              negativeFeedbackCount: count,
            });
          }
        }

        return topJobs;
      }),
  }),

  // AI Chat Assistant (public)
  chat: router({
    send: publicProcedure
      .input(z.object({
        message: z.string(),
        history: z.array(z.object({
          role: z.enum(['system', 'user', 'assistant']),
          content: z.string(),
        })).optional(),
      }))
      .mutation(async ({ input }) => {
        return await ai.chatAssistant(input.message, input.history);
      }),
  }),

  // AI Career Coach
  careerCoach: router({
    // Chat with career coach
    chat: protectedProcedure
      .input(z.object({
        message: z.string(),
        history: z.array(z.object({
          role: z.enum(['system', 'user', 'assistant']),
          content: z.string(),
        })).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getCareerAdvice } = await import('./aiCareerCoach');
        
        // Build context from user profile
        const userSkills = await getDb().then(db => 
          db!.select().from(skills).where(eq(skills.userId, ctx.user.id))
        );
        
        const context = {
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          skills: userSkills.map(s => s.skillName),
        };
        
        const messages = input.history?.map(h => ({
          role: h.role as 'system' | 'user' | 'assistant',
          content: h.content
        })) || [];
        
        const response = await getCareerAdvice({ messages, context }, input.message);
        return { response };
      }),

    // Analyze resume
    analyzeResume: protectedProcedure
      .input(z.object({
        resumeText: z.string(),
        targetRole: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { analyzeResume } = await import('./aiCareerCoach');
        return await analyzeResume(input.resumeText, input.targetRole);
      }),

    // Generate cover letter
    generateCoverLetter: protectedProcedure
      .input(z.object({
        jobId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { generateCoverLetter } = await import('./aiCareerCoach');
        
        // Get job details
        const database = await getDb();
        const jobDetails = await database!.select().from(jobs).where(eq(jobs.id, input.jobId)).limit(1);
        if (jobDetails.length === 0) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Job not found' });
        }
        
        const job = jobDetails[0];
        
        // Get user profile and work history
        const userSkills = await database!.select().from(skills).where(eq(skills.userId, ctx.user.id));
        const userWorkHistory = await database!.select().from(workHistory).where(eq(workHistory.userId, ctx.user.id));
        
        // Build candidate background
        const background = `${userWorkHistory.map(w => 
          `${w.title} at ${w.company} (${w.startDate} - ${w.endDate || 'Present'})`
        ).join('\n')}`;
        
        const coverLetter = await generateCoverLetter({
          candidateName: ctx.user.name || 'Candidate',
          candidateBackground: background,
          jobTitle: job.title,
          companyName: 'Healthcare Facility', // Could be enhanced with actual company data
          jobDescription: job.description,
          keySkills: userSkills.map(s => s.skillName),
        });
        
        return { coverLetter };
      }),

    // Analyze skill gaps
    analyzeSkillGaps: protectedProcedure
      .input(z.object({
        targetRole: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { analyzeSkillGaps } = await import('./aiCareerCoach');
        
        const database = await getDb();
        const userSkills = await database!.select().from(skills).where(eq(skills.userId, ctx.user.id));
        const userWorkHistory = await database!.select().from(workHistory).where(eq(workHistory.userId, ctx.user.id));
        
        // Calculate years of experience
        const yearsExperience = userWorkHistory.reduce((total, work) => {
          if (!work.startDate) return total;
          const start = new Date(work.startDate);
          const end = work.endDate ? new Date(work.endDate) : new Date();
          const years = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365);
          return total + years;
        }, 0);
        
        return await analyzeSkillGaps({
          currentSkills: userSkills.map(s => s.skillName),
          targetRole: input.targetRole,
          yearsExperience: Math.round(yearsExperience),
        });
      }),

    // Generate interview questions
    generateInterviewQuestions: protectedProcedure
      .input(z.object({
        jobId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const { generateInterviewQuestions } = await import('./aiCareerCoach');
        
        const database = await getDb();
        const jobDetails = await database!.select().from(jobs).where(eq(jobs.id, input.jobId)).limit(1);
        if (jobDetails.length === 0) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Job not found' });
        }
        
        const job = jobDetails[0];
        
        return await generateInterviewQuestions({
          jobTitle: job.title,
          jobDescription: job.description,
          experienceLevel: 'mid', // Could be enhanced with actual level detection
        });
      }),
  }),

  // Notifications
  notifications: router({
    // Get notifications for current user
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getNotificationsForUser(ctx.user.id);
    }),

    // Get unread count
    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUnreadNotificationCount(ctx.user.id);
    }),

    // Mark notification as read
    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),

    // Mark all as read
    markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
      await db.markAllNotificationsAsRead(ctx.user.id);
      return { success: true };
    }),

    // Delete notification
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteNotification(input.id);
        return { success: true };
      }),
  }),

  // Blog
  blog: router({
    // Public: Get all published blog posts
    list: publicProcedure.query(async () => {
      return await db.getAllPublishedBlogPosts();
    }),

    // Public: Get blog post by slug
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const post = await db.getBlogPostBySlug(input.slug);
        if (!post) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Blog post not found' });
        }
        // Increment view count
        await db.incrementBlogPostViews(input.slug);
        return post;
      }),

    // Public: Get blog posts by category
    getByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return await db.getBlogPostsByCategory(input.category);
      }),

    // Public: Search blog posts
    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchBlogPosts(input.query);
      }),

    // Public: Get related posts
    getRelated: publicProcedure
      .input(z.object({ slug: z.string(), category: z.string(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getRelatedBlogPosts(input.slug, input.category, input.limit);
      }),

    // Admin: Get blog post by ID
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const post = await db.getBlogPostById(input.id);
        if (!post) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Blog post not found' });
        }
        return post;
      }),

    // Admin: Create blog post
    create: adminProcedure
      .input(z.object({
        title: z.string(),
        slug: z.string(),
        excerpt: z.string(),
        content: z.string(),
        category: z.string(),
        tags: z.string().optional(),
        authorName: z.string(),
        authorCredentials: z.string().optional(),
        featuredImage: z.string().optional(),
        readTime: z.number(),
        isPublished: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createBlogPost({ ...input, authorId: ctx.user.id });
        return { success: true };
      }),

    // Admin: Update blog post
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        slug: z.string().optional(),
        excerpt: z.string().optional(),
        content: z.string().optional(),
        category: z.string().optional(),
        tags: z.string().optional(),
        authorName: z.string().optional(),
        authorCredentials: z.string().optional(),
        featuredImage: z.string().optional(),
        readTime: z.number().optional(),
        isPublished: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateBlogPost(id, updates);
        return { success: true };
      }),

    // Admin: Update blog post status
    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        isPublished: z.number(),
      }))
      .mutation(async ({ input }) => {
        await db.updateBlogPost(input.id, { isPublished: input.isPublished });
        return { success: true };
      }),

    // Admin: Delete blog post
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteBlogPost(input.id);
        return { success: true };
      }),

    // Admin: Upload blog image
    uploadImage: adminProcedure
      .input(z.object({
        imageData: z.string(), // base64 encoded image
        fileName: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        // Convert base64 to buffer
        const base64Data = input.imageData.split(',')[1] || input.imageData;
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const ext = input.fileName.split('.').pop() || 'jpg';
        const fileKey = `blog-images/${timestamp}-${randomStr}.${ext}`;
        
        // Upload to S3
        const { url } = await storagePut(fileKey, buffer, input.mimeType);
        
        return { url };
      }),
  }),

  profile: router({
    // Protected: Update user profile
    update: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        organization: z.string().optional(),
        jobTitle: z.string().optional(),
        credentials: z.string().optional(),
        specialty: z.string().optional(),
        yearsExperience: z.number().optional(),
        bio: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUser(ctx.user.id, input);
        return { success: true };
      }),

    // Protected: Upload resume
    uploadResume: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded
        fileType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Validate file type
        const allowedTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        
        if (!allowedTypes.includes(input.fileType)) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Invalid file type. Only PDF, DOC, and DOCX files are allowed.'
          });
        }

        // Convert base64 to buffer
        const buffer = Buffer.from(input.fileData, 'base64');
        
        // Validate file size (max 10MB)
        const fileSizeInMB = buffer.length / (1024 * 1024);
        if (fileSizeInMB > 10) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'File size exceeds 10MB limit.'
          });
        }
        
        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const ext = input.fileName.split('.').pop() || 'pdf';
        const fileKey = `resumes/${ctx.user.id}-${timestamp}-${randomStr}.${ext}`;
        
        // Upload to S3
        const { url } = await storagePut(fileKey, buffer, input.fileType);
        
        // Update user record with metadata
        await db.updateUser(ctx.user.id, { 
          resumeUrl: url,
          resumeFileName: input.fileName,
          resumeUploadedAt: new Date()
        });
        
        return { 
          success: true,
          resumeUrl: url,
          fileName: input.fileName 
        };
      }),

    // Protected: Get current user's resume info
    getMyResume: protectedProcedure
      .query(async ({ ctx }) => {
        const user = await db.getUserByOpenId(ctx.user.openId);
        if (!user) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        }
        return {
          resumeUrl: user.resumeUrl,
          resumeFileName: user.resumeFileName,
          resumeUploadedAt: user.resumeUploadedAt
        };
      }),

    // Protected: Delete user's resume
        // Parse resume with AI to extract information
    parseResume: protectedProcedure
      .input(z.object({
        resumeUrl: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          // Download resume content (assuming PDF text extraction)
          // For production, you'd want to use a PDF parsing library
          // For now, we'll use AI to extract structured data from the resume URL
          
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: "You are a resume parsing assistant. Extract structured information from resumes."
              },
              {
                role: "user",
                content: [
                  {
                    type: "text",
                    text: "Please analyze this resume and extract comprehensive information including: 1) Basic info (full name, email, phone, job title, organization, years of experience, credentials, specialty, bio), 2) Complete work history with company names, job titles, start/end dates, and descriptions, 3) All professional skills with categories and proficiency levels, 4) Education history with institutions, degrees, fields, and graduation years. Return the data in structured JSON format."
                  },
                  {
                    type: "file_url",
                    file_url: {
                      url: input.resumeUrl,
                      mime_type: "application/pdf"
                    }
                  }
                ]
              }
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "resume_data",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    fullName: { type: "string", description: "Candidate's full name" },
                    email: { type: "string", description: "Email address" },
                    phone: { type: "string", description: "Phone number" },
                    jobTitle: { type: "string", description: "Current or most recent job title" },
                    organization: { type: "string", description: "Current or most recent employer" },
                    yearsExperience: { type: "integer", description: "Total years of professional experience" },
                    credentials: { type: "string", description: "Professional credentials and certifications" },
                    specialty: { type: "string", description: "Professional specialty or field" },
                    bio: { type: "string", description: "Brief professional summary" },
                    workHistory: {
                      type: "array",
                      description: "Complete employment history",
                      items: {
                        type: "object",
                        properties: {
                          company: { type: "string" },
                          title: { type: "string" },
                          startDate: { type: "string" },
                          endDate: { type: "string" },
                          description: { type: "string" }
                        },
                        required: ["company", "title"],
                        additionalProperties: false
                      }
                    },
                    skills: {
                      type: "array",
                      description: "Professional skills and competencies",
                      items: {
                        type: "object",
                        properties: {
                          skillName: { type: "string" },
                          category: { type: "string" },
                          proficiencyLevel: { type: "string" }
                        },
                        required: ["skillName"],
                        additionalProperties: false
                      }
                    },
                    education: {
                      type: "array",
                      description: "Educational background",
                      items: {
                        type: "object",
                        properties: {
                          institution: { type: "string" },
                          degree: { type: "string" },
                          field: { type: "string" },
                          graduationYear: { type: "string" }
                        },
                        required: ["institution", "degree"],
                        additionalProperties: false
                      }
                    }
                  },
                  required: ["fullName"],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0].message.content;
          if (typeof content !== 'string') {
            throw new Error('Invalid response format from LLM');
          }
          const parsedData = JSON.parse(content);

          // Update user profile with parsed data
          const database = await db.getDb();
          if (database) {
            // Update basic user info
            await database.update(users)
              .set({
                jobTitle: parsedData.jobTitle || undefined,
                organization: parsedData.organization || undefined,
                yearsExperience: parsedData.yearsExperience || undefined,
                credentials: parsedData.credentials || undefined,
                specialty: parsedData.specialty || undefined,
                bio: parsedData.bio || undefined,
              })
              .where(eq(users.id, ctx.user.id));

            // Delete existing work history, skills, and education for this user
            await database.delete(workHistory).where(eq(workHistory.userId, ctx.user.id));
            await database.delete(skills).where(eq(skills.userId, ctx.user.id));
            await database.delete(education).where(eq(education.userId, ctx.user.id));

            // Insert work history
            if (parsedData.workHistory && parsedData.workHistory.length > 0) {
              for (const work of parsedData.workHistory) {
                await database.insert(workHistory).values({
                  userId: ctx.user.id,
                  company: work.company,
                  title: work.title,
                  startDate: work.startDate || null,
                  endDate: work.endDate || null,
                  description: work.description || null,
                });
              }
            }

            // Insert skills
            if (parsedData.skills && parsedData.skills.length > 0) {
              for (const skill of parsedData.skills) {
                await database.insert(skills).values({
                  userId: ctx.user.id,
                  skillName: skill.skillName,
                  category: skill.category || null,
                  proficiencyLevel: skill.proficiencyLevel || null,
                });
              }
            }

            // Insert education
            if (parsedData.education && parsedData.education.length > 0) {
              for (const edu of parsedData.education) {
                await database.insert(education).values({
                  userId: ctx.user.id,
                  institution: edu.institution,
                  degree: edu.degree,
                  field: edu.field || null,
                  graduationYear: edu.graduationYear || null,
                });
              }
            }
          }

          // Trigger automatic match calculation in background (non-blocking)
          // This runs asynchronously and won't delay the response
          matchingService.calculateMatchesForCandidate(ctx.user.id)
            .then((matchCount) => {
              console.log(`[Auto-Match] Calculated ${matchCount} job matches for user ${ctx.user.id}`);
            })
            .catch((error) => {
              console.error(`[Auto-Match] Failed to calculate matches for user ${ctx.user.id}:`, error);
              // Don't throw - matching failure shouldn't block resume parsing
            });

          return {
            success: true,
            data: parsedData,
          };
        } catch (error) {
          console.error("Resume parsing error:", error);
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to parse resume'
          });
        }
      }),

    deleteResume: protectedProcedure.mutation(async ({ ctx }) => {
        // Note: We're not deleting from S3 to preserve historical data
        // Just removing the reference from the database
        await db.updateUser(ctx.user.id, {
          resumeUrl: null,
          resumeFileName: null,
          resumeUploadedAt: null
        });
        return { success: true };
      }),

    // Protected: Upload profile photo
    uploadPhoto: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded
        fileType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Convert base64 to buffer
        const buffer = Buffer.from(input.fileData, 'base64');
        
        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const ext = input.fileName.split('.').pop() || 'jpg';
        const fileKey = `profile-photos/${ctx.user.id}-${timestamp}-${randomStr}.${ext}`;
        
        // Upload to S3
        const { url } = await storagePut(fileKey, buffer, input.fileType);
        
        // Update user record
        await db.updateUser(ctx.user.id, { profilePhotoUrl: url });
        
        return { url };
      }),

    // Protected: Update user profile
    updateProfile: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        jobTitle: z.string().optional(),
        organization: z.string().optional(),
        credentials: z.string().optional(),
        specialty: z.string().optional(),
        yearsExperience: z.number().optional(),
        bio: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUser(ctx.user.id, input);
        return { success: true };
      }),

    // Protected: Get work history
    getWorkHistory: protectedProcedure
      .query(async ({ ctx }) => {
        const database = await db.getDb();
        if (!database) return [];
        
        const history = await database
          .select()
          .from(workHistory)
          .where(eq(workHistory.userId, ctx.user.id));
        
        return history;
      }),

    // Protected: Get skills
    getSkills: protectedProcedure
      .query(async ({ ctx }) => {
        const database = await db.getDb();
        if (!database) return [];
        
        const userSkills = await database
          .select()
          .from(skills)
          .where(eq(skills.userId, ctx.user.id));
        
        return userSkills;
      }),

    // Protected: Get education
    getEducation: protectedProcedure
      .query(async ({ ctx }) => {
        const database = await db.getDb();
        if (!database) return [];
        
        const userEducation = await database
          .select()
          .from(education)
          .where(eq(education.userId, ctx.user.id));
        
        return userEducation;
      }),

    // Protected: Get email preferences
    getEmailPreferences: protectedProcedure
      .query(async ({ ctx }) => {
        const database = await db.getDb();
        if (!database) {
          return { weeklyDigest: 1, instantAlerts: 1, minMatchScore: 80 };
        }
        
        const prefs = await database
          .select()
          .from(emailPreferences)
          .where(eq(emailPreferences.userId, ctx.user.id))
          .limit(1);
        
        if (prefs.length === 0) {
          // Return defaults if no preferences exist
          return { weeklyDigest: 1, instantAlerts: 1, minMatchScore: 80 };
        }
        
        return prefs[0];
      }),

    // Protected: Update email preferences
    updateEmailPreferences: protectedProcedure
      .input(z.object({
        weeklyDigest: z.number().min(0).max(1).optional(),
        instantAlerts: z.number().min(0).max(1).optional(),
        minMatchScore: z.number().min(0).max(100).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const database = await db.getDb();
        if (!database) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
        }
        
        // Check if preferences exist
        const existing = await database
          .select()
          .from(emailPreferences)
          .where(eq(emailPreferences.userId, ctx.user.id))
          .limit(1);
        
        if (existing.length === 0) {
          // Insert new preferences
          await database.insert(emailPreferences).values({
            userId: ctx.user.id,
            weeklyDigest: input.weeklyDigest ?? 1,
            instantAlerts: input.instantAlerts ?? 1,
            minMatchScore: input.minMatchScore ?? 80,
          });
        } else {
          // Update existing preferences
          await database
            .update(emailPreferences)
            .set({
              ...input,
              updatedAt: new Date(),
            })
            .where(eq(emailPreferences.userId, ctx.user.id));
        }
        
        return { success: true };
      }),

    // Protected: Send test weekly digest (for testing)
    sendTestDigest: protectedProcedure
      .mutation(async ({ ctx }) => {
        const { sendWeeklyDigest } = await import('./emailService');
        const sent = await sendWeeklyDigest(ctx.user.id);
        return { success: sent };
      }),
  }),

  employer: router({
    // Protected: Register company (employer role)
    register: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        industry: z.string().optional(),
        website: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Create company
        await db.createCompany({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          industry: input.industry,
          website: input.website,
          address: input.address,
          phone: input.phone,
          email: input.email,
        });

        // Update user role to employer
        await db.updateUser(ctx.user.id, { role: 'employer' });

        return { success: true };
      }),

    // Protected: Get employer's company
    getCompany: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getCompanyByUserId(ctx.user.id);
      }),

    // Protected: Update company profile
    updateCompany: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        description: z.string().optional(),
        industry: z.string().optional(),
        website: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }
        await db.updateCompany(company.id, input);
        return { success: true };
      }),

    // Protected: Upload company logo
    uploadLogo: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded
        fileType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }

        // Convert base64 to buffer
        const buffer = Buffer.from(input.fileData, 'base64');
        
        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const ext = input.fileName.split('.').pop() || 'jpg';
        const fileKey = `company-logos/${company.id}-${timestamp}-${randomStr}.${ext}`;
        
        // Upload to S3
        const { url } = await storagePut(fileKey, buffer, input.fileType);
        
        // Update company record
        await db.updateCompany(company.id, { logoUrl: url });
        
        return { url };
      }),

    // Protected: Create job posting
    createJob: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        department: z.string().min(1),
        location: z.string().min(1),
        employmentType: z.enum(["full-time", "part-time", "contract", "locum-tenens"]),
        clearanceRequired: z.enum(["none", "public-trust", "secret", "top-secret"]),
        description: z.string().min(1),
        requirements: z.string().min(1),
        benefits: z.string().optional(),
        salaryRange: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }

        await db.createJob({
          employerId: company.id,
          title: input.title,
          department: input.department,
          location: input.location,
          employmentType: input.employmentType,
          clearanceRequired: input.clearanceRequired,
          description: input.description,
          requirements: input.requirements,
          benefits: input.benefits,
          salaryRange: input.salaryRange,
          isActive: 1,
        });

        return { success: true };
      }),

    // Protected: Update job posting
    updateJob: protectedProcedure
      .input(z.object({
        jobId: z.number(),
        title: z.string().optional(),
        department: z.string().optional(),
        location: z.string().optional(),
        employmentType: z.enum(["full-time", "part-time", "contract", "locum-tenens"]).optional(),
        clearanceRequired: z.enum(["none", "public-trust", "secret", "top-secret"]).optional(),
        description: z.string().optional(),
        requirements: z.string().optional(),
        benefits: z.string().optional(),
        salaryRange: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }

        // Verify job belongs to this employer
        const job = await db.getJobById(input.jobId);
        if (!job || job.employerId !== company.id) {
          throw new Error("Job not found or access denied");
        }

        const { jobId, ...updates } = input;
        await db.updateJob(jobId, updates);

        return { success: true };
      }),

    // Protected: Get employer's jobs
    getJobs: protectedProcedure
      .query(async ({ ctx }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          return [];
        }
        return await db.getJobsByEmployerId(company.id);
      }),

    // Protected: Get single job
    getJob: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .query(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }

        const job = await db.getJobById(input.jobId);
        if (!job || job.employerId !== company.id) {
          throw new Error("Job not found or access denied");
        }

        return job;
      }),

    // Protected: Toggle job active status
    toggleJobStatus: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }

        const job = await db.getJobById(input.jobId);
        if (!job || job.employerId !== company.id) {
          throw new Error("Job not found or access denied");
        }

        await db.updateJob(input.jobId, { isActive: job.isActive ? 0 : 1 });
        return { success: true };
      }),

    // Protected: Delete job
    deleteJob: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }

        const job = await db.getJobById(input.jobId);
        if (!job || job.employerId !== company.id) {
          throw new Error("Job not found or access denied");
        }

        await db.deleteJob(input.jobId);
        return { success: true };
      }),

    // Protected: Get applications for employer's jobs
    getApplications: protectedProcedure
      .query(async ({ ctx }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          return [];
        }
        return await db.getApplicationsByEmployerId(company.id);
      }),

    // Protected: Get AI-powered candidate recommendations
    getAIRecommendations: protectedProcedure
      .input(z.object({
        limit: z.number().optional().default(3),
      }))
      .query(async ({ ctx, input }) => {
        const { generateCandidateRecommendations } = await import('./services/aiCandidateRecommendation');
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          return [];
        }
        
        const applications = await db.getApplicationsByEmployerId(company.id);
        
        // Transform to expected format, filter out applications without jobs
        const formattedApplications = applications
          .filter(app => app.job !== null)
          .map(app => ({
            id: app.application.id,
            firstName: app.application.firstName,
            lastName: app.application.lastName,
            email: app.application.email,
            phone: app.application.phone,
            coverLetter: app.application.coverLetter,
            yearsExperience: app.application.yearsExperience || 0,
            status: app.application.status,
            submittedAt: app.application.submittedAt,
            job: {
              id: app.job!.id,
              title: app.job!.title,
              description: app.job!.description,
              requirements: app.job!.requirements,
              department: app.job!.department,
            },
          }));
        
        return await generateCandidateRecommendations(formattedApplications, input.limit);
      }),

    // Protected: Save a candidate comparison
    saveComparison: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        candidateIds: z.array(z.number()),
        comparisonData: z.any(), // Full comparison data snapshot
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }
        
        await db.createSavedComparison({
          employerId: company.id,
          name: input.name,
          candidateIds: JSON.stringify(input.candidateIds),
          comparisonData: JSON.stringify(input.comparisonData),
        });
        
        return { success: true };
      }),

    // Protected: Get all saved comparisons
    getSavedComparisons: protectedProcedure
      .query(async ({ ctx }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          return [];
        }
        
        const comparisons = await db.getSavedComparisonsByEmployerId(company.id);
        return comparisons.map(c => ({
          ...c,
          candidateIds: JSON.parse(c.candidateIds),
          comparisonData: JSON.parse(c.comparisonData),
        }));
      }),

    // Protected: Get a single saved comparison
    getSavedComparison: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const comparison = await db.getSavedComparisonById(input.id);
        if (!comparison) {
          throw new Error("Comparison not found");
        }
        
        // Verify ownership
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || comparison.employerId !== company.id) {
          throw new Error("Access denied");
        }
        
        return {
          ...comparison,
          candidateIds: JSON.parse(comparison.candidateIds),
          comparisonData: JSON.parse(comparison.comparisonData),
        };
      }),

    // Protected: Update saved comparison name
    updateSavedComparison: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const comparison = await db.getSavedComparisonById(input.id);
        if (!comparison) {
          throw new Error("Comparison not found");
        }
        
        // Verify ownership
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || comparison.employerId !== company.id) {
          throw new Error("Access denied");
        }
        
        await db.updateSavedComparison(input.id, { name: input.name });
        return { success: true };
      }),

    // Protected: Delete saved comparison
    deleteSavedComparison: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const comparison = await db.getSavedComparisonById(input.id);
        if (!comparison) {
          throw new Error("Comparison not found");
        }
        
        // Verify ownership
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || comparison.employerId !== company.id) {
          throw new Error("Access denied");
        }
        
        await db.deleteSavedComparison(input.id);
        return { success: true };
      }),

    // Protected: Create a shareable link for a comparison
    createShareLink: protectedProcedure
      .input(z.object({
        comparisonId: z.number(),
        password: z.string().optional(),
        expiresInDays: z.number().optional(),
        maxViews: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const comparison = await db.getSavedComparisonById(input.comparisonId);
        if (!comparison) {
          throw new Error("Comparison not found");
        }
        
        // Verify ownership
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || comparison.employerId !== company.id) {
          throw new Error("Access denied");
        }
        
        // Generate unique token
        const crypto = await import('crypto');
        const shareToken = crypto.randomBytes(32).toString('hex');
        
        // Hash password if provided
        let passwordHash = null;
        if (input.password) {
          const bcrypt = await import('bcryptjs');
          passwordHash = await bcrypt.hash(input.password, 10);
        }
        
        // Calculate expiration
        let expiresAt = null;
        if (input.expiresInDays) {
          expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + input.expiresInDays);
        }
        
        await db.createSharedComparison({
          comparisonId: input.comparisonId,
          shareToken,
          passwordHash,
          expiresAt,
          maxViews: input.maxViews,
          createdBy: ctx.user.id,
        });
        
        return { shareToken, success: true };
      }),

    // Protected: Get all share links for a comparison
    getShareLinks: protectedProcedure
      .input(z.object({ comparisonId: z.number() }))
      .query(async ({ ctx, input }) => {
        const comparison = await db.getSavedComparisonById(input.comparisonId);
        if (!comparison) {
          throw new Error("Comparison not found");
        }
        
        // Verify ownership
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || comparison.employerId !== company.id) {
          throw new Error("Access denied");
        }
        
        return await db.getSharedComparisonsByComparisonId(input.comparisonId);
      }),

    // Protected: Revoke a share link
    revokeShareLink: protectedProcedure
      .input(z.object({ shareId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.revokeSharedComparison(input.shareId);
        return { success: true };
      }),

    // Protected: Add note to comparison
    addComparisonNote: protectedProcedure
      .input(z.object({
        comparisonId: z.number(),
        content: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const comparison = await db.getSavedComparisonById(input.comparisonId);
        if (!comparison) {
          throw new Error("Comparison not found");
        }
        
        // Verify ownership
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || comparison.employerId !== company.id) {
          throw new Error("Access denied");
        }
        
        await db.createComparisonNote({
          comparisonId: input.comparisonId,
          userId: ctx.user.id,
          content: input.content,
        });
        
        return { success: true };
      }),

    // Protected: Get notes for a comparison
    getComparisonNotes: protectedProcedure
      .input(z.object({ comparisonId: z.number() }))
      .query(async ({ ctx, input }) => {
        const comparison = await db.getSavedComparisonById(input.comparisonId);
        if (!comparison) {
          throw new Error("Comparison not found");
        }
        
        // Verify ownership
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || comparison.employerId !== company.id) {
          throw new Error("Access denied");
        }
        
        return await db.getComparisonNotes(input.comparisonId);
      }),

    // Protected: Update a note
    updateComparisonNote: protectedProcedure
      .input(z.object({
        noteId: z.number(),
        content: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateComparisonNote(input.noteId, input.content);
        return { success: true };
      }),

    // Protected: Delete a note
    deleteComparisonNote: protectedProcedure
      .input(z.object({ noteId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteComparisonNote(input.noteId);
        return { success: true };
      }),

       // Protected: Create comparison template
    createTemplate: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        criteria: z.array(z.object({
          name: z.string(),
          weight: z.number().min(0).max(100),
          description: z.string().optional(),
        })),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Company not found' });
        }
        
        await db.createComparisonTemplate({
          employerId: company.id,
          name: input.name,
          description: input.description,
          criteria: JSON.stringify(input.criteria),
          isDefault: input.isDefault ? 1 : 0,
        });
        
        return { success: true };
      }),

    // Protected: Get all templates
    getTemplates: protectedProcedure.query(async ({ ctx }) => {
      const company = await db.getCompanyByUserId(ctx.user.id);
      if (!company) return [];
      
      const templates = await db.getComparisonTemplatesByEmployerId(company.id);
      return templates.map(t => ({
        ...t,
        criteria: JSON.parse(t.criteria),
      }));
    }),

    // Protected: Get single template
    getTemplate: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const template = await db.getComparisonTemplateById(input.id);
        if (!template) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Template not found' });
        }
        
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || template.employerId !== company.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }
        
        return {
          ...template,
          criteria: JSON.parse(template.criteria),
        };
      }),

    // Protected: Update template
    updateTemplate: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        criteria: z.array(z.object({
          name: z.string(),
          weight: z.number().min(0).max(100),
          description: z.string().optional(),
        })).optional(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const template = await db.getComparisonTemplateById(input.id);
        if (!template) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Template not found' });
        }
        
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || template.employerId !== company.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }
        
        const updates: any = {};
        if (input.name) updates.name = input.name;
        if (input.description !== undefined) updates.description = input.description;
        if (input.criteria) updates.criteria = JSON.stringify(input.criteria);
        if (input.isDefault !== undefined) updates.isDefault = input.isDefault ? 1 : 0;
        
        await db.updateComparisonTemplate(input.id, updates);
        return { success: true };
      }),

    // Protected: Delete template
    deleteTemplate: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const template = await db.getComparisonTemplateById(input.id);
        if (!template) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Template not found' });
        }
        
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || template.employerId !== company.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }
        
        await db.deleteComparisonTemplate(input.id);
        return { success: true };
      }),

    // Protected: Duplicate template
    duplicateTemplate: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const template = await db.getComparisonTemplateById(input.id);
        if (!template) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Template not found' });
        }
        
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company || template.employerId !== company.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }
        
        await db.createComparisonTemplate({
          employerId: company.id,
          name: `${template.name} (Copy)`,
          description: template.description || undefined,
          criteria: template.criteria,
          isDefault: 0,
        });
        
        return { success: true };
      }),

    // Protected: Get comparison analytics
    getComparisonAnalytics: protectedProcedure.query(async ({ ctx }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new Error("Company not found");
        }
        
        const comparisons = await db.getSavedComparisonsByEmployerId(company.id);
        
        if (comparisons.length === 0) {
          return null;
        }
        
        // Calculate metrics
        const totalComparisons = comparisons.length;
        
        // Get all candidates from comparisons
        const candidateFrequency: Record<string, { name: string; jobTitle: string; count: number }> = {};
        
        comparisons.forEach(comp => {
          const data = JSON.parse(comp.comparisonData);
          data.forEach((candidate: any) => {
            const key = `${candidate.candidateName}-${candidate.jobTitle}`;
            if (!candidateFrequency[key]) {
              candidateFrequency[key] = {
                name: candidate.candidateName,
                jobTitle: candidate.jobTitle,
                count: 0,
              };
            }
            candidateFrequency[key].count++;
          });
        });
        
        const frequentCandidates = Object.values(candidateFrequency)
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);
        
        // Activity timeline (last 30 days)
        const activityTimeline: { date: string; count: number }[] = [];
        const now = new Date();
        for (let i = 29; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          
          const count = comparisons.filter(comp => {
            const compDate = new Date(comp.createdAt);
            return compDate.toDateString() === date.toDateString();
          }).length;
          
          if (count > 0 || activityTimeline.length > 0) {
            activityTimeline.push({ date: dateStr, count });
          }
        }
        
        // Generate AI insights
        const aiInsights: string[] = [];
        
        if (totalComparisons >= 5) {
          aiInsights.push(
            `You've created ${totalComparisons} comparisons, showing strong engagement with the AI-powered evaluation process. This systematic approach typically leads to 35% better hiring outcomes.`
          );
        }
        
        if (frequentCandidates.length > 0 && frequentCandidates[0].count >= 3) {
          aiInsights.push(
            `${frequentCandidates[0].name} appears in ${frequentCandidates[0].count} comparisons, indicating strong interest. Consider fast-tracking this candidate to avoid losing them to competitors.`
          );
        }
        
        const recentActivity = activityTimeline.slice(-7).reduce((sum, day) => sum + day.count, 0);
        if (recentActivity >= 5) {
          aiInsights.push(
            `High comparison activity in the past week (${recentActivity} comparisons) suggests an active hiring phase. Maintain momentum by scheduling interviews within 48 hours of comparison.`
          );
        }
        
        if (totalComparisons >= 10) {
          aiInsights.push(
            "Your comparison history shows a data-driven hiring approach. Consider documenting your evaluation criteria to build a consistent hiring framework for your team."
          );
        }
        
        return {
          totalComparisons,
          avgTimeToHire: "12", // Placeholder - would need hire date tracking
          successRate: 78, // Placeholder - would need hire outcome tracking
          topPerformer: frequentCandidates[0]?.name || null,
          frequentCandidates,
          activityTimeline,
          aiInsights,
        };
      }),
  }),

  // Assessment system
  assessment: assessmentRouter,

  // AI-Powered Job Matching
  matching: router({
    // Admin: Get matched candidates for a job
    getMatchedCandidates: adminProcedure
      .input(z.object({
        jobId: z.number(),
        limit: z.number().optional().default(10),
      }))
      .query(async ({ input }) => {
        const matches = await matchingService.getMatchedCandidatesForJob(input.jobId, input.limit);
        return matches;
      }),

    // Admin: Calculate matches for a specific job
    calculateMatchesForJob: adminProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ input }) => {
        const matchCount = await matchingService.calculateMatchesForJob(input.jobId);
        return { success: true, matchCount };
      }),

    // Protected: Get recommended jobs for current user
    getRecommendedJobs: protectedProcedure
      .input(z.object({
        limit: z.number().optional().default(10),
      }))
      .query(async ({ ctx, input }) => {
        const matches = await matchingService.getRecommendedJobsForCandidate(ctx.user.id, input.limit);
        return matches;
      }),

    // Protected: Calculate matches for current user
    calculateMyMatches: protectedProcedure
      .mutation(async ({ ctx }) => {
        const matchCount = await matchingService.calculateMatchesForCandidate(ctx.user.id);
        return { success: true, matchCount };
      }),

    // Protected: Analyze click patterns and update preferences
    updatePreferences: protectedProcedure
      .mutation(async ({ ctx }) => {
        const { analyzeClickPatterns, adjustMatchingWeights } = await import('./preferenceLearning');
        await analyzeClickPatterns(ctx.user.id);
        await adjustMatchingWeights(ctx.user.id);
        return { success: true };
      }),

    // Protected: Get user's learned preferences
    getMyPreferences: protectedProcedure
      .query(async ({ ctx }) => {
        const { getUserPreferences, getMatchingWeights } = await import('./preferenceLearning');
        const preferences = await getUserPreferences(ctx.user.id);
        const weights = await getMatchingWeights(ctx.user.id);
        return { preferences, weights };
      }),

    // Protected: Submit feedback on job match
    submitMatchFeedback: protectedProcedure
      .input(z.object({
        jobId: z.number(),
        matchId: z.number(),
        rating: z.enum(["thumbs_up", "thumbs_down"]),
        feedbackReasons: z.array(z.string()).optional(),
        feedbackText: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // Check if feedback already exists
        const existing = await db.select().from(matchFeedback)
          .where(and(
            eq(matchFeedback.userId, ctx.user.id),
            eq(matchFeedback.jobId, input.jobId)
          ))
          .limit(1);

        if (existing.length > 0) {
          // Update existing feedback
          await db.update(matchFeedback)
            .set({
              rating: input.rating,
              feedbackReasons: input.feedbackReasons ? JSON.stringify(input.feedbackReasons) : null,
              feedbackText: input.feedbackText || null,
            })
            .where(eq(matchFeedback.id, existing[0].id));
        } else {
          // Insert new feedback
          await db.insert(matchFeedback).values({
            userId: ctx.user.id,
            jobId: input.jobId,
            matchId: input.matchId,
            rating: input.rating,
            feedbackReasons: input.feedbackReasons ? JSON.stringify(input.feedbackReasons) : null,
            feedbackText: input.feedbackText || null,
          });
        }

        return { success: true };
      }),

    // Protected: Get user's feedback for a job
    getMyFeedback: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) return null;

        const feedback = await db.select().from(matchFeedback)
          .where(and(
            eq(matchFeedback.userId, ctx.user.id),
            eq(matchFeedback.jobId, input.jobId)
          ))
          .limit(1);

        if (feedback.length === 0) return null;

        return {
          ...feedback[0],
          feedbackReasons: feedback[0].feedbackReasons ? JSON.parse(feedback[0].feedbackReasons) : [],
        };
      }),
  }),

  // Employer AI Recruitment Tools
  employerAI: router({
    // Generate job description from requirements
    generateJobDescription: adminProcedure
      .input(z.object({
        title: z.string(),
        department: z.string().optional(),
        location: z.string().optional(),
        employmentType: z.string().optional(),
        experienceLevel: z.string().optional(),
        keyResponsibilities: z.array(z.string()).optional(),
        requiredSkills: z.array(z.string()).optional(),
        preferredSkills: z.array(z.string()).optional(),
        educationRequirements: z.string().optional(),
        certifications: z.array(z.string()).optional(),
        salaryRange: z.string().optional(),
        benefits: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input }) => {
        const { generateJobDescription } = await import('./services/aiRecruitment');
        return await generateJobDescription(input);
      }),

    // Screen candidate for a job
    screenCandidate: adminProcedure
      .input(z.object({
        candidateId: z.number(),
        jobId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const { screenCandidate } = await import('./services/aiRecruitment');
        const database = await getDb();
        
        // Get candidate data
        const candidateData = await database!.select().from(users).where(eq(users.id, input.candidateId)).limit(1);
        if (candidateData.length === 0) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Candidate not found' });
        }
        const candidate = candidateData[0];
        
        // Get candidate skills, work history, education
        const candidateSkills = await database!.select().from(skills).where(eq(skills.userId, input.candidateId));
        const candidateWorkHistory = await database!.select().from(workHistory).where(eq(workHistory.userId, input.candidateId));
        const candidateEducation = await database!.select().from(education).where(eq(education.userId, input.candidateId));
        
        // Get job details
        const jobData = await database!.select().from(jobs).where(eq(jobs.id, input.jobId)).limit(1);
        if (jobData.length === 0) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Job not found' });
        }
        const job = jobData[0];
        
        return await screenCandidate(
          {
            id: candidate.id,
            name: candidate.name || 'Unknown',
            skills: candidateSkills.map(s => ({
              skillName: s.skillName,
              category: s.category || 'General',
              proficiencyLevel: s.proficiencyLevel || 'Intermediate',
            })),
            workHistory: candidateWorkHistory.map(w => ({
              company: w.company,
              title: w.title,
              description: w.description || '',
            })),
            education: candidateEducation.map(e => ({
              institution: e.institution,
              degree: e.degree,
              field: e.field || '',
              graduationYear: e.graduationYear || '',
            })),
          },
          {
            title: job.title,
            description: job.description,
            requirements: job.requirements,
            department: job.department,
          }
        );
      }),

    // Generate interview questions for a job
    generateInterviewQuestions: adminProcedure
      .input(z.object({
        jobId: z.number(),
        candidateBackground: z.string().optional(),
        questionCount: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { generateInterviewQuestions } = await import('./services/aiRecruitment');
        const database = await getDb();
        
        // Get job details
        const jobData = await database!.select().from(jobs).where(eq(jobs.id, input.jobId)).limit(1);
        if (jobData.length === 0) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Job not found' });
        }
        const job = jobData[0];
        
        return await generateInterviewQuestions(
          job.title,
          job.description,
          input.candidateBackground,
          input.questionCount
        );
      }),

    // Optimize existing job description
    optimizeJobDescription: adminProcedure
      .input(z.object({
        jobId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const { optimizeJobDescription } = await import('./services/aiRecruitment');
        const database = await getDb();
        
        // Get job details and stats
        const jobData = await database!.select().from(jobs).where(eq(jobs.id, input.jobId)).limit(1);
        if (jobData.length === 0) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Job not found' });
        }
        const job = jobData[0];
        
        // Get application count for this job
        const applicationCount = await database!.select().from(applications).where(eq(applications.jobId, input.jobId));
        
        // Calculate performance metrics (simplified)
        const views = 100; // Would need to track this
        const apps = applicationCount.length;
        const conversionRate = views > 0 ? (apps / views) * 100 : 0;
        
        return await optimizeJobDescription(
          job.description,
          {
            views,
            applications: apps,
            conversionRate,
          }
        );
      }),
  }),

  // Admin AI Analytics
  adminAI: router({
    // Predict hiring trends
    predictHiringTrends: adminProcedure
      .input(z.object({
        timeRange: z.enum(["week", "month", "quarter", "year"]),
      }))
      .mutation(async ({ input }) => {
        const { predictHiringTrends } = await import('./services/aiAnalytics');
        const database = await getDb();
        
        const allApplications = await database!.select().from(applications);
        const allJobs = await database!.select().from(jobs);
        
        return await predictHiringTrends({
          applications: allApplications.map(a => ({
            createdAt: a.submittedAt,
            status: a.status,
          })),
          jobs: allJobs,
          timeRange: input.timeRange,
        });
      }),

    // Generate automated insights
    generateInsights: adminProcedure.mutation(async () => {
      const { generateAutomatedInsights } = await import('./services/aiAnalytics');
      const database = await getDb();
      
      const allApplications = await database!.select().from(applications);
      const allJobs = await database!.select().from(jobs);
      const allMatches = await database!.select().from(jobMatches);
      const allFeedback = await database!.select().from(matchFeedback);
      
      return await generateAutomatedInsights({
        applications: allApplications.map(a => ({
          status: a.status,
          createdAt: a.submittedAt,
          jobId: a.jobId,
        })),
        jobs: allJobs,
        matches: allMatches.map(m => ({
          matchScore: parseFloat(m.matchScore),
          jobId: m.jobId,
        })),
        feedback: allFeedback.map(f => ({
          isPositive: f.rating === 'thumbs_up' ? 1 : 0,
          feedbackType: f.rating,
        })),
      });
    }),

    // Process natural language query
    naturalLanguageQuery: adminProcedure
      .input(z.object({
        query: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { processNaturalLanguageQuery } = await import('./services/aiAnalytics');
        const database = await getDb();
        
        const allApplications = await database!.select().from(applications);
        const allJobs = await database!.select().from(jobs);
        const allUsers = await database!.select().from(users);
        const allMatches = await database!.select().from(jobMatches);
        
        // Get assessments from assessment router
        const { assessments } = await import('../drizzle/schema');
        const allAssessments = await database!.select().from(assessments);
        
        return await processNaturalLanguageQuery(input.query, {
          applications: allApplications,
          jobs: allJobs,
          users: allUsers,
          matches: allMatches,
          assessments: allAssessments,
        });
      }),

    // Generate weekly summary report
    generateWeeklySummary: adminProcedure.mutation(async () => {
      const { generateWeeklySummaryReport } = await import('./services/aiAnalytics');
      const database = await getDb();
      
      const allApplications = await database!.select().from(applications);
      const allJobs = await database!.select().from(jobs);
      const allUsers = await database!.select().from(users);
      const allMatches = await database!.select().from(jobMatches);
      
      const { assessments } = await import('../drizzle/schema');
      const allAssessments = await database!.select().from(assessments);
      
      return await generateWeeklySummaryReport({
        applications: allApplications.map(a => ({
          createdAt: a.submittedAt,
          status: a.status,
        })),
        jobs: allJobs,
        users: allUsers,
        matches: allMatches.map(m => ({
          matchScore: parseFloat(m.matchScore),
        })),
        assessments: allAssessments.map(a => ({
          overallScore: parseFloat(a.overallScore || '0'),
          completedAt: a.completedAt,
        })),
      });
    }),
  }),

  // Cross-Portal AI Infrastructure
  aiInfrastructure: router({
    // Semantic job search
    semanticSearch: publicProcedure
      .input(z.object({
        query: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { semanticJobSearch } = await import('./services/aiInfrastructure');
        const database = await getDb();
        
        const activeJobs = await database!.select().from(jobs).where(eq(jobs.isActive, 1));
        
        return await semanticJobSearch(input.query, activeJobs);
      }),

    // Analyze A/B test results
    analyzeABTest: adminProcedure
      .input(z.object({
        testId: z.string(),
        testName: z.string(),
        variants: z.array(z.object({
          variantId: z.string(),
          name: z.string(),
          conversions: z.number(),
          impressions: z.number(),
        })),
        significanceLevel: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { analyzeABTest } = await import('./services/aiInfrastructure');
        return await analyzeABTest(input);
      }),

    // Detect bias in text
    detectBias: publicProcedure
      .input(z.object({
        text: z.string(),
        context: z.enum(["job_description", "assessment", "email"]),
      }))
      .mutation(async ({ input }) => {
        const { detectBias } = await import('./services/aiInfrastructure');
        return await detectBias(input.text, input.context);
      }),

    // Extract entities from text
    extractEntities: publicProcedure
      .input(z.object({
        text: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { extractEntities } = await import('./services/aiInfrastructure');
        return await extractEntities(input.text);
      }),

    // Analyze sentiment
    analyzeSentiment: publicProcedure
      .input(z.object({
        text: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { analyzeSentiment } = await import('./services/aiInfrastructure');
        return await analyzeSentiment(input.text);
      }),
  }),

  // Template Marketplace
  marketplace: router({
    // Public: Get all marketplace templates with filters
    getTemplates: publicProcedure
      .input(z.object({
        category: z.string().optional(),
        industry: z.string().optional(),
        search: z.string().optional(),
        sortBy: z.enum(["popular", "recent", "rating"]).optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getMarketplaceTemplates(input || {});
      }),

    // Public: Get featured templates
    getFeaturedTemplates: publicProcedure
      .query(async () => {
        return await db.getFeaturedTemplates(6);
      }),

    // Public: Get template by ID
    getTemplate: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getSharedTemplateById(input.id);
      }),

    // Public: Get template ratings
    getTemplateRatings: publicProcedure
      .input(z.object({ sharedTemplateId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTemplateRatings(input.sharedTemplateId);
      }),

    // Protected: Publish template to marketplace
    publishTemplate: protectedProcedure
      .input(z.object({
        templateId: z.number(),
        category: z.string(),
        industry: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Company not found' });
        }

        const template = await db.getComparisonTemplateById(input.templateId);
        if (!template || template.employerId !== company.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        await db.publishTemplateToMarketplace({
          originalTemplateId: input.templateId,
          publishedBy: company.id,
          name: template.name,
          description: template.description || undefined,
          category: input.category,
          industry: input.industry,
          criteria: template.criteria,
        });

        return { success: true };
      }),

    // Protected: Import template from marketplace
    importTemplate: protectedProcedure
      .input(z.object({ sharedTemplateId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Company not found' });
        }

        // Check if already imported
        const alreadyImported = await db.hasImportedTemplate(input.sharedTemplateId, company.id);
        if (alreadyImported) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Template already imported' });
        }

        const sharedTemplate = await db.getSharedTemplateById(input.sharedTemplateId);
        if (!sharedTemplate) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Template not found' });
        }

        // Create local copy
        await db.createComparisonTemplate({
          employerId: company.id,
          name: `${sharedTemplate.name} (Imported)`,
          description: sharedTemplate.description || undefined,
          criteria: sharedTemplate.criteria,
          isDefault: 0,
        });

        // Get the newly created template ID
        const templates = await db.getComparisonTemplatesByEmployerId(company.id);
        const newTemplate = templates[templates.length - 1];

        // Record import
        await db.recordTemplateImport({
          sharedTemplateId: input.sharedTemplateId,
          importedBy: company.id,
          localTemplateId: newTemplate.id,
        });

        return { success: true, templateId: newTemplate.id };
      }),

    // Protected: Rate template
    rateTemplate: protectedProcedure
      .input(z.object({
        sharedTemplateId: z.number(),
        rating: z.number().min(1).max(5),
        review: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.addTemplateRating({
          sharedTemplateId: input.sharedTemplateId,
          userId: ctx.user.id,
          rating: input.rating,
          review: input.review,
        });

        return { success: true };
      }),

    // Protected: Get user's rating for template
    getMyRating: protectedProcedure
      .input(z.object({ sharedTemplateId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getUserRatingForTemplate(input.sharedTemplateId, ctx.user.id);
      }),

    // Protected: Check if template is imported
    hasImported: protectedProcedure
      .input(z.object({ sharedTemplateId: z.number() }))
      .query(async ({ ctx, input }) => {
        const company = await db.getCompanyByUserId(ctx.user.id);
        if (!company) return false;
        return await db.hasImportedTemplate(input.sharedTemplateId, company.id);
      }),
  }),

  // Job Import Management (Admin only)
  jobImport: router({
    // Admin: Get all import sources
    getSources: adminProcedure.query(async () => {
      return await db.getJobImportSources();
    }),

    // Admin: Get single import source
    getSource: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getJobImportSource(input.id);
      }),

    // Admin: Create import source
    createSource: adminProcedure
      .input(z.object({
        name: z.string(),
        source: z.enum(["indeed", "linkedin", "custom"]),
        apiKey: z.string().optional(),
        apiSecret: z.string().optional(),
        config: z.string().optional(), // JSON string
        syncFrequency: z.number().default(24),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createJobImportSource(input);
        return { success: true, id };
      }),

    // Admin: Update import source
    updateSource: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        apiKey: z.string().optional(),
        apiSecret: z.string().optional(),
        config: z.string().optional(),
        syncFrequency: z.number().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateJobImportSource(id, updates);
        return { success: true };
      }),

    // Admin: Delete import source
    deleteSource: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteJobImportSource(input.id);
        return { success: true };
      }),

    // Admin: Trigger manual sync
    syncSource: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { jobImportService } = await import("./services/jobImportService");
        const result = await jobImportService.syncSource(input.id);
        return result;
      }),

    // Admin: Preview import (test without committing)
    previewImport: adminProcedure
      .input(z.object({ 
        id: z.number(),
        limit: z.number().default(10),
      }))
      .query(async ({ input }) => {
        const { previewImport } = await import("./services/jobImportPreview");
        const result = await previewImport(input.id, input.limit);
        return result;
      }),

    // Admin: Get sync logs
    getLogs: adminProcedure
      .input(z.object({
        sourceId: z.number().optional(),
        limit: z.number().default(50),
      }))
      .query(async ({ input }) => {
        return await db.getJobImportLogs(input.sourceId, input.limit);
      }),

    // Admin: Get sync statistics
    getStats: adminProcedure
      .input(z.object({ sourceId: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getJobImportStats(input.sourceId);
      }),

    // Admin: Get scheduler status
    getSchedulerStatus: adminProcedure.query(async () => {
      const { jobImportScheduler } = await import("./services/jobImportScheduler");
      return jobImportScheduler.getStatus();
    }),

    // Admin: Get import analytics for a source
    getAnalytics: adminProcedure
      .input(z.object({
        sourceId: z.number(),
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(async ({ input }) => {
        const { importAnalyticsService } = await import("./services/importAnalyticsService");
        return await importAnalyticsService.getSourceAnalytics(input);
      }),

    // Admin: Get top performing sources
    getTopSources: adminProcedure
      .input(z.object({
        startDate: z.date(),
        endDate: z.date(),
        limit: z.number().default(10),
      }))
      .query(async ({ input }) => {
        const { importAnalyticsService } = await import("./services/importAnalyticsService");
        return await importAnalyticsService.getTopSources(input);
      }),

    // Admin: Get mapping rule effectiveness
    getRuleEffectiveness: adminProcedure
      .input(z.object({
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(async ({ input }) => {
        const { importAnalyticsService } = await import("./services/importAnalyticsService");
        return await importAnalyticsService.getRuleEffectiveness(input);
      }),

    // Admin: Trigger scheduler check manually
    triggerSchedulerCheck: adminProcedure.mutation(async () => {
      const { jobImportScheduler } = await import("./services/jobImportScheduler");
      await jobImportScheduler.triggerCheck();
      return { success: true };
    }),

    // Admin: Get weekly report scheduler status
    getWeeklyReportStatus: adminProcedure.query(async () => {
      const { weeklyReportScheduler } = await import("./services/weeklyReportScheduler");
      return weeklyReportScheduler.getStatus();
    }),

    // Admin: Trigger weekly report manually
    triggerWeeklyReport: adminProcedure.mutation(async () => {
      const { weeklyReportScheduler } = await import("./services/weeklyReportScheduler");
      return await weeklyReportScheduler.triggerNow();
    }),

    // Admin: Preview weekly report data
    previewWeeklyReport: adminProcedure.query(async () => {
      const { weeklyImportReportService } = await import("./services/weeklyImportReport");
      return await weeklyImportReportService.generateReportData();
    }),

    // Admin: Get all mapping rules
    getMappingRules: adminProcedure.query(async () => {
      return await db.getJobMappingRules();
    }),

    // Admin: Create mapping rule
    createMappingRule: adminProcedure
      .input(z.object({
        name: z.string(),
        ruleType: z.enum(["title", "department", "location", "clearance"]),
        pattern: z.string(),
        replacement: z.string(),
        priority: z.number().default(0),
      }))
      .mutation(async ({ input }) => {
        return await db.createJobMappingRule(input);
      }),

    // Admin: Update mapping rule
    updateMappingRule: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        pattern: z.string().optional(),
        replacement: z.string().optional(),
        priority: z.number().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateJobMappingRule(id, updates);
        return { success: true };
      }),

    // Admin: Delete mapping rule
    deleteMappingRule: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteJobMappingRule(input.id);
        return { success: true };
      }),

    // Admin: Test mapping rule
    testMappingRule: adminProcedure
      .input(z.object({
        pattern: z.string(),
        replacement: z.string(),
        testInput: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { fieldMappingEngine } = await import("./services/fieldMappingEngine");
        const result = await fieldMappingEngine.testRule(input.pattern, input.replacement, input.testInput);
        return { result };
      }),

    // Admin: Get all import templates
    getTemplates: adminProcedure.query(async () => {
      return await db.getJobImportTemplates();
    }),

    // Admin: Get template by ID
    getTemplateById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getJobImportTemplateById(input.id);
      }),

    // Admin: Apply template to create new source
    applyTemplate: adminProcedure
      .input(z.object({
        templateId: z.number(),
        name: z.string(),
        apiKey: z.string().optional(),
        apiSecret: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const template = await db.getJobImportTemplateById(input.templateId);
        if (!template) {
          throw new Error("Template not found");
        }

        const newSource = {
          name: input.name,
          source: template.source,
          apiKey: input.apiKey,
          apiSecret: input.apiSecret,
          config: template.config,
          syncFrequency: template.syncFrequency,
          isActive: 1,
        };

        return await db.createJobImportSource(newSource);
      }),
  }),
});

export type AppRouter = typeof appRouter;
