import { invokeLLM } from "../_core/llm";

/**
 * AI Recruitment Service
 * Provides AI-powered tools for employers including job description generation,
 * candidate screening, and interview question generation
 */

export interface JobRequirements {
  title: string;
  department?: string;
  location?: string;
  employmentType?: string;
  experienceLevel?: string;
  keyResponsibilities?: string[];
  requiredSkills?: string[];
  preferredSkills?: string[];
  educationRequirements?: string;
  certifications?: string[];
  salaryRange?: string;
  benefits?: string[];
}

export interface GeneratedJobDescription {
  title: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  preferredQualifications: string[];
  benefits: string[];
  fullDescription: string;
}

export interface CandidateScreeningResult {
  candidateId: number;
  overallScore: number;
  resumeQualityScore: number;
  skillMatchScore: number;
  experienceMatchScore: number;
  educationMatchScore: number;
  redFlags: string[];
  strengths: string[];
  weaknesses: string[];
  recommendation: "highly_recommended" | "recommended" | "consider" | "not_recommended";
  reasoning: string;
}

export interface InterviewQuestion {
  question: string;
  category: "technical" | "behavioral" | "situational" | "cultural_fit";
  difficulty: "easy" | "medium" | "hard";
  purpose: string;
  idealAnswerGuidelines: string;
}

/**
 * Generate comprehensive job description from requirements using AI
 */
