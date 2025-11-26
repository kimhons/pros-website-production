import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, adminProcedure, publicProcedure, router } from "../../_core/trpc";
import { getDb } from "../../db";
import { assessments, assessmentResponses, applications, assessmentNotes, assessmentNoteMentions, users, jobs } from "../../../drizzle/schema";
import { eq, and, desc, isNull, isNotNull, sql } from "drizzle-orm";
import { extractMentions } from "../../utils/mentions";
import { notifyOwner } from "../../_core/notification";
import { selectRandomQuestions } from "../../utils/questionSelection";
import { 
  assessmentQuestions, 
  idealProfiles, 
  dimensionWeights,
  redFlagThresholds,
  type AssessmentDimension 
} from "../../../shared/assessmentQuestions";

/**
 * Map dimension names to database column names
 */
const dimensionToColumnMap: Record<AssessmentDimension, string> = {
  "Clinical Precision": "clinicalPrecision",
  "Safety Culture": "safetyCulture",
  "Teamwork": "teamwork",
  "Stress Management": "stressManagement",
  "Ethical Decision-Making": "ethicalDecisionMaking",
  "Continuous Learning": "continuousLearning",
  "Leadership": "leadership",
  "Technical Problem-Solving": "technicalProblemSolving",
  "Cultural Sensitivity": "culturalSensitivity",
  "Organizational Commitment": "organizationalCommitment"
};

/**
 * Calculate dimension scores from responses
 */
function calculateDimensionScores(responses: Array<{ questionNumber: number; selectedOption: string }>) {
  const dimensionScores: Record<AssessmentDimension, number[]> = {
    "Clinical Precision": [],
    "Safety Culture": [],
    "Teamwork": [],
    "Stress Management": [],
    "Ethical Decision-Making": [],
    "Continuous Learning": [],
    "Leadership": [],
    "Technical Problem-Solving": [],
    "Cultural Sensitivity": [],
    "Organizational Commitment": []
  };

  // Group scores by dimension
  responses.forEach(response => {
    const question = assessmentQuestions.find(q => q.number === response.questionNumber);
    if (!question) return;

    const option = question.options.find(opt => opt.letter === response.selectedOption);
    if (!option) return;

    dimensionScores[question.dimension].push(option.score);
  });

  // Calculate average for each dimension
  const averages: Record<string, number> = {};
  Object.entries(dimensionScores).forEach(([dimension, scores]) => {
    if (scores.length > 0) {
      averages[dimension] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    } else {
      averages[dimension] = 0;
    }
  });

  return averages;
}

/**
 * Calculate overall score using weighted average
 */
