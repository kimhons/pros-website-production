import { invokeLLM } from "../_core/llm";

/**
 * Cross-Portal AI Infrastructure
 * Provides shared AI services including semantic search, A/B testing, and bias detection
 */

export interface SemanticSearchResult {
  id: number;
  title: string;
  description: string;
  relevanceScore: number;
  matchReasons: string[];
}

export interface ABTestVariant {
  variantId: string;
  name: string;
  description: string;
  weight: number;
}

export interface ABTestResult {
  testId: string;
  winner: string | null;
  confidence: number;
  insights: string[];
  recommendations: string[];
  variants: Array<{
    variantId: string;
    conversionRate: number;
    sampleSize: number;
    isWinner: boolean;
  }>;
}

export interface BiasDetectionResult {
  hasBias: boolean;
  biasTypes: Array<{
    type: "gender" | "age" | "race" | "disability" | "other";
    severity: "low" | "medium" | "high";
    examples: string[];
    suggestions: string[];
  }>;
  overallScore: number;
  recommendations: string[];
}

/**
 * Generate embeddings for semantic search
 * Note: This is a simplified version. In production, you'd use a dedicated embedding model
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  // For now, we'll use a simple hash-based approach
  // In production, you'd call an embedding API like OpenAI's text-embedding-ada-002
  const hash = text.split("").reduce((acc, char) => {
    return ((acc << 5) - acc + char.charCodeAt(0)) | 0;
  }, 0);

  // Generate a simple 128-dimensional embedding
  const embedding = new Array(128).fill(0).map((_, i) => {
    return Math.sin(hash * (i + 1)) * 0.5 + 0.5;
  });

  return embedding;
}

/**
 * Calculate cosine similarity between two embeddings
 */
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Perform semantic search on job listings
 */
export async function semanticJobSearch(
  query: string,
  jobs: Array<{ id: number; title: string; description: string; requirements: string }>
): Promise<SemanticSearchResult[]> {
  // Generate embedding for query
  const queryEmbedding = await generateEmbedding(query);

  // Generate embeddings for all jobs and calculate similarity
  const results = await Promise.all(
    jobs.map(async (job) => {
      const jobText = `${job.title} ${job.description} ${job.requirements}`;
      const jobEmbedding = await generateEmbedding(jobText);
      const similarity = cosineSimilarity(queryEmbedding, jobEmbedding);

      // Use LLM to explain the match
      const explanation = await invokeLLM({
        messages: [
          {
            role: "system",
            content:
              "You are a job matching expert. Explain why a job matches a candidate's search query.",
          },
          {
            role: "user",
            content: `Query: "${query}"\n\nJob: ${job.title}\nDescription: ${job.description}\n\nProvide 2-3 specific reasons why this job matches the query.`,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "match_reasons",
            strict: true,
            schema: {
              type: "object",
              properties: {
                reasons: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              required: ["reasons"],
              additionalProperties: false,
            },
          },
        },
      });

      const content = explanation.choices[0]?.message?.content;
      const matchReasons =
        content && typeof content === "string" ? JSON.parse(content).reasons : [];

      return {
        id: job.id,
        title: job.title,
        description: job.description,
        relevanceScore: Math.round(similarity * 100),
        matchReasons,
      };
    })
  );

  // Sort by relevance score and return top results
  return results.sort((a, b) => b.relevanceScore - a.relevanceScore).slice(0, 10);
}

/**
 * Analyze A/B test results and determine winner
 */
export async function analyzeABTest(data: {
  testId: string;
  testName: string;
  variants: Array<{
    variantId: string;
    name: string;
    conversions: number;
    impressions: number;
  }>;
  significanceLevel?: number;
}): Promise<ABTestResult> {
  const { variants, significanceLevel = 0.95 } = data;

  // Calculate conversion rates
  const variantStats = variants.map((v) => ({
    variantId: v.variantId,
    name: v.name,
    conversionRate: v.impressions > 0 ? v.conversions / v.impressions : 0,
    sampleSize: v.impressions,
  }));

  // Find the variant with highest conversion rate
  const sortedVariants = [...variantStats].sort((a, b) => b.conversionRate - a.conversionRate);
  const bestVariant = sortedVariants[0];

  // Use LLM to analyze results and provide insights
  const prompt = `You are a data scientist analyzing A/B test results for a recruitment platform.

TEST: ${data.testName}
VARIANTS:
${variants
  .map(
    (v, i) =>
      `${i + 1}. ${v.name}: ${v.conversions}/${v.impressions} conversions (${((v.conversions / v.impressions) * 100).toFixed(2)}%)`
  )
  .join("\n")}

SIGNIFICANCE LEVEL: ${significanceLevel * 100}%

Analyze the results and provide:
1. Winner (variant ID) or null if no clear winner
2. Confidence level (0-100)
3. 3-5 insights about the test results
4. 2-4 recommendations for next steps

Consider:
- Sample size sufficiency
- Statistical significance
- Practical significance (is the difference meaningful?)
- Potential confounding factors`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are a data scientist specializing in A/B testing and statistical analysis. Provide rigorous, data-driven analysis.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "ab_test_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            winner: { type: ["string", "null"] },
            confidence: { type: "number" },
            insights: {
              type: "array",
              items: { type: "string" },
            },
            recommendations: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["winner", "confidence", "insights", "recommendations"],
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
    testId: data.testId,
    winner: analysis.winner,
    confidence: analysis.confidence,
    insights: analysis.insights,
    recommendations: analysis.recommendations,
    variants: variantStats.map((v) => ({
      ...v,
      isWinner: v.variantId === analysis.winner,
    })),
  };
}

