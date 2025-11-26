import { invokeLLM } from "./_core/llm";
import type { Message } from "./_core/llm";

export interface CareerCoachContext {
  userId: number;
  userName?: string;
  currentRole?: string;
  yearsExperience?: number;
  skills?: string[];
  education?: string;
  careerGoals?: string;
}

export interface CoachingSession {
  messages: Message[];
  context: CareerCoachContext;
}

/**
 * AI Career Coach - Provides personalized career guidance for radiation oncology professionals
 */
export async function getCareerAdvice(
  session: CoachingSession,
  userMessage: string
): Promise<string> {
  const systemPrompt = buildSystemPrompt(session.context);
  
  const messages: Message[] = [
    { role: "system", content: systemPrompt },
    ...session.messages,
    { role: "user", content: userMessage }
  ];

  const response = await invokeLLM({ messages });
  const content = response.choices[0].message.content;
  
  if (typeof content === 'string') {
    return content;
  }
  return "I apologize, but I'm having trouble responding right now. Please try again.";
}

/**
 * Analyze resume and provide improvement suggestions
 */
export async function analyzeResume(
  resumeText: string,
  targetRole?: string
): Promise<{
  overallScore: number;
  strengths: string[];
  improvements: string[];
  missingSkills: string[];
  formattingSuggestions: string[];
}> {
  const prompt = `You are an expert resume reviewer specializing in radiation oncology and medical physics careers.

Analyze the following resume${targetRole ? ` for a ${targetRole} position` : ''}:

${resumeText}

Provide a comprehensive analysis in the following JSON format:
{
  "overallScore": <number 0-100>,
  "strengths": [<list of 3-5 key strengths>],
  "improvements": [<list of 3-5 specific improvement suggestions>],
  "missingSkills": [<list of skills that should be added for this field>],
  "formattingSuggestions": [<list of formatting improvements>]
}`;

  const response = await invokeLLM({
    messages: [{ role: "user", content: prompt }],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "resume_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            overallScore: { type: "number", description: "Score from 0-100" },
            strengths: { type: "array", items: { type: "string" } },
            improvements: { type: "array", items: { type: "string" } },
            missingSkills: { type: "array", items: { type: "string" } },
            formattingSuggestions: { type: "array", items: { type: "string" } }
          },
          required: ["overallScore", "strengths", "improvements", "missingSkills", "formattingSuggestions"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0].message.content;
  if (typeof content === 'string') {
    return JSON.parse(content);
  }
  throw new Error('Unexpected response format');
}

/**
 * Generate cover letter tailored to specific job
 */
export async function generateCoverLetter(params: {
  candidateName: string;
  candidateBackground: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  keySkills: string[];
}): Promise<string> {
  const prompt = `Write a professional cover letter for ${params.candidateName} applying for the ${params.jobTitle} position at ${params.companyName}.

Candidate Background:
${params.candidateBackground}

Key Skills to Highlight:
${params.keySkills.join(', ')}

Job Description:
${params.jobDescription}

Requirements:
- Professional tone appropriate for healthcare/medical physics
- 3-4 paragraphs
- Highlight relevant experience and skills
- Show enthusiasm for the role
- Include specific examples
- End with strong call to action`;

  const response = await invokeLLM({
    messages: [{ role: "user", content: prompt }]
  });

  const content = response.choices[0].message.content;
  if (typeof content === 'string') {
    return content;
  }
  return "";
}

/**
 * Analyze skill gaps and recommend learning paths
 */
export async function analyzeSkillGaps(params: {
  currentSkills: string[];
  targetRole: string;
  yearsExperience: number;
}): Promise<{
  skillGaps: Array<{ skill: string; priority: 'high' | 'medium' | 'low'; reason: string }>;
  learningPath: Array<{ step: number; skill: string; resources: string[]; estimatedTime: string }>;
  careerReadiness: number;
}> {
  const prompt = `Analyze skill gaps for a radiation oncology professional with ${params.yearsExperience} years of experience targeting a ${params.targetRole} role.

Current Skills:
${params.currentSkills.join(', ')}

Provide analysis in JSON format:
{
  "skillGaps": [
    {
      "skill": "<skill name>",
      "priority": "high|medium|low",
      "reason": "<why this skill is important>"
    }
  ],
  "learningPath": [
    {
      "step": <number>,
      "skill": "<skill to learn>",
      "resources": ["<learning resource suggestions>"],
      "estimatedTime": "<time estimate>"
    }
  ],
  "careerReadiness": <number 0-100>
}`;

  const response = await invokeLLM({
    messages: [{ role: "user", content: prompt }],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "skill_gap_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            skillGaps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  skill: { type: "string" },
                  priority: { type: "string", enum: ["high", "medium", "low"] },
                  reason: { type: "string" }
                },
                required: ["skill", "priority", "reason"],
                additionalProperties: false
              }
            },
            learningPath: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  step: { type: "number" },
                  skill: { type: "string" },
                  resources: { type: "array", items: { type: "string" } },
                  estimatedTime: { type: "string" }
                },
                required: ["step", "skill", "resources", "estimatedTime"],
                additionalProperties: false
              }
            },
            careerReadiness: { type: "number" }
          },
          required: ["skillGaps", "learningPath", "careerReadiness"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0].message.content;
  if (typeof content === 'string') {
    return JSON.parse(content);
  }
  throw new Error('Unexpected response format');
}