function calculateOverallScore(dimensionScores: Record<string, number>): number {
  let weightedSum = 0;
  let totalWeight = 0;

  Object.entries(dimensionScores).forEach(([dimension, score]) => {
    const weight = dimensionWeights[dimension as AssessmentDimension] || 0;
    weightedSum += score * weight;
    totalWeight += weight;
  });

  return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

/**
 * Calculate compatibility score for a specific role
 */
function calculateCompatibilityScore(
  dimensionScores: Record<string, number>,
  roleTitle: string
): number {
  // Determine which ideal profile to use
  let idealProfile = idealProfiles["Default"];
  
  if (roleTitle.toLowerCase().includes("physicist")) {
    idealProfile = idealProfiles["Medical Physicist"];
  } else if (roleTitle.toLowerCase().includes("dosimetrist")) {
    idealProfile = idealProfiles["Dosimetrist"];
  } else if (roleTitle.toLowerCase().includes("therapist")) {
    idealProfile = idealProfiles["Radiation Therapist"];
  } else if (roleTitle.toLowerCase().includes("coordinator") || roleTitle.toLowerCase().includes("manager")) {
    idealProfile = idealProfiles["Clinical Coordinator"];
  }

  // Calculate weighted distance from ideal profile
  let totalDistance = 0;
  let totalWeight = 0;

  Object.entries(dimensionScores).forEach(([dimension, score]) => {
    const idealScore = idealProfile[dimension as AssessmentDimension] || 4.0;
    const weight = dimensionWeights[dimension as AssessmentDimension] || 0;
    const distance = Math.abs(score - idealScore);
    
    totalDistance += distance * weight;
    totalWeight += weight;
  });

  const avgDistance = totalWeight > 0 ? totalDistance / totalWeight : 0;
  
  // Convert distance to compatibility percentage (0-100)
  // Distance of 0 = 100%, distance of 4 (max) = 0%
  const compatibility = Math.max(0, 100 - (avgDistance / 4) * 100);
  
  return Math.round(compatibility * 10) / 10; // Round to 1 decimal
}

/**
 * Identify red flags (dimensions below threshold)
 */
function identifyRedFlags(dimensionScores: Record<string, number>): string[] {
  const redFlags: string[] = [];

  Object.entries(dimensionScores).forEach(([dimension, score]) => {
    const threshold = redFlagThresholds[dimension as AssessmentDimension] || 3.0;
    if (score < threshold) {
      redFlags.push(dimension);
    }
  });

  return redFlags;
}

export const assessmentRouter = router({
  /**
   * Start a new assessment for an application
   */
  startAssessment: protectedProcedure
    .input(z.object({
      applicationId: z.number(),
      jobId: z.number()
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if assessment already exists
      const existing = await db
        .select()
        .from(assessments)
        .where(eq(assessments.applicationId, input.applicationId))
        .limit(1);

      if (existing.length > 0) {
        return existing[0];
      }

      // Select 60 random questions (6 per dimension)
      const selectedQuestions = selectRandomQuestions();
      
      // Create new assessment with selected questions
      const result = await db.insert(assessments).values({
        applicationId: input.applicationId,
        userId: ctx.user.id,
        jobId: input.jobId,
        status: "in_progress",
        selectedQuestions: JSON.stringify(selectedQuestions)
      });

      const assessmentId = Number((result as any)[0].insertId);

      const newAssessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, assessmentId))
        .limit(1);

      return newAssessment[0];
    }),

  /**
   * Save a response to a specific question
   */
  saveResponse: protectedProcedure
    .input(z.object({
      assessmentId: z.number(),
      questionNumber: z.number(),
      selectedOption: z.string()
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if response already exists
      const existing = await db
        .select()
        .from(assessmentResponses)
        .where(
          and(
            eq(assessmentResponses.assessmentId, input.assessmentId),
            eq(assessmentResponses.questionNumber, input.questionNumber)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        // Update existing response
        await db
          .update(assessmentResponses)
          .set({
            selectedOption: input.selectedOption
          })
          .where(eq(assessmentResponses.id, existing[0].id));
      } else {
        // Insert new response - need to get question details
        const question = assessmentQuestions.find(q => q.number === input.questionNumber);
        if (!question) {
          throw new Error("Question not found");
        }
        
        const option = question.options.find(opt => opt.letter === input.selectedOption);
        if (!option) {
          throw new Error("Invalid option");
        }

        await db.insert(assessmentResponses).values({
          assessmentId: input.assessmentId,
          questionNumber: input.questionNumber,
          dimension: question.dimension,
          questionText: `${question.scenario} ${question.question}`,
          selectedOption: input.selectedOption,
          optionText: option.text,
          score: String(option.score)
        });
      }

      return { success: true };
    }),

  /**
   * Get assessment with all responses
   */
  getAssessment: protectedProcedure
    .input(z.object({
      assessmentId: z.number()
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (assessment.length === 0) {
        throw new Error("Assessment not found");
      }

      const responses = await db
        .select()
        .from(assessmentResponses)
        .where(eq(assessmentResponses.assessmentId, input.assessmentId))
        .orderBy(assessmentResponses.questionNumber);

      // Parse selected questions from JSON
      const selectedQuestions = assessment[0].selectedQuestions
        ? JSON.parse(assessment[0].selectedQuestions as string)
        : assessmentQuestions; // Fallback to all questions for old assessments

      // Check if expired
      const now = new Date();
      const expiresAt = assessment[0].expiresAt;
      const isExpired = expiresAt && now > expiresAt && !assessment[0].completedAt;

      return {
        assessment: assessment[0],
        responses,
        selectedQuestions,
        isExpired,
        expiresAt,
        daysUntilExpiration: expiresAt
          ? Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          : null
      };
    }),

  /**
   * Get assessment by application ID
   */
  getByApplicationId: protectedProcedure
    .input(z.object({
      applicationId: z.number()
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.applicationId, input.applicationId))
        .limit(1);

      if (assessment.length === 0) {
        return null;
      }

      const responses = await db
        .select()
        .from(assessmentResponses)
        .where(eq(assessmentResponses.assessmentId, assessment[0].id))
        .orderBy(assessmentResponses.questionNumber);

      // Check if expired
      const now = new Date();
      const expiresAt = assessment[0].expiresAt;
      const isExpired = expiresAt && now > expiresAt && !assessment[0].completedAt;

      return {
        assessment: assessment[0],
        responses,
        isExpired,
        expiresAt,
        daysUntilExpiration: expiresAt
          ? Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          : null
      };
    }),

  /**
   * Complete assessment and calculate final scores
   */
  completeAssessment: protectedProcedure
    .input(z.object({
      assessmentId: z.number()
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get assessment and all responses
      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (assessment.length === 0) {
        throw new Error("Assessment not found");
      }

      const responses = await db
        .select()
        .from(assessmentResponses)
        .where(eq(assessmentResponses.assessmentId, input.assessmentId));

      // Verify all questions are answered
      if (responses.length < 50) {
        throw new Error(`Only ${responses.length} of 50 questions answered`);
      }

      // Calculate scores
      const dimensionScores = calculateDimensionScores(responses);
      const overallScore = calculateOverallScore(dimensionScores);
      
      // Get job title for compatibility calculation
      const jobId = assessment[0].jobId;
      const jobResult = await db
        .select()
        .from(await import("../../../drizzle/schema").then(m => m.jobs))
        .where(eq((await import("../../../drizzle/schema").then(m => m.jobs)).id, jobId))
        .limit(1);
      const jobTitle = jobResult.length > 0 ? jobResult[0].title : "Default";
      
      const compatibilityScore = calculateCompatibilityScore(dimensionScores, jobTitle);
      const redFlags = identifyRedFlags(dimensionScores);

      // Calculate time spent
      const startedAt = assessment[0].startedAt;
      const completedAt = new Date();
      const timeSpentMinutes = Math.round((completedAt.getTime() - startedAt.getTime()) / 60000);

      // Build update object with individual dimension columns
      const updateData: any = {
        status: "completed" as const,
        overallScore: String(Math.round(overallScore * 100) / 100),
        compatibilityScore: String(compatibilityScore),
        completedAt,
        timeSpentMinutes,
        updatedAt: new Date()
      };

      // Add individual dimension scores
      Object.entries(dimensionScores).forEach(([dimension, score]) => {
        const columnName = dimensionToColumnMap[dimension as AssessmentDimension];
        if (columnName) {
          updateData[columnName] = String(Math.round(score * 100) / 100);
        }
      });

      // Update assessment with final scores
      await db
        .update(assessments)
        .set(updateData)
        .where(eq(assessments.id, input.assessmentId));

      return {
        dimensionScores,
        overallScore,
        compatibilityScore,
        redFlags
      };
    }),

  /**
   * Get candidate's own completed assessment
   */
  getMyAssessment: protectedProcedure
    .input(z.object({ assessmentId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database unavailable' });

      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (!assessment.length) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Assessment not found' });
      }

      // Check if this assessment belongs to the current user
      if (assessment[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only view your own assessments' });
      }

      // Only return completed assessments
      if (assessment[0].status !== 'completed') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Assessment not yet completed' });
      }

      const result = assessment[0];

      // Get responses
      const responses = await db
        .select()
        .from(assessmentResponses)
        .where(eq(assessmentResponses.assessmentId, input.assessmentId));

      // Get job title
      const job = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, result.jobId))
        .limit(1);

      // Calculate red flags
      const redFlags: string[] = [];
      Object.entries(dimensionToColumnMap).forEach(([dimension, column]) => {
        const score = result[column as keyof typeof result];
        if (score && Number(score) < redFlagThresholds[dimension as AssessmentDimension]) {
          redFlags.push(dimension);
        }
      });

      // Get dimension scores
      const dimensionScores: Record<string, number> = {};
      Object.entries(dimensionToColumnMap).forEach(([dimension, column]) => {
        const score = result[column as keyof typeof result];
        dimensionScores[dimension] = score ? Number(score) : 0;
      });

      return {
        ...result,
        responses,
        jobTitle: job.length > 0 ? job[0].title : 'Unknown',
        redFlags,
        dimensionScores
      };
    }),

  /**
   * Get all completed assessments (admin only)
   */
  getAllCompleted: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }

      const completedAssessments = await db
        .select()
        .from(assessments)
        .where(eq(assessments.status, "completed"))
        .orderBy(desc(assessments.completedAt));

      // Add red flag analysis to each assessment
      const assessmentsWithRedFlags = completedAssessments.map(assessment => {
        const redFlags: string[] = [];
        
        // Check each dimension against red flag threshold
        Object.entries(dimensionToColumnMap).forEach(([dimension, column]) => {
          const score = assessment[column as keyof typeof assessment];
          if (score && Number(score) < redFlagThresholds[dimension as AssessmentDimension]) {
            redFlags.push(dimension);
          }
        });

        return {
          ...assessment,
          redFlags
        };
      });

      return assessmentsWithRedFlags;
    }),

  /**
   * Get applications without assessments (admin only)
   */
  getApplicationsWithoutAssessments: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }

      // Get all applications
      const allApplications = await db
        .select()
        .from(applications)
        .orderBy(desc(applications.submittedAt));

      // Get all assessments
      const allAssessments = await db
        .select()
        .from(assessments);

      // Filter applications that don't have assessments
      const applicationsWithoutAssessments = allApplications.filter(app => {
        return !allAssessments.some(assessment => assessment.applicationId === app.id);
      });

      // Get job info for each application
      const result = await Promise.all(
        applicationsWithoutAssessments.map(async (app) => {
          const job = await db
            .select()
            .from(jobs)
            .where(eq(jobs.id, app.jobId))
            .limit(1);

          return {
            ...app,
            userName: `${app.firstName} ${app.lastName}`,
            userEmail: app.email,
            jobTitle: job[0]?.title || 'Unknown Position'
          };
        })
      );

      return result;
    }),

  /**
   * Send assessment invitation (admin only)
   */
  sendInvitation: protectedProcedure
    .input(z.object({
      applicationId: z.number(),
      emailTemplate: z.object({
        subject: z.string(),
        body: z.string()
      })
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }

      // Get application details
      const application = await db
        .select()
        .from(applications)
        .where(eq(applications.id, input.applicationId))
        .limit(1);

      if (application.length === 0) {
        throw new Error("Application not found");
      }

      const candidateName = `${application[0].firstName} ${application[0].lastName}`;
      const candidateEmail = application[0].email;

      if (!candidateEmail) {
        throw new Error("Candidate email not found");
      }

      // Get job title
      const job = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, application[0].jobId))
        .limit(1);
      
      const jobTitle = job[0]?.title || 'the position';

      // Create assessment record with invitation timestamp and expiration
      // Note: userId is set to 0 for now since applications don't have userId
      // When candidate starts assessment, they'll need to log in and userId will be updated
      const invitationDate = new Date();
      const expirationDate = new Date(invitationDate);
      expirationDate.setDate(expirationDate.getDate() + 14); // Expires in 14 days

      const result = await db.insert(assessments).values({
        userId: 0, // Placeholder
        applicationId: input.applicationId,
        jobId: application[0].jobId,
        status: "in_progress",
        invitationSentAt: invitationDate,
        expiresAt: expirationDate
      });

      const assessmentId = Number(result[0].insertId);

      // Generate assessment link
      const assessmentLink = `${process.env.VITE_FRONTEND_FORGE_API_URL || 'http://localhost:3000'}/assessment/${assessmentId}`;

      // Send email via Resend
      const { sendEmail, generateAssessmentInvitationEmail } = await import("../../_core/email");
      
      try {
        const emailHtml = generateAssessmentInvitationEmail({
          candidateName,
          jobTitle,
          assessmentLink,
          customBody: input.emailTemplate.body
        });

        await sendEmail({
          to: candidateEmail,
          subject: input.emailTemplate.subject
            .replace(/\{\{candidateName\}\}/g, candidateName)
            .replace(/\{\{jobTitle\}\}/g, jobTitle),
          html: emailHtml
        });

        // Also notify owner for tracking
        const { notifyOwner } = await import("../../_core/notification");
        await notifyOwner({
          title: "Assessment Invitation Sent",
          content: `Email sent to ${candidateName} (${candidateEmail}) for Application #${input.applicationId}. Assessment ID: ${assessmentId}`
        });

        return {
          success: true,
          assessmentId,
          message: `Invitation email sent to ${candidateEmail}`
        };
      } catch (emailError: any) {
        // If email fails, still return success but with warning
        console.error('[Assessment] Email delivery failed:', emailError);
        
        // Notify owner about the failure
        const { notifyOwner } = await import("../../_core/notification");
        await notifyOwner({
          title: "Assessment Invitation Email Failed",
          content: `Failed to send email to ${candidateName} (${candidateEmail}) for Application #${input.applicationId}. Error: ${emailError.message}`
        });

        return {
          success: false,
          assessmentId,
          message: `Failed to send email: ${emailError.message}`
        };
      }
    }),

  /**
   * Get assessments needing reminders (invited but not started, no reminder sent yet)
   */
  getAssessmentsNeedingReminders: adminProcedure
    .input(z.object({
      daysSinceInvitation: z.number().min(1).default(3) // Default: 3 days
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - input.daysSinceInvitation);

      // Find assessments that:
      // 1. Have invitationSentAt set (invitation was sent)
      // 2. Don't have startedAt or startedAt is null (not started)
      // 3. Don't have reminderSentAt (reminder not sent yet)
      // 4. invitationSentAt is older than cutoff date
      const assessmentsNeedingReminders = await db
        .select({
          id: assessments.id,
          applicationId: assessments.applicationId,
          invitationSentAt: assessments.invitationSentAt,
          createdAt: assessments.createdAt
        })
        .from(assessments)
        .where(
          and(
            isNotNull(assessments.invitationSentAt),
            isNull(assessments.completedAt),
            isNull(assessments.reminderSentAt),
            sql`${assessments.invitationSentAt} < ${cutoffDate}`
          )
        );

      // Get application details for each assessment
      const results = await Promise.all(
        assessmentsNeedingReminders.map(async (assessment) => {
          const application = await db
            .select()
            .from(applications)
            .where(eq(applications.id, assessment.applicationId))
            .limit(1);

          if (application.length === 0) return null;

          const job = await db
            .select()
            .from(jobs)
            .where(eq(jobs.id, application[0].jobId))
            .limit(1);

          const daysSince = assessment.invitationSentAt
            ? Math.floor((Date.now() - assessment.invitationSentAt.getTime()) / (1000 * 60 * 60 * 24))
            : 0;

          return {
            assessmentId: assessment.id,
            applicationId: assessment.applicationId,
            candidateName: `${application[0].firstName} ${application[0].lastName}`,
            candidateEmail: application[0].email,
            jobTitle: job[0]?.title || 'Position',
            invitationSentAt: assessment.invitationSentAt,
            daysSinceInvitation: daysSince
          };
        })
      );

      return results.filter(r => r !== null);
    }),

  /**
   * Send reminder email for an assessment
   */
  sendReminder: adminProcedure
    .input(z.object({
      assessmentId: z.number()
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get assessment details
      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (assessment.length === 0) {
        throw new Error("Assessment not found");
      }

      if (assessment[0].completedAt) {
        throw new Error("Assessment already completed");
      }

      if (assessment[0].reminderSentAt) {
        throw new Error("Reminder already sent");
      }

      // Get application details
      const application = await db
        .select()
        .from(applications)
        .where(eq(applications.id, assessment[0].applicationId))
        .limit(1);

      if (application.length === 0) {
        throw new Error("Application not found");
      }

      const candidateName = `${application[0].firstName} ${application[0].lastName}`;
      const candidateEmail = application[0].email;

      if (!candidateEmail) {
        throw new Error("Candidate email not found");
      }

      // Get job title
      const job = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, application[0].jobId))
        .limit(1);
      
      const jobTitle = job[0]?.title || 'the position';

      // Calculate days since invitation
      const daysSince = assessment[0].invitationSentAt
        ? Math.floor((Date.now() - assessment[0].invitationSentAt.getTime()) / (1000 * 60 * 60 * 24))
        : 3;

      // Generate assessment link
      const assessmentLink = `${process.env.VITE_FRONTEND_FORGE_API_URL || 'http://localhost:3000'}/assessment/${input.assessmentId}`;

      // Send reminder email
      const { sendEmail, generateAssessmentReminderEmail } = await import("../../_core/email");
      
      try {
        const emailHtml = generateAssessmentReminderEmail({
          candidateName,
          jobTitle,
          assessmentLink,
          daysSinceInvitation: daysSince
        });

        await sendEmail({
          to: candidateEmail,
          subject: `Reminder: Complete Your Assessment - ${jobTitle}`,
          html: emailHtml
        });

        // Update reminderSentAt
        await db
          .update(assessments)
          .set({ reminderSentAt: new Date() })
          .where(eq(assessments.id, input.assessmentId));

        // Notify owner
        const { notifyOwner } = await import("../../_core/notification");
        await notifyOwner({
          title: "Assessment Reminder Sent",
          content: `Reminder email sent to ${candidateName} (${candidateEmail}) for Assessment #${input.assessmentId}`
        });

        return {
          success: true,
          message: `Reminder email sent to ${candidateEmail}`
        };
      } catch (emailError: any) {
        console.error('[Assessment] Reminder email failed:', emailError);
        
        const { notifyOwner } = await import("../../_core/notification");
        await notifyOwner({
          title: "Assessment Reminder Email Failed",
          content: `Failed to send reminder to ${candidateName} (${candidateEmail}). Error: ${emailError.message}`
        });

        return {
          success: false,
          message: `Failed to send reminder: ${emailError.message}`
        };
      }
    }),

  /**
   * Extend assessment deadline (admin only)
   */
  extendDeadline: adminProcedure
    .input(z.object({
      assessmentId: z.number(),
      additionalDays: z.number().min(1).max(30).default(7) // Extend by 7 days default, max 30
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get current assessment
      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (assessment.length === 0) {
        throw new Error("Assessment not found");
      }

      if (assessment[0].completedAt) {
        throw new Error("Cannot extend deadline for completed assessment");
      }

      // Calculate new expiration date
      const currentExpiration = assessment[0].expiresAt || new Date();
      const newExpiration = new Date(currentExpiration);
      newExpiration.setDate(newExpiration.getDate() + input.additionalDays);

      // Update expiration date
      await db
        .update(assessments)
        .set({ expiresAt: newExpiration })
        .where(eq(assessments.id, input.assessmentId));

      return {
        success: true,
        newExpiresAt: newExpiration,
        message: `Deadline extended by ${input.additionalDays} days`
      };
    }),

  /**
   * Add note to assessment
   */
  addNote: protectedProcedure
    .input(z.object({
      assessmentId: z.number(),
      note: z.string().min(1)
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Verify user is admin
      if (ctx.user.role !== 'admin') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only admins can add notes' });
      }

      // Insert note
      const result = await db.insert(assessmentNotes).values({
        assessmentId: input.assessmentId,
        adminId: ctx.user.id,
        note: input.note
      });

      const noteId = Number(result[0].insertId);

      // Parse mentions from note text
      const mentionedUsernames = extractMentions(input.note);
      
      if (mentionedUsernames.length > 0) {
        // Find mentioned users by name (case-insensitive)
        const mentionedUsers = await db
          .select({ id: users.id, name: users.name, email: users.email })
          .from(users)
          .where(
            sql`LOWER(${users.name}) IN (${sql.join(mentionedUsernames.map(u => sql`LOWER(${u})`), sql`, `)})`
          );

        // Store mentions
        if (mentionedUsers.length > 0) {
          await db.insert(assessmentNoteMentions).values(
            mentionedUsers.map(user => ({
              noteId,
              mentionedUserId: user.id
            }))
          );

          // Send notifications to mentioned users
          for (const user of mentionedUsers) {
            try {
              await notifyOwner({
                title: `You were mentioned in an assessment note`,
                content: `${ctx.user.name} mentioned you in a note on assessment #${input.assessmentId}:\n\n${input.note.substring(0, 200)}${input.note.length > 200 ? '...' : ''}`
              });
            } catch (error) {
              console.error(`Failed to notify user ${user.id}:`, error);
            }
          }
        }
      }

      return {
        success: true,
        noteId,
        mentionsCount: mentionedUsernames.length
      };
    }),

  /**
   * Get all notes for an assessment
   */
  getNotes: protectedProcedure
    .input(z.object({
      assessmentId: z.number()
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Verify user is admin
      if (ctx.user.role !== 'admin') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only admins can view notes' });
      }

      const notes = await db
        .select({
          id: assessmentNotes.id,
          assessmentId: assessmentNotes.assessmentId,
          adminId: assessmentNotes.adminId,
          adminName: users.name,
          note: assessmentNotes.note,
          createdAt: assessmentNotes.createdAt,
          updatedAt: assessmentNotes.updatedAt
        })
        .from(assessmentNotes)
        .leftJoin(users, eq(assessmentNotes.adminId, users.id))
        .where(eq(assessmentNotes.assessmentId, input.assessmentId))
        .orderBy(desc(assessmentNotes.createdAt));

      return notes;
    }),

  /**
   * Update a note
   */
  updateNote: protectedProcedure
    .input(z.object({
      noteId: z.number(),
      note: z.string().min(1)
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Verify user is admin and owns the note
      const existingNote = await db
        .select()
        .from(assessmentNotes)
        .where(eq(assessmentNotes.id, input.noteId))
        .limit(1);

      if (existingNote.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Note not found' });
      }

      if (existingNote[0].adminId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only edit your own notes' });
      }

      await db
        .update(assessmentNotes)
        .set({ note: input.note })
        .where(eq(assessmentNotes.id, input.noteId));

      return { success: true };
    }),

  /**
   * Delete a note
   */
  deleteNote: protectedProcedure
    .input(z.object({
      noteId: z.number()
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Verify user is admin and owns the note
      const existingNote = await db
        .select()
        .from(assessmentNotes)
        .where(eq(assessmentNotes.id, input.noteId))
        .limit(1);

      if (existingNote.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Note not found' });
      }

      if (existingNote[0].adminId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only delete your own notes' });
      }

      await db
        .delete(assessmentNotes)
        .where(eq(assessmentNotes.id, input.noteId));

      return { success: true };
    }),

  /**
   * Get all admin users for mention autocomplete
   */
  getAllAdmins: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Verify user is admin
      if (ctx.user.role !== 'admin') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Only admins can view admin list' });
      }

      const admins = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email
        })
        .from(users)
        .where(eq(users.role, 'admin'));

      return admins;
    }),

  /**
   * Batch delete assessments
   */
  batchDelete: adminProcedure
    .input(z.object({
      assessmentIds: z.array(z.number()).min(1)
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Delete related records first
      await db.delete(assessmentResponses).where(
        sql`${assessmentResponses.assessmentId} IN (${sql.join(input.assessmentIds.map(id => sql`${id}`), sql`, `)})`
      );
      
      await db.delete(assessmentNotes).where(
        sql`${assessmentNotes.assessmentId} IN (${sql.join(input.assessmentIds.map(id => sql`${id}`), sql`, `)})`
      );

      // Delete assessments
      await db.delete(assessments).where(
        sql`${assessments.id} IN (${sql.join(input.assessmentIds.map(id => sql`${id}`), sql`, `)})`
      );

      return {
        success: true,
        deletedCount: input.assessmentIds.length
      };
    }),

  /**
   * Batch extend deadlines
   */
  batchExtendDeadline: adminProcedure
    .input(z.object({
      assessmentIds: z.array(z.number()).min(1),
      days: z.number().min(1).max(90)
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Extend deadline for each assessment
      for (const assessmentId of input.assessmentIds) {
        const assessment = await db
          .select({ expiresAt: assessments.expiresAt })
          .from(assessments)
          .where(eq(assessments.id, assessmentId))
          .limit(1);

        if (assessment.length > 0 && assessment[0].expiresAt) {
          const currentExpiry = new Date(assessment[0].expiresAt);
          const newExpiry = new Date(currentExpiry.getTime() + input.days * 24 * 60 * 60 * 1000);

          await db
            .update(assessments)
            .set({ expiresAt: newExpiry })
            .where(eq(assessments.id, assessmentId));
        }
      }

      return {
        success: true,
        updatedCount: input.assessmentIds.length
      };
    }),

  /**
   * Batch send reminders
   */
  batchSendReminders: adminProcedure
    .input(z.object({
      assessmentIds: z.array(z.number()).min(1)
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      let sentCount = 0;
      let errorCount = 0;

      for (const assessmentId of input.assessmentIds) {
        try {
          // Get assessment with application info
          const assessment = await db
            .select({
              id: assessments.id,
              applicationId: assessments.applicationId,
              jobId: assessments.jobId,
              reminderSentAt: assessments.reminderSentAt
            })
            .from(assessments)
            .where(eq(assessments.id, assessmentId))
            .limit(1);

          if (assessment.length === 0) continue;

          const app = await db
            .select({
              firstName: applications.firstName,
              lastName: applications.lastName,
              email: applications.email
            })
            .from(applications)
            .where(eq(applications.id, assessment[0].applicationId))
            .limit(1);

          if (app.length === 0 || !app[0].email) continue;

          const job = await db
            .select({ title: jobs.title })
            .from(jobs)
            .where(eq(jobs.id, assessment[0].jobId))
            .limit(1);

          const jobTitle = job.length > 0 ? job[0].title : 'Position';

          // Send reminder email
          const { sendEmail } = await import("../../_core/email");
          await sendEmail({
            to: app[0].email,
            subject: `Reminder: Complete Your Assessment for ${jobTitle}`,
            html: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1e3a8a; color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; background: #f9fafb; }
    .button { display: inline-block; padding: 12px 24px; background: #1e3a8a; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Assessment Reminder</h1>
    </div>
    <div class="content">
      <p>Hello ${app[0].firstName},</p>
      <p>This is a friendly reminder that you have a pending assessment for the <strong>${jobTitle}</strong> position.</p>
      <p>We noticed you haven't completed your assessment yet. Please take a moment to complete it at your earliest convenience.</p>
      <p style="text-align: center;">
        <a href="${process.env.VITE_OAUTH_PORTAL_URL || 'https://app.manus.im'}/assessment/${assessmentId}" class="button">Complete Assessment Now</a>
      </p>
      <p>If you have any questions or need assistance, please don't hesitate to reach out.</p>
      <p>Best regards,<br>PROS Staffing Team</p>
    </div>
    <div class="footer">
      <p>Precision Radiation Oncology Solutions</p>
    </div>
  </div>
</body>
</html>`
          });

          // Update reminder sent timestamp
          await db
            .update(assessments)
            .set({ reminderSentAt: new Date() })
            .where(eq(assessments.id, assessmentId));

          sentCount++;
        } catch (error) {
          console.error(`Failed to send reminder for assessment ${assessmentId}:`, error);
          errorCount++;
        }
      }

      return {
        success: true,
        sentCount,
        errorCount
      };
    }),

  /**
   * Check if assessment has expired
   */
  checkExpiration: adminProcedure
    .input(z.object({
      assessmentId: z.number()
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (assessment.length === 0) {
        throw new Error("Assessment not found");
      }

      const now = new Date();
      const expiresAt = assessment[0].expiresAt;
      const isExpired = expiresAt ? now > expiresAt : false;
      const isCompleted = !!assessment[0].completedAt;

      return {
        isExpired: isExpired && !isCompleted,
        expiresAt,
        isCompleted,
        daysUntilExpiration: expiresAt
          ? Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          : null
      };
    }),

  /**
   * Get assessment analytics for a specific dimension (admin only)
   */
  getDimensionAnalytics: protectedProcedure
    .input(z.object({
      dimension: z.string()
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }

      const completedAssessments = await db
        .select()
        .from(assessments)
        .where(eq(assessments.status, "completed"));

      const columnName = dimensionToColumnMap[input.dimension as AssessmentDimension];
      if (!columnName) {
        throw new Error("Invalid dimension");
      }

      const scores: number[] = [];
      completedAssessments.forEach(assessment => {
        const score = (assessment as any)[columnName];
        if (score !== null && score !== undefined) {
          scores.push(Number(score));
        }
      });

      if (scores.length === 0) {
        return {
          dimension: input.dimension,
          count: 0,
          average: 0,
          min: 0,
          max: 0,
          distribution: []
        };
      }

      const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      const min = Math.min(...scores);
      const max = Math.max(...scores);

      // Create distribution buckets (1-2, 2-3, 3-4, 4-5)
      const distribution = [
        { range: "1-2", count: scores.filter(s => s >= 1 && s < 2).length },
        { range: "2-3", count: scores.filter(s => s >= 2 && s < 3).length },
        { range: "3-4", count: scores.filter(s => s >= 3 && s < 4).length },
        { range: "4-5", count: scores.filter(s => s >= 4 && s <= 5).length }
      ];

      return {
        dimension: input.dimension,
        count: scores.length,
        average: Math.round(average * 100) / 100,
        min: Math.round(min * 100) / 100,
        max: Math.round(max * 100) / 100,
        distribution
      };
    }),

  /**
   * Generate share link for assessment (candidate only)
   */
  generateShareLink: protectedProcedure
    .input(z.object({ assessmentId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database unavailable' });

      // Get assessment
      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (!assessment.length) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Assessment not found' });
      }

      // Verify ownership
      if (assessment[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only share your own assessments' });
      }

      // Must be completed
      if (assessment[0].status !== 'completed') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Only completed assessments can be shared' });
      }

      // Generate unique share token if not exists
      let shareToken = assessment[0].shareToken;
      if (!shareToken) {
        // Generate random token (32 chars)
        shareToken = Array.from({ length: 32 }, () => 
          Math.random().toString(36).charAt(2)
        ).join('');
      }

      // Update assessment with share token and enable sharing
      await db
        .update(assessments)
        .set({
          shareToken,
          isPubliclyShared: 1,
          sharedAt: assessment[0].sharedAt || new Date()
        })
        .where(eq(assessments.id, input.assessmentId));

      return {
        shareToken,
        shareUrl: `${process.env.VITE_FRONTEND_FORGE_API_URL || 'http://localhost:3000'}/share/${shareToken}`
      };
    }),

  /**
   * Revoke share link (candidate only)
   */
  revokeShareLink: protectedProcedure
    .input(z.object({ assessmentId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database unavailable' });

      // Get assessment
      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (!assessment.length) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Assessment not found' });
      }

      // Verify ownership
      if (assessment[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only revoke your own share links' });
      }

      // Disable sharing
      await db
        .update(assessments)
        .set({ isPubliclyShared: 0 })
        .where(eq(assessments.id, input.assessmentId));

      return { success: true };
    }),

  /**
   * Get public assessment by share token (no auth required)
   */
  getPublicAssessment: publicProcedure
    .input(z.object({ shareToken: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database unavailable' });

      // Get assessment by share token
      const assessment = await db
        .select()
        .from(assessments)
        .where(and(
          eq(assessments.shareToken, input.shareToken),
          eq(assessments.isPubliclyShared, 1),
          eq(assessments.status, 'completed')
        ))
        .limit(1);

      if (!assessment.length) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Shared assessment not found or no longer public' });
      }

      const result = assessment[0];

      // Increment view count
      await db
        .update(assessments)
        .set({ shareViewCount: (result.shareViewCount || 0) + 1 })
        .where(eq(assessments.id, result.id));

      // Get dimension scores
      const dimensionScores: Record<string, number> = {};
      Object.entries(dimensionToColumnMap).forEach(([dimension, column]) => {
        const score = result[column as keyof typeof result];
        dimensionScores[dimension] = score ? Number(score) : 0;
      });

      // Calculate red flags
      const redFlags: string[] = [];
      Object.entries(dimensionToColumnMap).forEach(([dimension, column]) => {
        const score = result[column as keyof typeof result];
        if (score && Number(score) < redFlagThresholds[dimension as AssessmentDimension]) {
          redFlags.push(dimension);
        }
      });

      // Get job title (optional, may not exist)
      let jobTitle = 'Professional Assessment';
      try {
        const job = await db
          .select()
          .from(jobs)
          .where(eq(jobs.id, result.jobId))
          .limit(1);
        if (job.length > 0) {
          jobTitle = job[0].title;
        }
      } catch (e) {
        // Job may have been deleted, use default
      }

      return {
        id: result.id,
        overallScore: result.overallScore,
        compatibilityScore: result.compatibilityScore,
        completedAt: result.completedAt,
        timeSpentMinutes: result.timeSpentMinutes,
        dimensionScores,
        redFlags,
        jobTitle,
        shareViewCount: (result.shareViewCount || 0) + 1 // Include incremented count
      };
    }),

  /**
   * Update leaderboard consent and display name
   */
  updateLeaderboardConsent: protectedProcedure
    .input(z.object({
      assessmentId: z.number(),
      showOnLeaderboard: z.boolean(),
      displayName: z.string().max(100).optional()
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database unavailable' });

      // Verify ownership
      const assessment = await db
        .select()
        .from(assessments)
        .where(eq(assessments.id, input.assessmentId))
        .limit(1);

      if (!assessment.length) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Assessment not found' });
      }

      if (assessment[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'You can only update your own assessments' });
      }

      if (assessment[0].status !== 'completed') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Only completed assessments can be added to leaderboard' });
      }

      await db
        .update(assessments)
        .set({
          showOnLeaderboard: input.showOnLeaderboard ? 1 : 0,
          leaderboardDisplayName: input.displayName || null
        })
        .where(eq(assessments.id, input.assessmentId));

      return { success: true };
    }),

  /**
   * Get public leaderboard (no auth required)
   */
  getLeaderboard: publicProcedure
    .input(z.object({
      jobTitle: z.string().optional(),
      dimension: z.string().optional(),
      timePeriod: z.enum(['all', 'month', 'week']).default('all'),
      limit: z.number().min(1).max(100).default(100)
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database unavailable' });

      // Build time filter
      let timeFilter = sql`1=1`;
      if (input.timePeriod === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        timeFilter = sql`${assessments.completedAt} >= ${weekAgo}`;
      } else if (input.timePeriod === 'month') {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        timeFilter = sql`${assessments.completedAt} >= ${monthAgo}`;
      }

      // Get assessments that opted into leaderboard
      const leaderboardAssessments = await db
        .select({
          id: assessments.id,
          userId: assessments.userId,
          jobId: assessments.jobId,
          overallScore: assessments.overallScore,
          compatibilityScore: assessments.compatibilityScore,
          completedAt: assessments.completedAt,
          timeSpentMinutes: assessments.timeSpentMinutes,
          leaderboardDisplayName: assessments.leaderboardDisplayName,
          clinicalPrecision: assessments.clinicalPrecision,
          safetyCulture: assessments.safetyCulture,
          teamwork: assessments.teamwork,
          stressManagement: assessments.stressManagement,
          ethicalDecisionMaking: assessments.ethicalDecisionMaking,
          continuousLearning: assessments.continuousLearning,
          leadership: assessments.leadership,
          technicalProblemSolving: assessments.technicalProblemSolving,
          culturalSensitivity: assessments.culturalSensitivity,
          organizationalCommitment: assessments.organizationalCommitment
        })
        .from(assessments)
        .where(
          and(
            eq(assessments.status, 'completed'),
            eq(assessments.showOnLeaderboard, 1),
            timeFilter
          )
        )
        .orderBy(desc(assessments.overallScore), desc(assessments.completedAt))
        .limit(input.limit);

      // Get user names and job titles
      const results = await Promise.all(
        leaderboardAssessments.map(async (assessment) => {
          // Get user name
          const user = await db
            .select({ name: users.name })
            .from(users)
            .where(eq(users.id, assessment.userId))
            .limit(1);

          // Get job title
          let jobTitle = 'Professional Assessment';
          try {
            const job = await db
              .select({ title: jobs.title })
              .from(jobs)
              .where(eq(jobs.id, assessment.jobId))
              .limit(1);
            if (job.length > 0) {
              jobTitle = job[0].title;
            }
          } catch (e) {
            // Job may have been deleted
          }

          // Use custom display name or fall back to user name
          const displayName = assessment.leaderboardDisplayName || (user.length > 0 ? user[0].name : 'Anonymous');

          // Get dimension scores
          const dimensionScores: Record<string, number> = {};
          Object.entries(dimensionToColumnMap).forEach(([dimension, column]) => {
            const score = assessment[column as keyof typeof assessment];
            dimensionScores[dimension] = score ? Number(score) : 0;
          });

          return {
            id: assessment.id,
            displayName,
            jobTitle,
            overallScore: assessment.overallScore ? Number(assessment.overallScore) : 0,
            compatibilityScore: assessment.compatibilityScore ? Number(assessment.compatibilityScore) : 0,
            completedAt: assessment.completedAt,
            timeSpentMinutes: assessment.timeSpentMinutes,
            dimensionScores
          };
        })
      );

      // Filter by job title if specified
      let filteredResults = results;
      if (input.jobTitle) {
        filteredResults = results.filter(r => r.jobTitle.toLowerCase().includes(input.jobTitle!.toLowerCase()));
      }

      // Sort by specific dimension if specified
      if (input.dimension && input.dimension !== 'overall') {
        filteredResults.sort((a, b) => {
          const scoreA = a.dimensionScores[input.dimension!] || 0;
          const scoreB = b.dimensionScores[input.dimension!] || 0;
          if (scoreB !== scoreA) return scoreB - scoreA;
          // Tie-breaker: completion date (earlier is better)
          return (a.completedAt?.getTime() || 0) - (b.completedAt?.getTime() || 0);
        });
      }

      // Add rank numbers
      const rankedResults = filteredResults.map((result, index) => ({
        ...result,
        rank: index + 1
      }));

      return rankedResults;
    })
});
