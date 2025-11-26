import { invokeLLM } from "./_core/llm";
import { getDb } from "./db";
import { users, jobs, workHistory, skills, education, jobMatches } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { getMatchingWeights, getUserPreferences } from "./preferenceLearning";

/**
 * AI-Powered Job-to-Candidate Matching Service
 * Analyzes parsed resume data to calculate match scores and generate insights
 */

interface MatchResult {
  userId: number;
  jobId: number;
  matchScore: number;
  skillsScore: number;
  experienceScore: number;
  educationScore: number;
  matchReasons: string[];
  preferenceMatches?: {
    department: boolean;
    location: boolean;
    employmentType: boolean;
  };
}

/**
 * Calculate match score between a candidate and a job
 */
export async function calculateJobMatch(userId: number, jobId: number): Promise<MatchResult | null> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // Fetch user data
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (user.length === 0) return null;

  // Fetch job data
  const job = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  if (job.length === 0) return null;

  // Fetch user's work history
  const userWorkHistory = await db.select().from(workHistory).where(eq(workHistory.userId, userId));

  // Fetch user's skills
  const userSkills = await db.select().from(skills).where(eq(skills.userId, userId));

  // Fetch user's education
  const userEducation = await db.select().from(education).where(eq(education.userId, userId));

  const userData = user[0];
  const jobData = job[0];

  // Use AI to analyze the match
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an expert HR recruiter specializing in radiation oncology staffing. Analyze candidate profiles against job requirements and provide detailed match scoring."
        },
        {
          role: "user",
          content: `Analyze this candidate's fit for the job position:

JOB DETAILS:
- Title: ${jobData.title}
- Department: ${jobData.department}
- Location: ${jobData.location}
- Employment Type: ${jobData.employmentType}
- Clearance Required: ${jobData.clearanceRequired}
- Requirements: ${jobData.requirements}
- Description: ${jobData.description}

CANDIDATE PROFILE:
- Name: ${userData.name}
- Current Title: ${userData.jobTitle || 'Not specified'}
- Organization: ${userData.organization || 'Not specified'}
- Years of Experience: ${userData.yearsExperience || 0}
- Credentials: ${userData.credentials || 'None listed'}
- Specialty: ${userData.specialty || 'Not specified'}
- Bio: ${userData.bio || 'No bio provided'}

WORK HISTORY:
${userWorkHistory.length > 0 ? userWorkHistory.map(w => `- ${w.title} at ${w.company} (${w.startDate} - ${w.endDate || 'Present'}): ${w.description || 'No description'}`).join('\n') : 'No work history available'}

SKILLS:
${userSkills.length > 0 ? userSkills.map(s => `- ${s.skillName} (${s.category || 'General'}) - ${s.proficiencyLevel || 'Not specified'}`).join('\n') : 'No skills listed'}

EDUCATION:
${userEducation.length > 0 ? userEducation.map(e => `- ${e.degree} in ${e.field || 'N/A'} from ${e.institution} (${e.graduationYear || 'N/A'})`).join('\n') : 'No education history available'}

Provide a comprehensive match analysis with scores (0-100) for:
1. Skills Match: How well do their skills align with job requirements?
2. Experience Match: Does their experience level and background fit?
3. Education Match: Do they meet educational requirements?

Also provide 3-5 specific reasons why this candidate is a good (or poor) match.`
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "match_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              skillsScore: {
                type: "number",
                description: "Skills match score 0-100"
              },
              experienceScore: {
                type: "number",
                description: "Experience match score 0-100"
              },
              educationScore: {
                type: "number",
                description: "Education match score 0-100"
              },
              matchReasons: {
                type: "array",
                description: "3-5 specific reasons for the match score",
                items: {
                  type: "string"
                }
              }
            },
            required: ["skillsScore", "experienceScore", "educationScore", "matchReasons"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0].message.content;
    if (typeof content !== 'string') {
      throw new Error('Invalid response format from LLM');
    }

    const analysis = JSON.parse(content);

    // Get personalized weights for this user (learned from click behavior)
    const weights = await getMatchingWeights(userId);
    
    // Calculate weighted overall match score using personalized weights
    let overallScore = (
      analysis.skillsScore * weights.skills +
      analysis.experienceScore * weights.experience +
      analysis.educationScore * weights.education
    );

    // Apply preference boost if job matches learned preferences
    const preferences = await getUserPreferences(userId);
    const preferenceMatches = {
      department: false,
      location: false,
      employmentType: false,
    };
    const enhancedReasons = [...analysis.matchReasons];
    
    if (preferences) {
      let preferenceBoost = 0;
      
      // Boost if department matches preference
      if (preferences.preferredDepartments.includes(jobData.department)) {
        preferenceBoost += 5;
        preferenceMatches.department = true;
        enhancedReasons.push(`Matches your preferred department: ${jobData.department}`);
      }
      
      // Boost if location matches preference
      if (preferences.preferredLocations.includes(jobData.location)) {
        preferenceBoost += 5;
        preferenceMatches.location = true;
        enhancedReasons.push(`Matches your preferred location: ${jobData.location}`);
      }
      
      // Boost if employment type matches preference
      if (preferences.preferredEmploymentTypes.includes(jobData.employmentType)) {
        preferenceBoost += 3;
        preferenceMatches.employmentType = true;
        enhancedReasons.push(`Matches your preferred employment type: ${jobData.employmentType}`);
      }
      
      if (preferenceBoost > 0) {
        overallScore = Math.min(100, overallScore + preferenceBoost);
        console.log(`[Matching] Applied +${preferenceBoost} preference boost for user ${userId} on job ${jobId}`);
      }
    }

    // Apply feedback penalty if user has given negative feedback on this job
    const { matchFeedback } = await import('../drizzle/schema');
    const userFeedback = await db.select().from(matchFeedback)
      .where(and(
        eq(matchFeedback.userId, userId),
        eq(matchFeedback.jobId, jobId)
      ))
      .limit(1);

    if (userFeedback.length > 0 && userFeedback[0].rating === 'thumbs_down') {
      // Reduce score by 20 points for negative feedback
      const feedbackPenalty = 20;
      overallScore = Math.max(0, overallScore - feedbackPenalty);
      enhancedReasons.push(`Note: You previously rated this job as not relevant`);
      console.log(`[Matching] Applied -${feedbackPenalty} feedback penalty for user ${userId} on job ${jobId}`);
    }

    return {
      userId,
      jobId,
      matchScore: Math.round(overallScore * 100) / 100,
      skillsScore: Math.round(analysis.skillsScore * 100) / 100,
      experienceScore: Math.round(analysis.experienceScore * 100) / 100,
      educationScore: Math.round(analysis.educationScore * 100) / 100,
      matchReasons: enhancedReasons,
      preferenceMatches,
    };

  } catch (error) {
    console.error('Error calculating job match:', error);
    return null;
  }
}

