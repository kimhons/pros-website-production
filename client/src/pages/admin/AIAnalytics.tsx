import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  FileText,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";

export default function AIAnalytics() {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "quarter" | "year">("month");
  const [nlQuery, setNlQuery] = useState("");
  const [trends, setTrends] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [queryResult, setQueryResult] = useState<any>(null);
  const [weeklyReport, setWeeklyReport] = useState<any>(null);

  const trendsMutation = trpc.adminAI.predictHiringTrends.useMutation({
    onSuccess: (data) => {
      setTrends(data);
      toast.success("Trends predicted successfully!");
    },
    onError: (error) => {
      toast.error("Failed to predict trends: " + error.message);
    },
  });

  const insightsMutation = trpc.adminAI.generateInsights.useMutation({
    onSuccess: (data) => {
      setInsights(data);
      toast.success(`Generated ${data.length} insights!`);
    },
    onError: (error) => {
      toast.error("Failed to generate insights: " + error.message);
    },
  });

  const queryMutation = trpc.adminAI.naturalLanguageQuery.useMutation({
    onSuccess: (data) => {
      setQueryResult(data);
      toast.success("Query processed!");
    },
    onError: (error) => {
      toast.error("Failed to process query: " + error.message);
    },
  });

  const reportMutation = trpc.adminAI.generateWeeklySummary.useMutation({
    onSuccess: (data) => {
      setWeeklyReport(data);
      toast.success("Weekly report generated!");
    },
    onError: (error) => {
      toast.error("Failed to generate report: " + error.message);
    },
  });

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "increasing":
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case "decreasing":
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      default:
        return <Minus className="h-5 w-5 text-gray-600" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "performance":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case "anomaly":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case "opportunity":
        return <Sparkles className="h-5 w-5 text-blue-600" />;
      case "risk":
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy-900 mb-2">AI Analytics Dashboard</h1>
          <p className="text-gray-600">
            Predictive analytics, automated insights, and natural language queries powered by AI
          </p>
        </div>

        <Tabs defaultValue="trends" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="trends">Predictive Trends</TabsTrigger>
            <TabsTrigger value="insights">Automated Insights</TabsTrigger>
            <TabsTrigger value="query">Natural Language Query</TabsTrigger>
            <TabsTrigger value="report">Weekly Report</TabsTrigger>
          </TabsList>

          {/* Predictive Trends Tab */}
          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hiring Trend Predictions</CardTitle>
                <CardDescription>
                  AI-powered predictions for future hiring metrics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <Label>Time Range</Label>
                    <Select value={timeRange} onValueChange={(v: any) => setTimeRange(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="week">Next Week</SelectItem>
                        <SelectItem value="month">Next Month</SelectItem>
                        <SelectItem value="quarter">Next Quarter</SelectItem>
                        <SelectItem value="year">Next Year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={() => trendsMutation.mutate({ timeRange })}
                    disabled={trendsMutation.isPending}
                  >
                    {trendsMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Predict Trends
                      </>
                    )}
                  </Button>
                </div>

                {trends.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    {trends.map((trend, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{trend.metric}</CardTitle>
                            {getTrendIcon(trend.trend)}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-500">Current</p>
                              <p className="text-2xl font-bold">{trend.currentValue}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Predicted</p>
                              <p className="text-2xl font-bold text-blue-600">
                                {trend.predictedValue}
                              </p>
                            </div>
                          </div>

                          <div>
                            <p className="text-sm font-semibold mb-1">
                              Confidence: {trend.confidence}%
                            </p>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${trend.confidence}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <p className="text-sm font-semibold mb-2">Insights:</p>
                            <ul className="space-y-1">
                              {trend.insights.map((insight: string, i: number) => (
                                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                                  <span className="text-blue-600 mt-1">•</span>
                                  <span>{insight}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <p className="text-sm font-semibold mb-2">Recommendations:</p>
                            <ul className="space-y-1">
                              {trend.recommendations.map((rec: string, i: number) => (
                                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                                  <span className="text-green-600 mt-1">✓</span>
                                  <span>{rec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Automated Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Automated Platform Insights</CardTitle>
                <CardDescription>
                  AI-generated insights about platform performance and opportunities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => insightsMutation.mutate()}
                  disabled={insightsMutation.isPending}
                  className="mb-6"
                >
                  {insightsMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Insights...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Insights
                    </>
                  )}
                </Button>

                {insights.length > 0 && (
                  <div className="space-y-4">
                    {insights.map((insight, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1">
                              {getCategoryIcon(insight.category)}
                              <div>
                                <CardTitle className="text-lg">{insight.title}</CardTitle>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge className={getSeverityColor(insight.severity)}>
                                    {insight.severity}
                                  </Badge>
                                  <Badge variant="outline">{insight.category}</Badge>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-gray-700">{insight.description}</p>

                          <div>
                            <p className="text-sm font-semibold mb-2">Action Items:</p>
                            <ul className="space-y-1">
                              {insight.actionItems.map((action: string, i: number) => (
                                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                                  <span className="text-blue-600 mt-1">→</span>
                                  <span>{action}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <p className="text-sm font-semibold mb-2">Affected Metrics:</p>
                            <div className="flex flex-wrap gap-2">
                              {insight.affectedMetrics.map((metric: string, i: number) => (
                                <Badge key={i} variant="outline">
                                  {metric}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Natural Language Query Tab */}
          <TabsContent value="query" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Natural Language Query Interface</CardTitle>
                <CardDescription>
                  Ask questions about your platform data in plain English
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="nlQuery">Ask a Question</Label>
                    <Input
                      id="nlQuery"
                      value={nlQuery}
                      onChange={(e) => setNlQuery(e.target.value)}
                      placeholder="e.g., How many applications did we receive last month?"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && nlQuery.trim()) {
                          queryMutation.mutate({ query: nlQuery });
                        }
                      }}
                    />
                  </div>
                  <Button
                    onClick={() => queryMutation.mutate({ query: nlQuery })}
                    disabled={queryMutation.isPending || !nlQuery.trim()}
                    className="mt-auto"
                  >
                    {queryMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Ask
                      </>
                    )}
                  </Button>
                </div>

                <div className="text-sm text-gray-500">
                  <p className="font-semibold mb-1">Example questions:</p>
                  <ul className="space-y-1">
                    <li>• "What's our average match score?"</li>
                    <li>• "Which jobs have the highest conversion rates?"</li>
                    <li>• "How many new users registered this week?"</li>
                    <li>• "Show me candidate satisfaction trends"</li>
                  </ul>
                </div>

                {queryResult && (
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle className="text-lg">Query Result</CardTitle>
                      <CardDescription>{queryResult.interpretation}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-sm font-semibold mb-2">Answer:</p>
                        <p className="text-gray-700">{queryResult.summary}</p>
                      </div>

                      <div>
                        <p className="text-sm font-semibold mb-2">Data:</p>
                        <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-auto">
                          {JSON.stringify(queryResult.data, null, 2)}
                        </pre>
                      </div>

                      <Badge>{queryResult.visualization} visualization recommended</Badge>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Weekly Report Tab */}
          <TabsContent value="report" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Automated Weekly Summary Report</CardTitle>
                <CardDescription>
                  AI-generated executive summary of platform performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => reportMutation.mutate()}
                  disabled={reportMutation.isPending}
                  className="mb-6"
                >
                  {reportMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Report...
                    </>
                  ) : (
                    <>
                      <FileText className="mr-2 h-4 w-4" />
                      Generate Weekly Report
                    </>
                  )}
                </Button>

                {weeklyReport && (
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Executive Summary</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-700">{weeklyReport.summary}</p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Key Metrics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {weeklyReport.keyMetrics.map((metric: any, index: number) => (
                            <div key={index} className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm text-gray-500">{metric.label}</p>
                              <p className="text-2xl font-bold mt-1">{metric.value}</p>
                              <p className="text-sm text-green-600 mt-1">{metric.change}</p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                          Highlights
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {weeklyReport.highlights.map((highlight: string, index: number) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="text-green-600 mt-1">✓</span>
                              <span className="text-gray-700">{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-yellow-600" />
                          Concerns
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {weeklyReport.concerns.map((concern: string, index: number) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="text-yellow-600 mt-1">!</span>
                              <span className="text-gray-700">{concern}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Sparkles className="h-5 w-5 text-blue-600" />
                          Recommendations
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {weeklyReport.recommendations.map((rec: string, index: number) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="text-blue-600 mt-1">→</span>
                              <span className="text-gray-700">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
