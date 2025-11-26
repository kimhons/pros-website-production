import { invokeLLM } from "../_core/llm";

/**
 * AI Analytics Service
 * Provides predictive analytics, automated insights, and natural language query capabilities
 */

export interface HiringTrendPrediction {
  metric: string;
  currentValue: number;
  predictedValue: number;
  trend: "increasing" | "decreasing" | "stable";
  confidence: number;
  insights: string[];
  recommendations: string[];
}

export interface AutomatedInsight {
  category: "performance" | "anomaly" | "opportunity" | "risk";
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  actionItems: string[];
  affectedMetrics: string[];
}

export interface NLQueryResult {
  query: string;
  interpretation: string;
  data: any;
  visualization: "table" | "chart" | "metric" | "text";
  summary: string;
}

/**
 * Analyze hiring data and predict future trends
 */
export async function predictHiringTrends(data: {
  applications: Array<{ createdAt: Date; status: string }>;
  jobs: Array<{ createdAt: Date; isActive: number }>;
  timeRange: "week" | "month" | "quarter" | "year";
}): Promise<HiringTrendPrediction[]> {
  // Calculate current metrics
  const now = new Date();
  const timeRangeMs = {
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
    quarter: 90 * 24 * 60 * 60 * 1000,
    year: 365 * 24 * 60 * 60 * 1000,
  }[data.timeRange];

  const recentApplications = data.applications.filter(
    (app) => now.getTime() - new Date(app.createdAt).getTime() < timeRangeMs
  );
  const recentJobs = data.jobs.filter(
    (job) => now.getTime() - new Date(job.createdAt).getTime() < timeRangeMs
  );

  const applicationRate = recentApplications.length;
  const jobPostingRate = recentJobs.length;
  const activeJobs = data.jobs.filter((j) => j.isActive === 1).length;
  const acceptedApplications = recentApplications.filter((a) => a.status === "accepted").length;
  const conversionRate = applicationRate > 0 ? (acceptedApplications / applicationRate) * 100 : 0;

  const prompt = `You are a data analyst specializing in recruitment analytics. Analyze the following hiring data and predict future trends.

TIME RANGE: ${data.timeRange}
CURRENT METRICS:
- Application Rate: ${applicationRate} applications in the last ${data.timeRange}
- Job Posting Rate: ${jobPostingRate} jobs posted in the last ${data.timeRange}
- Active Jobs: ${activeJobs} currently active
- Accepted Applications: ${acceptedApplications}
- Conversion Rate: ${conversionRate.toFixed(1)}%

Provide predictions for the next ${data.timeRange} for these metrics:
1. Application Rate
2. Job Posting Rate
3. Conversion Rate
4. Time to Fill (average days)

For each metric, provide:
- Current value
- Predicted value
- Trend (increasing/decreasing/stable)
- Confidence level (0-100)
- 2-3 insights explaining the prediction
- 2-3 actionable recommendations

Base predictions on current trends, seasonal patterns, and industry standards for healthcare staffing.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are a data analyst specializing in recruitment analytics and predictive modeling. Provide data-driven predictions with actionable insights.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "hiring_trends",
        strict: true,
        schema: {
          type: "object",
          properties: {
            predictions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  metric: { type: "string" },
                  currentValue: { type: "number" },
                  predictedValue: { type: "number" },
                  trend: {
                    type: "string",
                    enum: ["increasing", "decreasing", "stable"],
                  },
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
                required: [
                  "metric",
                  "currentValue",
                  "predictedValue",
                  "trend",
                  "confidence",
                  "insights",
                  "recommendations",
                ],
                additionalProperties: false,
              },
            },
          },
          required: ["predictions"],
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
  return result.predictions;
}

/**
 * Generate automated insights from platform data
 */
export async function generateAutomatedInsights(data: {
  applications: Array<{ status: string; createdAt: Date; jobId: number }>;
  jobs: Array<{ id: number; title: string; views?: number }>;
  matches: Array<{ matchScore: number; jobId: number }>;
  feedback: Array<{ isPositive: number; feedbackType: string }>;
}): Promise<AutomatedInsight[]> {
  // Calculate key metrics for analysis
  const totalApplications = data.applications.length;
  const applicationsByStatus = data.applications.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const avgMatchScore =
    data.matches.length > 0
      ? data.matches.reduce((sum, m) => sum + m.matchScore, 0) / data.matches.length
      : 0;

  const positiveFeedback = data.feedback.filter((f) => f.isPositive === 1).length;
  const feedbackRate =
    data.feedback.length > 0 ? (positiveFeedback / data.feedback.length) * 100 : 0;

  const jobPerformance = data.jobs.map((job) => {
    const jobApps = data.applications.filter((a) => a.jobId === job.id).length;
    const jobMatches = data.matches.filter((m) => m.jobId === job.id);
    const avgJobMatchScore =
      jobMatches.length > 0
        ? jobMatches.reduce((sum, m) => sum + m.matchScore, 0) / jobMatches.length
        : 0;

    return {
      jobId: job.id,
      title: job.title,
      applications: jobApps,
      views: job.views || 0,
      conversionRate: job.views ? (jobApps / job.views) * 100 : 0,
      avgMatchScore: avgJobMatchScore,
    };
  });

  const prompt = `You are an AI analytics expert for a recruitment platform. Analyze the following data and generate actionable insights.

PLATFORM METRICS:
- Total Applications: ${totalApplications}
- Applications by Status: ${JSON.stringify(applicationsByStatus)}
- Average Match Score: ${avgMatchScore.toFixed(1)}%
- Positive Feedback Rate: ${feedbackRate.toFixed(1)}%
- Top Performing Jobs: ${jobPerformance.slice(0, 3).map((j) => `${j.title} (${j.applications} apps, ${j.conversionRate.toFixed(1)}% conversion)`).join(", ")}
- Underperforming Jobs: ${jobPerformance.slice(-3).map((j) => `${j.title} (${j.applications} apps, ${j.conversionRate.toFixed(1)}% conversion)`).join(", ")}

Generate 5-8 automated insights covering:
- Performance trends (what's working well)
- Anomalies (unusual patterns that need attention)
- Opportunities (areas for improvement)
- Risks (potential problems to address)

For each insight provide:
- Category (performance/anomaly/opportunity/risk)
- Title (concise summary)
- Description (2-3 sentences explaining the insight)
- Severity (low/medium/high/critical)
- 2-4 specific action items
- Affected metrics (list of relevant metrics)`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an AI analytics expert specializing in recruitment platforms. Generate actionable, data-driven insights.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "automated_insights",
        strict: true,
        schema: {
          type: "object",
          properties: {
            insights: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: {
                    type: "string",
                    enum: ["performance", "anomaly", "opportunity", "risk"],
                  },
                  title: { type: "string" },
                  description: { type: "string" },
                  severity: {
                    type: "string",
                    enum: ["low", "medium", "high", "critical"],
                  },
                  actionItems: {
                    type: "array",
                    items: { type: "string" },
                  },
                  affectedMetrics: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: [
                  "category",
                  "title",
                  "description",
                  "severity",
                  "actionItems",
                  "affectedMetrics",
                ],
                additionalProperties: false,
              },
            },
          },
          required: ["insights"],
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
  return result.insights;
}

/**
 * Process natural language queries about platform data
 */
export async function processNaturalLanguageQuery(
  query: string,
  availableData: {
    applications: any[];
    jobs: any[];
    users: any[];
    matches: any[];
    assessments: any[];
  }
): Promise<NLQueryResult> {
  const prompt = `You are a data analyst assistant for a recruitment platform. A user has asked the following question:

"${query}"

AVAILABLE DATA SUMMARY:
- Applications: ${availableData.applications.length} total
- Jobs: ${availableData.jobs.length} total
- Users: ${availableData.users.length} total
- Matches: ${availableData.matches.length} total
- Assessments: ${availableData.assessments.length} total

Interpret the query and provide:
1. Interpretation: Rephrase the query to confirm understanding
2. Data: Relevant statistics or findings (as JSON object)
3. Visualization: Best way to display results (table/chart/metric/text)
4. Summary: 2-3 sentence answer to the query

Examples of queries you might receive:
- "How many applications did we receive last month?"
- "What's our average match score?"
- "Which jobs have the highest conversion rates?"
- "Show me candidate satisfaction trends"

Provide specific numbers and insights based on the available data.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are a data analyst assistant specializing in recruitment analytics. Interpret natural language queries and provide clear, data-driven answers.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "nl_query_result",
        strict: true,
        schema: {
          type: "object",
          properties: {
            interpretation: { type: "string" },
            data: { type: "object" },
            visualization: {
              type: "string",
              enum: ["table", "chart", "metric", "text"],
            },
            summary: { type: "string" },
          },
          required: ["interpretation", "data", "visualization", "summary"],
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
    query,
    ...result,
  };
}

/**
 * Generate automated weekly summary report
 */
export async function generateWeeklySummaryReport(data: {
  applications: Array<{ createdAt: Date; status: string }>;
  jobs: Array<{ createdAt: Date; isActive: number }>;
  users: Array<{ createdAt: Date }>;
  matches: Array<{ matchScore: number }>;
  assessments: Array<{ overallScore: number; completedAt: Date | null }>;
}): Promise<{
  summary: string;
  keyMetrics: Array<{ label: string; value: string; change: string }>;
  highlights: string[];
  concerns: string[];
  recommendations: string[];
}> {
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Calculate weekly metrics
  const weeklyApplications = data.applications.filter(
    (app) => new Date(app.createdAt) >= oneWeekAgo
  ).length;
  const weeklyJobs = data.jobs.filter((job) => new Date(job.createdAt) >= oneWeekAgo).length;
  const weeklyUsers = data.users.filter((user) => new Date(user.createdAt) >= oneWeekAgo).length;
  const weeklyAssessments = data.assessments.filter(
    (a) => a.completedAt && new Date(a.completedAt) >= oneWeekAgo
  ).length;

  const avgMatchScore =
    data.matches.length > 0
      ? data.matches.reduce((sum, m) => sum + m.matchScore, 0) / data.matches.length
      : 0;

  const prompt = `You are generating an automated weekly summary report for a recruitment platform. Analyze the following data and create a comprehensive report.

WEEKLY METRICS:
- New Applications: ${weeklyApplications}
- New Job Postings: ${weeklyJobs}
- New User Registrations: ${weeklyUsers}
- Assessments Completed: ${weeklyAssessments}
- Average Match Score: ${avgMatchScore.toFixed(1)}%
- Active Jobs: ${data.jobs.filter((j) => j.isActive === 1).length}

Generate a report with:
1. Executive Summary (2-3 sentences overview)
2. Key Metrics (4-6 important metrics with values and percentage changes)
3. Highlights (3-5 positive achievements this week)
4. Concerns (2-3 areas needing attention)
5. Recommendations (3-5 actionable next steps)

Make it professional, concise, and actionable for executive leadership.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an executive report writer specializing in recruitment analytics. Create clear, actionable weekly summaries.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "weekly_report",
        strict: true,
        schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            keyMetrics: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  label: { type: "string" },
                  value: { type: "string" },
                  change: { type: "string" },
                },
                required: ["label", "value", "change"],
                additionalProperties: false,
              },
            },
            highlights: {
              type: "array",
              items: { type: "string" },
            },
            concerns: {
              type: "array",
              items: { type: "string" },
            },
            recommendations: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["summary", "keyMetrics", "highlights", "concerns", "recommendations"],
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
