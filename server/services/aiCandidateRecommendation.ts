import { invokeLLM } from "../_core/llm";

/**
 * AI-Powered Candidate Recommendation Service
 * Analyzes candidates and provides intelligent recommendations with scoring
 */

export interface CandidateRecommendation {
  applicationId: number;
  candidateName: string;
  jobTitle: string;
  overallScore: number;
  matchScore: number;
  experienceScore: number;
  skillsScore: number;
  cultureFitScore: number;
  keyHighlights: string[];
  matchReasons: string[];
  potentialConcerns: string[];
  recommendedAction: "interview" | "review" | "consider" | "pass";
  confidence: number;
  aiInsight: string;
}

export interface ApplicationData {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  coverLetter: string | null;
  yearsExperience: number;
  status: string;
  submittedAt: Date;
  job: {
    id: number;
    title: string;
    description: string;
    requirements: string;
    department: string;
  };
}

/**
 * Calculate comprehensive candidate score
 */
function calculateCandidateScore(application: ApplicationData): {
  overallScore: number;
  matchScore: number;
  experienceScore: number;
  skillsScore: number;
  cultureFitScore: number;
} {
  // Experience scoring (0-100)
  const experienceScore = Math.min(100, (application.yearsExperience / 10) * 100);

  // Skills score based on cover letter quality and length
  const coverLetterLength = application.coverLetter?.length || 0;
  const skillsScore = Math.min(100, (coverLetterLength / 500) * 100);

  // Match score - combination of experience and skills
  const matchScore = (experienceScore * 0.6 + skillsScore * 0.4);

  // Culture fit - based on cover letter presence and detail
  const cultureFitScore = application.coverLetter ? 
    Math.min(100, 70 + (coverLetterLength / 1000) * 30) : 50;

  // Overall score
  const overallScore = (
    matchScore * 0.4 +
    experienceScore * 0.3 +
    skillsScore * 0.2 +
    cultureFitScore * 0.1
  );

  return {
    overallScore: Math.round(overallScore),
    matchScore: Math.round(matchScore),
    experienceScore: Math.round(experienceScore),
    skillsScore: Math.round(skillsScore),
    cultureFitScore: Math.round(cultureFitScore),
  };
}

/**
 * Generate AI-powered candidate recommendations
 */
export async function generateCandidateRecommendations(
  applications: ApplicationData[],
  limit: number = 3
): Promise<CandidateRecommendation[]> {
  // Filter to only new and reviewing applications
  const activeApplications = applications.filter(
    app => app.status === 'new' || app.status === 'reviewing'
  );

  if (activeApplications.length === 0) {
    return [];
  }

  // Calculate scores for all candidates
  const scoredCandidates = activeApplications.map(app => ({
    application: app,
    scores: calculateCandidateScore(app),
  }));

  // Sort by overall score
  scoredCandidates.sort((a, b) => b.scores.overallScore - a.scores.overallScore);

  // Take top candidates
  const topCandidates = scoredCandidates.slice(0, limit);

  // Generate AI insights for each candidate
  const recommendations = await Promise.all(
    topCandidates.map(async ({ application, scores }) => {
      const candidateInfo = `
Candidate: ${application.firstName} ${application.lastName}
Position: ${application.job.title}
Department: ${application.job.department}
Years of Experience: ${application.yearsExperience}
Cover Letter: ${application.coverLetter || "Not provided"}

Job Requirements:
${application.job.requirements}

Job Description:
${application.job.description}
`;

      const prompt = `You are an expert HR analyst for a radiation oncology staffing company. Analyze this candidate and provide insights.

${candidateInfo}

Provide:
1. 3-5 key highlights (specific strengths, qualifications, or achievements)
2. 2-4 match reasons (why they're a good fit for this role)
3. 1-3 potential concerns (areas to explore in interview or gaps)
4. Recommended action (interview/review/consider/pass)
5. Confidence level (0-100)
6. One-sentence AI insight summarizing the candidate

Be specific and reference actual details from the candidate's information.`;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are an expert HR analyst specializing in radiation oncology recruitment. Provide detailed, actionable candidate analysis.",
          },
          { role: "user", content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "candidate_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                keyHighlights: {
                  type: "array",
                  items: { type: "string" },
                },
                matchReasons: {
                  type: "array",
                  items: { type: "string" },
                },
                potentialConcerns: {
                  type: "array",
                  items: { type: "string" },
                },
                recommendedAction: {
                  type: "string",
                  enum: ["interview", "review", "consider", "pass"],
                },
                confidence: { type: "number" },
                aiInsight: { type: "string" },
              },
              required: [
                "keyHighlights",
                "matchReasons",
                "potentialConcerns",
                "recommendedAction",
                "confidence",
                "aiInsight",
              ],
              additionalProperties: false,
            },
          },
        },
      });

      const content = response.choices[0]?.message?.content;
      if (!content || typeof content !== "string") {
        throw new Error("No response from LLM");
      }

      const analysis = JSON.parse(content);

      return {
        applicationId: application.id,
        candidateName: `${application.firstName} ${application.lastName}`,
        jobTitle: application.job.title,
        ...scores,
        ...analysis,
      };
    })
  );

  return recommendations;
}

/**
 * Get quick recommendation for a single candidate
 */
export async function getQuickCandidateInsight(
  application: ApplicationData
): Promise<string> {
  const scores = calculateCandidateScore(application);

  const prompt = `Candidate: ${application.firstName} ${application.lastName}
Position: ${application.job.title}
Experience: ${application.yearsExperience} years
Overall Score: ${scores.overallScore}/100

Provide a one-sentence insight about this candidate for a busy hiring manager.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert HR analyst. Provide concise, actionable insights.",
      },
      { role: "user", content: prompt },
    ],
  });

  const content = response.choices[0]?.message?.content;
  return typeof content === "string" ? content : "Strong candidate worth reviewing.";
}
