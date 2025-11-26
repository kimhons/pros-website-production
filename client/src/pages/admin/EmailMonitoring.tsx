import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Mail, CheckCircle, XCircle, Clock, Filter, TrendingUp, BarChart3, PieChart } from "lucide-react";
import { toast } from "sonner";
import { LineChart, Line, BarChart, Bar, PieChart as RechartsPie, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

/**
 * Email Monitoring Dashboard for Admins
 * Shows email delivery statistics, notification logs, and troubleshooting tools
 */
export default function EmailMonitoring() {
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "week" | "month">("week");
  const [typeFilter, setTypeFilter] = useState<"all" | "weekly_digest" | "admin_alert" | "instant_match">("all");
  const [trendFilter, setTrendFilter] = useState<"week" | "month" | "year">("month");

  // Fetch notification logs
  const { data: logs, isLoading: logsLoading } = trpc.admin.getNotificationLogs.useQuery({
    dateFilter,
    typeFilter: typeFilter === "all" ? undefined : typeFilter,
  });

  // Fetch email statistics
  const { data: stats, isLoading: statsLoading } = trpc.admin.getEmailStatistics.useQuery({
    dateFilter,
  });

  // Fetch chart data
  const { data: trends } = trpc.admin.getEmailTrends.useQuery({ dateFilter: trendFilter });
  const { data: activityPattern } = trpc.admin.getEmailActivityPattern.useQuery();
  const { data: ctrStats } = trpc.admin.getClickThroughStats.useQuery();
  const { data: topClickedJobs } = trpc.admin.getTopClickedJobs.useQuery({ limit: 10 });

  const sendTestDigestMutation = trpc.admin.sendTestWeeklyDigests.useMutation({
    onSuccess: (result: { sent: number; failed: number }) => {
      toast.success(`Test digests sent: ${result.sent} successful, ${result.failed} failed`);
    },
    onError: (error: { message: string }) => {
      toast.error(`Failed to send test digests: ${error.message}`);
    },
  });

  // Prepare pie chart data
  const pieData = [
    { name: 'Weekly Digests', value: stats?.weeklyDigests || 0, color: '#3b82f6' },
    { name: 'Admin Alerts', value: stats?.adminAlerts || 0, color: '#10b981' },
    { name: 'Instant Matches', value: stats?.instantMatches || 0, color: '#8b5cf6' },
  ].filter(item => item.value > 0);

  if (logsLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Email Monitoring Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Track email delivery, view notification logs, and troubleshoot issues
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Sent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <span className="text-3xl font-bold">{stats?.totalSent || 0}</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {dateFilter === "today" ? "Today" : dateFilter === "week" ? "This week" : dateFilter === "month" ? "This month" : "All time"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Successful</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-3xl font-bold text-green-600">{stats?.successful || 0}</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {stats?.totalSent ? `${((stats.successful / stats.totalSent) * 100).toFixed(1)}% success rate` : "N/A"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Failed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <span className="text-3xl font-bold text-red-600">{stats?.failed || 0}</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {stats?.totalSent ? `${((stats.failed / stats.totalSent) * 100).toFixed(1)}% failure rate` : "N/A"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              <span className="text-3xl font-bold text-yellow-600">{stats?.pending || 0}</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Scheduled or queued
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Email Type Breakdown */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Email Type Breakdown</CardTitle>
          <CardDescription>Distribution of email types sent</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Weekly Digests</span>
                <span className="text-2xl font-bold text-blue-600">{stats?.weeklyDigests || 0}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Scheduled Sunday emails</p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Admin Alerts</span>
                <span className="text-2xl font-bold text-green-600">{stats?.adminAlerts || 0}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">High-match candidate notifications</p>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Instant Matches</span>
                <span className="text-2xl font-bold text-purple-600">{stats?.instantMatches || 0}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Real-time job notifications</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Charts */}
      <div className="grid gap-6 mb-8 md:grid-cols-2">
        {/* Email Trends Over Time */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <CardTitle>Email Delivery Trends</CardTitle>
              </div>
              <div className="flex gap-2">
                {["week", "month", "year"].map((filter) => (
                  <Button
                    key={filter}
                    variant={trendFilter === filter ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTrendFilter(filter as "week" | "month" | "year")}
                  >
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
            <CardDescription>Daily email volume over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trends || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" name="Total Emails" strokeWidth={2} />
                <Line type="monotone" dataKey="weeklyDigest" stroke="#10b981" name="Weekly Digests" strokeWidth={2} />
                <Line type="monotone" dataKey="adminAlert" stroke="#f59e0b" name="Admin Alerts" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Email Type Distribution */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-purple-600" />
              <CardTitle>Email Type Distribution</CardTitle>
            </div>
            <CardDescription>Breakdown by email category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPie>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPie>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Hourly Activity Pattern */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-green-600" />
            <CardTitle>Hourly Activity Pattern</CardTitle>
          </div>
          <CardDescription>Email sending activity by hour of day</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={activityPattern || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" name="Emails Sent" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Click-Through Rate Metrics */}
      <div className="grid gap-6 mb-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <CardTitle>Click-Through Rate (CTR)</CardTitle>
            </div>
            <CardDescription>Email engagement metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Overall CTR</p>
                  <p className="text-3xl font-bold text-blue-600">{ctrStats?.ctr || 0}%</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Total Clicks</p>
                  <p className="text-2xl font-semibold text-gray-900">{ctrStats?.totalClicks || 0}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">CTR by Email Type:</p>
                {ctrStats?.byEmailType.map((type) => (
                  <div key={type.emailType} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700 capitalize">{type.emailType.replace('_', ' ')}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-gray-500">{type.clicks}/{type.sent}</span>
                      <span className="text-sm font-semibold text-gray-900">{type.ctr.toFixed(2)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-green-600" />
              <CardTitle>Top Clicked Jobs</CardTitle>
            </div>
            <CardDescription>Most engaging job postings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topClickedJobs && topClickedJobs.length > 0 ? (
                topClickedJobs.map((job, index) => (
                  <div key={job.jobId} className="flex items-center gap-3 p-3 bg-gray-50 rounded hover:bg-gray-100 transition-colors">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{job.jobTitle}</p>
                      <p className="text-xs text-gray-500">{job.department} • {job.location}</p>
                    </div>
                    <div className="flex-shrink-0">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {job.clickCount} clicks
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No click data available yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Filters & Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-center">
            {/* Date Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Date:</span>
              <div className="flex gap-2">
                {["all", "today", "week", "month"].map((filter) => (
                  <Button
                    key={filter}
                    variant={dateFilter === filter ? "default" : "outline"}
                    size="sm"
                    onClick={() => setDateFilter(filter as typeof dateFilter)}
                  >
                    {filter === "all" ? "All Time" : filter === "today" ? "Today" : filter === "week" ? "This Week" : "This Month"}
                  </Button>
                ))}
              </div>
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Type:</span>
              <div className="flex gap-2">
                {["all", "weekly_digest", "admin_alert", "instant_match"].map((filter) => (
                  <Button
                    key={filter}
                    variant={typeFilter === filter ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTypeFilter(filter as typeof typeFilter)}
                  >
                    {filter === "all" ? "All" : filter === "weekly_digest" ? "Digest" : filter === "admin_alert" ? "Alert" : "Instant"}
                  </Button>
                ))}
              </div>
            </div>

            {/* Test Action */}
            <div className="ml-auto">
              <Button
                onClick={() => sendTestDigestMutation.mutate()}
                disabled={sendTestDigestMutation.isPending}
                variant="outline"
              >
                {sendTestDigestMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Send Test Digests
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Log</CardTitle>
          <CardDescription>
            Recent email notifications sent to candidates and admins
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!logs || logs.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No email notifications found</p>
              <p className="text-sm text-gray-400 mt-1">
                Notifications will appear here once emails are sent
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date & Time</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Recipient</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Jobs</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log: any) => (
                    <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {new Date(log.sentAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          log.type === 'weekly_digest' ? 'bg-blue-100 text-blue-800' :
                          log.type === 'admin_alert' ? 'bg-green-100 text-green-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {log.type === 'weekly_digest' ? 'Weekly Digest' :
                           log.type === 'admin_alert' ? 'Admin Alert' :
                           'Instant Match'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {log.userName || 'Unknown'}
                        <div className="text-xs text-gray-500">{log.userEmail}</div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {log.jobIds ? JSON.parse(log.jobIds).length : 0} jobs
                      </td>
                      <td className="py-3 px-4">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