/**
 * Detect bias in job descriptions or other text content
 */
export async function detectBias(text: string, context: "job_description" | "assessment" | "email"): Promise<BiasDetectionResult> {
  const contextDescriptions = {
    job_description: "job posting or job description",
    assessment: "candidate assessment or evaluation",
    email: "recruitment email or communication",
  };

  const prompt = `You are a diversity and inclusion expert analyzing text for potential bias in hiring.

CONTEXT: ${contextDescriptions[context]}
TEXT TO ANALYZE:
"""
${text}
"""

Analyze this text for potential bias including:
- Gender bias (gendered language, stereotypes)
- Age bias (age-related requirements or preferences)
- Racial/ethnic bias (cultural assumptions, coded language)
- Disability bias (unnecessary physical requirements)
- Other forms of bias (socioeconomic, educational elitism, etc.)

For each type of bias found:
1. Identify the bias type
2. Rate severity (low/medium/high)
3. Provide specific examples from the text
4. Suggest alternative phrasing

Also provide:
- Overall bias score (0-100, where 0 is no bias)
- General recommendations for improvement`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are a diversity and inclusion expert specializing in bias detection in hiring practices. Be thorough but fair in your analysis.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "bias_detection",
        strict: true,
        schema: {
          type: "object",
          properties: {
            hasBias: { type: "boolean" },
            biasTypes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: {
                    type: "string",
                    enum: ["gender", "age", "race", "disability", "other"],
                  },
                  severity: {
                    type: "string",
                    enum: ["low", "medium", "high"],
                  },
                  examples: {
                    type: "array",
                    items: { type: "string" },
                  },
                  suggestions: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["type", "severity", "examples", "suggestions"],
                additionalProperties: false,
              },
            },
            overallScore: { type: "number" },
            recommendations: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["hasBias", "biasTypes", "overallScore", "recommendations"],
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
 * Generate entity extraction from text
 */
export async function extractEntities(text: string): Promise<{
  skills: string[];
  certifications: string[];
  locations: string[];
  organizations: string[];
  technologies: string[];
}> {
  const prompt = `Extract structured information from the following text related to radiation oncology and healthcare recruitment:

TEXT:
"""
${text}
"""

Extract:
1. Skills (technical and soft skills)
2. Certifications (professional certifications, licenses)
3. Locations (cities, states, countries)
4. Organizations (hospitals, universities, companies)
5. Technologies (software, equipment, treatment modalities)

Return only items explicitly mentioned in the text.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an information extraction expert specializing in healthcare and radiation oncology. Extract only explicitly mentioned entities.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "entity_extraction",
        strict: true,
        schema: {
          type: "object",
          properties: {
            skills: {
              type: "array",
              items: { type: "string" },
            },
            certifications: {
              type: "array",
              items: { type: "string" },
            },
            locations: {
              type: "array",
              items: { type: "string" },
            },
            organizations: {
              type: "array",
              items: { type: "string" },
            },
            technologies: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["skills", "certifications", "locations", "organizations", "technologies"],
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
 * Perform sentiment analysis on text
 */
export async function analyzeSentiment(text: string): Promise<{
  sentiment: "positive" | "negative" | "neutral";
  score: number;
  confidence: number;
  aspects: Array<{
    aspect: string;
    sentiment: "positive" | "negative" | "neutral";
    mentions: string[];
  }>;
}> {
  const prompt = `Analyze the sentiment of the following text:

TEXT:
"""
${text}
"""

Provide:
1. Overall sentiment (positive/negative/neutral)
2. Sentiment score (-100 to +100)
3. Confidence level (0-100)
4. Aspect-based sentiment (identify specific aspects mentioned and their sentiment)

Example aspects for recruitment context:
- Work environment
- Compensation
- Career growth
- Company culture
- Job requirements
- Benefits`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are a sentiment analysis expert. Provide nuanced, aspect-based sentiment analysis.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "sentiment_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            sentiment: {
              type: "string",
              enum: ["positive", "negative", "neutral"],
            },
            score: { type: "number" },
            confidence: { type: "number" },
            aspects: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  aspect: { type: "string" },
                  sentiment: {
                    type: "string",
                    enum: ["positive", "negative", "neutral"],
                  },
                  mentions: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["aspect", "sentiment", "mentions"],
                additionalProperties: false,
              },
            },
          },
          required: ["sentiment", "score", "confidence", "aspects"],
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