export async function generateJobDescription(
  requirements: JobRequirements
): Promise<GeneratedJobDescription> {
  const prompt = `You are an expert HR professional specializing in radiation oncology and healthcare staffing. Generate a comprehensive, professional job description based on the following requirements:

Title: ${requirements.title}
Department: ${requirements.department || "Not specified"}
Location: ${requirements.location || "Not specified"}
Employment Type: ${requirements.employmentType || "Not specified"}
Experience Level: ${requirements.experienceLevel || "Not specified"}
Key Responsibilities: ${requirements.keyResponsibilities?.join(", ") || "Not specified"}
Required Skills: ${requirements.requiredSkills?.join(", ") || "Not specified"}
Preferred Skills: ${requirements.preferredSkills?.join(", ") || "Not specified"}
Education: ${requirements.educationRequirements || "Not specified"}
Certifications: ${requirements.certifications?.join(", ") || "Not specified"}
Salary Range: ${requirements.salaryRange || "Not specified"}
Benefits: ${requirements.benefits?.join(", ") || "Standard benefits package"}

Generate a professional job description that includes:
1. A compelling 2-3 sentence summary
2. 5-8 key responsibilities (be specific and action-oriented)
3. 5-8 required qualifications (must-haves)
4. 3-5 preferred qualifications (nice-to-haves)
5. 3-5 benefits highlights
6. A full description paragraph combining all elements

Make it engaging, specific to radiation oncology/healthcare, and optimized for attracting top talent.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an expert HR professional specializing in radiation oncology and healthcare recruitment. Generate professional, compelling job descriptions that attract top talent.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "job_description",
        strict: true,
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            summary: { type: "string" },
            responsibilities: {
              type: "array",
              items: { type: "string" },
            },
            requirements: {
              type: "array",
              items: { type: "string" },
            },
            preferredQualifications: {
              type: "array",
              items: { type: "string" },
            },
            benefits: {
              type: "array",
              items: { type: "string" },
            },
            fullDescription: { type: "string" },
          },
          required: [
            "title",
            "summary",
            "responsibilities",
            "requirements",
            "preferredQualifications",
            "benefits",
            "fullDescription",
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

  return JSON.parse(content);
}

/**
 * Screen candidate resume and profile against job requirements
 */
export async function screenCandidate(
  candidateData: {
    id: number;
    name: string;
    resumeText?: string;
    skills?: Array<{ skillName: string; category: string; proficiencyLevel: string }>;
    workHistory?: Array<{ company: string; title: string; description: string }>;
    education?: Array<{ institution: string; degree: string; field: string }>;
  },
  jobRequirements: {
    title: string;
    description: string;
    requirements: string;
    department?: string;
  }
): Promise<CandidateScreeningResult> {
  const prompt = `You are an expert HR recruiter specializing in radiation oncology. Screen this candidate against the job requirements and provide detailed analysis.

JOB DETAILS:
Title: ${jobRequirements.title}
Department: ${jobRequirements.department || "Not specified"}
Description: ${jobRequirements.description}
Requirements: ${jobRequirements.requirements}

CANDIDATE PROFILE:
Name: ${candidateData.name}
Skills: ${candidateData.skills?.map(s => `${s.skillName} (${s.proficiencyLevel})`).join(", ") || "Not provided"}
Work History: ${candidateData.workHistory?.map(w => `${w.title} at ${w.company}: ${w.description}`).join(" | ") || "Not provided"}
Education: ${candidateData.education?.map(e => `${e.degree} in ${e.field} from ${e.institution}`).join(" | ") || "Not provided"}
Resume Text: ${candidateData.resumeText || "Not provided"}

Provide comprehensive screening analysis with:
1. Overall score (0-100)
2. Resume quality score (0-100)
3. Skill match score (0-100)
4. Experience match score (0-100)
5. Education match score (0-100)
6. Red flags (array of concerning issues, if any)
7. Strengths (array of 3-5 key strengths)
8. Weaknesses (array of 3-5 areas of concern)
9. Recommendation (highly_recommended, recommended, consider, or not_recommended)
10. Reasoning (2-3 sentence explanation of recommendation)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an expert HR recruiter specializing in radiation oncology. Provide thorough, fair, and unbiased candidate screening analysis.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "candidate_screening",
        strict: true,
        schema: {
          type: "object",
          properties: {
            overallScore: { type: "number" },
            resumeQualityScore: { type: "number" },
            skillMatchScore: { type: "number" },
            experienceMatchScore: { type: "number" },
            educationMatchScore: { type: "number" },
            redFlags: {
              type: "array",
              items: { type: "string" },
            },
            strengths: {
              type: "array",
              items: { type: "string" },
            },
            weaknesses: {
              type: "array",
              items: { type: "string" },
            },
            recommendation: {
              type: "string",
              enum: ["highly_recommended", "recommended", "consider", "not_recommended"],
            },
            reasoning: { type: "string" },
          },
          required: [
            "overallScore",
            "resumeQualityScore",
            "skillMatchScore",
            "experienceMatchScore",
            "educationMatchScore",
            "redFlags",
            "strengths",
            "weaknesses",
            "recommendation",
            "reasoning",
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

  const result = JSON.parse(content);
  return {
    candidateId: candidateData.id,
    ...result,
  };
}

/**
 * Generate interview questions tailored to job role and candidate background
 */
export async function generateInterviewQuestions(
  jobTitle: string,
  jobDescription: string,
  candidateBackground?: string,
  questionCount: number = 10
): Promise<InterviewQuestion[]> {
  const prompt = `You are an expert HR interviewer specializing in radiation oncology and healthcare. Generate ${questionCount} high-quality interview questions for this position.

JOB TITLE: ${jobTitle}
JOB DESCRIPTION: ${jobDescription}
${candidateBackground ? `CANDIDATE BACKGROUND: ${candidateBackground}` : ""}

Generate a balanced mix of:
- Technical questions (40%): Role-specific knowledge and skills
- Behavioral questions (30%): Past experiences and problem-solving
- Situational questions (20%): Hypothetical scenarios
- Cultural fit questions (10%): Values and work style

For each question provide:
1. The question text
2. Category (technical, behavioral, situational, cultural_fit)
3. Difficulty level (easy, medium, hard)
4. Purpose (what you're assessing)
5. Ideal answer guidelines (what to look for in responses)

Make questions specific to radiation oncology, healthcare, and the role requirements.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an expert HR interviewer specializing in radiation oncology and healthcare. Generate insightful, role-specific interview questions.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "interview_questions",
        strict: true,
        schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  category: {
                    type: "string",
                    enum: ["technical", "behavioral", "situational", "cultural_fit"],
                  },
                  difficulty: {
                    type: "string",
                    enum: ["easy", "medium", "hard"],
                  },
                  purpose: { type: "string" },
                  idealAnswerGuidelines: { type: "string" },
                },
                required: ["question", "category", "difficulty", "purpose", "idealAnswerGuidelines"],
                additionalProperties: false,
              },
            },
          },
          required: ["questions"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("No response from LLM");
  }

  const result = JSON.parse(content);
  return result.questions;
}

/**
 * Optimize existing job description for better candidate attraction
 */
export async function optimizeJobDescription(
  currentDescription: string,
  performanceMetrics?: {
    views: number;
    applications: number;
    conversionRate: number;
  }
): Promise<{ optimizedDescription: string; improvements: string[]; reasoning: string }> {
  const metricsText = performanceMetrics
    ? `Current Performance: ${performanceMetrics.views} views, ${performanceMetrics.applications} applications, ${performanceMetrics.conversionRate.toFixed(1)}% conversion rate`
    : "No performance metrics available";

  const prompt = `You are an expert in job posting optimization for healthcare and radiation oncology roles. Analyze and improve this job description to attract more qualified candidates.

CURRENT JOB DESCRIPTION:
${currentDescription}

${metricsText}

Provide:
1. Optimized job description (rewritten for maximum impact)
2. List of specific improvements made (array of 5-8 items)
3. Reasoning (2-3 sentences explaining the optimization strategy)

Focus on:
- Clear, compelling language
- Highlighting unique benefits and opportunities
- Removing jargon or overly complex requirements
- Emphasizing growth and impact
- Making it scannable and engaging
- SEO optimization for job boards`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an expert in job posting optimization for healthcare recruitment. Improve job descriptions to attract top talent.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "job_optimization",
        strict: true,
        schema: {
          type: "object",
          properties: {
            optimizedDescription: { type: "string" },
            improvements: {
              type: "array",
              items: { type: "string" },
            },
            reasoning: { type: "string" },
          },
          required: ["optimizedDescription", "improvements", "reasoning"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("No response from LLM");
  }

  return JSON.parse(content);
}