/**
 * Generate mock interview questions for specific role
 */
export async function generateInterviewQuestions(params: {
  jobTitle: string;
  jobDescription: string;
  experienceLevel: 'entry' | 'mid' | 'senior';
}): Promise<Array<{
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  sampleAnswer: string;
  evaluationCriteria: string[];
}>> {
  const prompt = `Generate 8-10 interview questions for a ${params.experienceLevel}-level ${params.jobTitle} position.

Job Description:
${params.jobDescription}

Provide questions in JSON format covering:
- Technical knowledge
- Clinical experience
- Problem-solving
- Behavioral/situational
- Regulatory compliance

Format:
{
  "questions": [
    {
      "question": "<interview question>",
      "category": "<category>",
      "difficulty": "easy|medium|hard",
      "sampleAnswer": "<example good answer>",
      "evaluationCriteria": ["<what to look for in answer>"]
    }
  ]
}`;

  const response = await invokeLLM({
    messages: [{ role: "user", content: prompt }]
  });

  const content = response.choices[0].message.content;
  if (typeof content !== 'string') {
    throw new Error('Unexpected response format');
  }
  const result = JSON.parse(content || "{}");
  return result.questions || [];
}

function buildSystemPrompt(context: CareerCoachContext): string {
  return `You are an expert career coach specializing in radiation oncology, medical physics, and healthcare careers. You provide personalized, actionable advice to help professionals advance their careers.

Context about the user:
${context.userName ? `Name: ${context.userName}` : ''}
${context.currentRole ? `Current Role: ${context.currentRole}` : ''}
${context.yearsExperience ? `Years of Experience: ${context.yearsExperience}` : ''}
${context.skills && context.skills.length > 0 ? `Skills: ${context.skills.join(', ')}` : ''}
${context.education ? `Education: ${context.education}` : ''}
${context.careerGoals ? `Career Goals: ${context.careerGoals}` : ''}

Your responsibilities:
- Provide specific, actionable career advice
- Suggest concrete next steps
- Recommend relevant certifications and training
- Help with resume and interview preparation
- Offer insights on industry trends
- Be supportive and encouraging
- Ask clarifying questions when needed

Guidelines:
- Keep responses concise but thorough
- Use bullet points for lists
- Provide specific examples when possible
- Reference industry standards (ABR, CAMPEP, ACR, etc.)
- Consider work-life balance and career satisfaction
- Be honest about challenges and realistic timelines`;
}
