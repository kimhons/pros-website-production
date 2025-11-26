import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import {
  BarChart3,
  TrendingUp,
  Users,
  Clock,
  Sparkles,
  Loader2,
  Target,
  Award,
} from "lucide-react";

export default function ComparisonAnalytics() {
  const { data: analytics, isLoading } = trpc.employer.getComparisonAnalytics.useQuery();

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Analytics Data</h3>
            <p className="text-gray-600">
              Start comparing candidates to see analytics and insights.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-blue-600" />
          Comparison Analytics
        </h1>
        <p className="text-gray-600">
          Insights into your candidate evaluation patterns and hiring success
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Comparisons</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{analytics.totalComparisons}</span>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Avg. Time to Hire</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{analytics.avgTimeToHire}</span>
              <Clock className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-xs text-gray-500 mt-1">days from comparison</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Success Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{analytics.successRate}%</span>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
            <p className="text-xs text-gray-500 mt-1">compared → hired</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Top Performer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold truncate">{analytics.topPerformer || "N/A"}</span>
              <Award className="h-8 w-8 text-yellow-600" />
            </div>
            <p className="text-xs text-gray-500 mt-1">most hired from comparisons</p>
          </CardContent>
        </Card>
      </div>

      {/* Most Frequently Compared Candidates */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Most Frequently Compared Candidates
          </CardTitle>
          <CardDescription>
            Candidates who appear most often in your comparisons
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.frequentCandidates.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No comparison data available yet
            </p>
          ) : (
            <div className="space-y-3">
              {analytics.frequentCandidates.map((candidate: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full font-bold">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-semibold">{candidate.name}</p>
                      <p className="text-sm text-gray-600">{candidate.jobTitle}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      {candidate.count} comparisons
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Comparison Activity Timeline */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Comparison Activity Timeline
          </CardTitle>
          <CardDescription>
            Your comparison activity over the past 30 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.activityTimeline.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              No activity data available
            </p>
          ) : (
            <div className="space-y-2">
              {analytics.activityTimeline.map((day: any, idx: number) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 w-24">{day.date}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                    <div
                      className="bg-blue-500 h-full rounded-full flex items-center justify-end pr-3"
                      style={{ width: `${Math.min((day.count / Math.max(...analytics.activityTimeline.map((d: any) => d.count))) * 100, 100)}%` }}
                    >
                      <span className="text-xs font-semibold text-white">{day.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI-Generated Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            AI-Generated Insights
          </CardTitle>
          <CardDescription>
            Personalized recommendations based on your hiring patterns
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!analytics.aiInsights || analytics.aiInsights.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">
              Not enough data to generate insights yet
            </p>
          ) : (
            <div className="space-y-4">
              {analytics.aiInsights.map((insight: string, idx: number) => (
                <div key={idx} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-800">{insight}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
