import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Activity, Target, Zap, Award } from "lucide-react";
import { WeeklyReportSettings } from "@/components/WeeklyReportSettings";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function ImportAnalytics() {
  const [selectedSourceId, setSelectedSourceId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d");

  // Calculate date range
  const { startDate, endDate } = useMemo(() => {
    const end = new Date();
    const start = new Date();
    
    switch (dateRange) {
      case "7d":
        start.setDate(start.getDate() - 7);
        break;
      case "30d":
        start.setDate(start.getDate() - 30);
        break;
      case "90d":
        start.setDate(start.getDate() - 90);
        break;
    }
    
    return { startDate: start, endDate: end };
  }, [dateRange]);

  const { data: sources, isLoading: sourcesLoading } = trpc.jobImport.getSources.useQuery();
  
  const { data: analytics, isLoading: analyticsLoading } = trpc.jobImport.getAnalytics.useQuery(
    {
      sourceId: selectedSourceId!,
      startDate,
      endDate,
    },
    { enabled: !!selectedSourceId }
  );

  const { data: topSources, isLoading: topSourcesLoading } = trpc.jobImport.getTopSources.useQuery({
    startDate,
    endDate,
    limit: 5,
  });

  const { data: ruleEffectiveness, isLoading: ruleEffectivenessLoading } = trpc.jobImport.getRuleEffectiveness.useQuery({
    startDate,
    endDate,
  });

  // Auto-select first source if none selected
  if (!selectedSourceId && sources && sources.length > 0) {
    setSelectedSourceId(sources[0].id);
  }

  const selectedSource = sources?.find(s => s.id === selectedSourceId);

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Weekly Report Settings */}
      <WeeklyReportSettings />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Import Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track job import performance and optimize your import pipeline
          </p>
        </div>

        <div className="flex gap-4">
          <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={selectedSourceId?.toString() || ""}
            onValueChange={(value) => setSelectedSourceId(parseInt(value))}
          >
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="Select import source" />
            </SelectTrigger>
            <SelectContent>
              {sources?.map((source) => (
                <SelectItem key={source.id} value={source.id.toString()}>
                  {source.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Top Sources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Top Performing Sources
          </CardTitle>
          <CardDescription>
            Sources ranked by total jobs imported in the selected period
          </CardDescription>
        </CardHeader>
        <CardContent>
          {topSourcesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : topSources && topSources.length > 0 ? (
            <div className="space-y-3">
              {topSources.map((source, index) => (
                <div
                  key={source.sourceId}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold">
                      #{index + 1}
                    </div>
                    <div>
                      <h4 className="font-semibold">{source.sourceName}</h4>
                      <p className="text-sm text-muted-foreground">
                        {source.totalImported} imported · {source.totalUpdated} updated
                      </p>
                    </div>
                  </div>
                  <Badge variant={source.successRate >= 90 ? "default" : source.successRate >= 70 ? "secondary" : "destructive"}>
                    {source.successRate}% success rate
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No data available</p>
          )}
        </CardContent>
      </Card>

      {/* Source-Specific Analytics */}
      {selectedSource && analytics && (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Jobs Imported
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{analytics.totalJobsImported}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {analytics.totalJobsUpdated} updated
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Duplicate Detection Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{analytics.duplicateDetectionRate}%</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  {analytics.duplicateDetectionRate > 50 ? (
                    <>
                      <TrendingUp className="h-3 w-3 text-green-600" />
                      <span className="text-green-600">Excellent filtering</span>
                    </>
                  ) : (
                    <>
                      <Activity className="h-3 w-3" />
                      <span>Normal range</span>
                    </>
                  )}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Sync Success Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{analytics.syncSuccessRate}%</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  {analytics.syncSuccessRate >= 90 ? (
                    <>
                      <TrendingUp className="h-3 w-3 text-green-600" />
                      <span className="text-green-600">Highly reliable</span>
                    </>
                  ) : analytics.syncSuccessRate >= 70 ? (
                    <>
                      <Activity className="h-3 w-3 text-yellow-600" />
                      <span className="text-yellow-600">Needs attention</span>
                    </>
                  ) : (
                    <>
                      <TrendingDown className="h-3 w-3 text-red-600" />
                      <span className="text-red-600">Critical issues</span>
                    </>
                  )}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Avg Rules Applied
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{analytics.avgRulesPerSync}</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  per sync operation
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Daily Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Import Trend</CardTitle>
              <CardDescription>Daily job import activity for {selectedSource.name}</CardDescription>
            </CardHeader>
            <CardContent>
              {analytics.dailyMetrics.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics.dailyMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="jobsImported"
                      stroke="#16a34a"
                      name="Imported"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="jobsUpdated"
                      stroke="#2563eb"
                      name="Updated"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="jobsSkipped"
                      stroke="#dc2626"
                      name="Skipped"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-8">No data available</p>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Mapping Rule Effectiveness */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Mapping Rule Effectiveness
          </CardTitle>
          <CardDescription>
            Track how mapping rules are being applied across all imports
          </CardDescription>
        </CardHeader>
        <CardContent>
          {ruleEffectivenessLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : ruleEffectiveness ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border bg-card">
                  <div className="text-2xl font-bold">{ruleEffectiveness.totalRulesApplied}</div>
                  <p className="text-sm text-muted-foreground">Total Rules Applied</p>
                </div>
                <div className="p-4 rounded-lg border bg-card">
                  <div className="text-2xl font-bold">{ruleEffectiveness.avgRulesPerJob}</div>
                  <p className="text-sm text-muted-foreground">Avg Rules Per Job</p>
                </div>
              </div>

              {ruleEffectiveness.ruleApplicationTrend.length > 0 && (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={ruleEffectiveness.ruleApplicationTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <Legend />
                    <Bar dataKey="rulesApplied" fill="#f59e0b" name="Rules Applied" />
                    <Bar dataKey="jobsProcessed" fill="#8b5cf6" name="Jobs Processed" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No data available</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