/**
 * Calculate and store matches for a specific job against all candidates
 */
export async function calculateMatchesForJob(jobId: number): Promise<number> {
  const startTime = Date.now();
  console.log(`[Matching] Starting match calculation for job ${jobId}`);
  
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // Get all users with resumes (candidates)
  const candidates = await db
    .select()
    .from(users)
    .where(eq(users.role, 'user'));

  console.log(`[Matching] Found ${candidates.length} total candidates for job ${jobId}`);
  let matchCount = 0;
  let skippedCount = 0;

  for (const candidate of candidates) {
    // Skip if no resume uploaded
    if (!candidate.resumeUrl) {
      skippedCount++;
      continue;
    }

    const matchResult = await calculateJobMatch(candidate.id, jobId);
    
    if (matchResult) {
      // Delete existing match if any
      await db.delete(jobMatches).where(
        and(
          eq(jobMatches.userId, candidate.id),
          eq(jobMatches.jobId, jobId)
        )
      );

      // Insert new match
      await db.insert(jobMatches).values({
        userId: matchResult.userId,
        jobId: matchResult.jobId,
        matchScore: matchResult.matchScore.toString(),
        skillsScore: matchResult.skillsScore.toString(),
        experienceScore: matchResult.experienceScore.toString(),
        educationScore: matchResult.educationScore.toString(),
        matchReasons: JSON.stringify(matchResult.matchReasons),
        preferenceMatches: JSON.stringify(matchResult.preferenceMatches || {})
      });

      matchCount++;
    }
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`[Matching] Completed job ${jobId}: ${matchCount} matches calculated, ${skippedCount} candidates skipped (no resume), took ${duration}s`);
  return matchCount;
}

/**
 * Calculate and store matches for a specific candidate against all active jobs
 */
export async function calculateMatchesForCandidate(userId: number): Promise<number> {
  const startTime = Date.now();
  console.log(`[Matching] Starting match calculation for candidate ${userId}`);
  
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // Get all active jobs
  const activeJobs = await db
    .select()
    .from(jobs)
    .where(eq(jobs.isActive, 1));

  console.log(`[Matching] Found ${activeJobs.length} active jobs for candidate ${userId}`);
  let matchCount = 0;

  for (const job of activeJobs) {
    const matchResult = await calculateJobMatch(userId, job.id);
    
    if (matchResult) {
      // Delete existing match if any
      await db.delete(jobMatches).where(
        and(
          eq(jobMatches.userId, userId),
          eq(jobMatches.jobId, job.id)
        )
      );

      // Insert new match
      await db.insert(jobMatches).values({
        userId: matchResult.userId,
        jobId: matchResult.jobId,
        matchScore: matchResult.matchScore.toString(),
        skillsScore: matchResult.skillsScore.toString(),
        experienceScore: matchResult.experienceScore.toString(),
        educationScore: matchResult.educationScore.toString(),
        matchReasons: JSON.stringify(matchResult.matchReasons),
        preferenceMatches: JSON.stringify(matchResult.preferenceMatches || {})
      });

      matchCount++;
    }
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`[Matching] Completed candidate ${userId}: ${matchCount} matches calculated, took ${duration}s`);
  return matchCount;
}

/**
 * Get matched candidates for a specific job
 */
export async function getMatchedCandidatesForJob(jobId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const matches = await db
    .select({
      match: jobMatches,
      user: users
    })
    .from(jobMatches)
    .innerJoin(users, eq(jobMatches.userId, users.id))
    .where(eq(jobMatches.jobId, jobId))
    .orderBy(jobMatches.matchScore)
    .limit(limit);

  return matches.map(m => ({
    ...m.match,
    matchReasons: m.match.matchReasons ? JSON.parse(m.match.matchReasons) : [],
    candidate: m.user
  }));
}

/**
 * Get recommended jobs for a candidate
 */
export async function getRecommendedJobsForCandidate(userId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const matches = await db
    .select({
      match: jobMatches,
      job: jobs
    })
    .from(jobMatches)
    .innerJoin(jobs, eq(jobMatches.jobId, jobs.id))
    .where(and(
      eq(jobMatches.userId, userId),
      eq(jobs.isActive, 1)
    ))
    .orderBy(jobMatches.matchScore)
    .limit(limit);

  return matches.map(m => ({
    ...m.match,
    matchReasons: m.match.matchReasons ? JSON.parse(m.match.matchReasons) : [],
    preferenceMatches: m.match.preferenceMatches ? JSON.parse(m.match.preferenceMatches) : { department: false, location: false, employmentType: false },
    job: m.job
  }));
}
