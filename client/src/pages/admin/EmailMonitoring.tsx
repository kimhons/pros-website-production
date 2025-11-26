import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Mail, CheckCircle, XCircle, Clock, Filter } from "lucide-react";
import { toast } from "sonner";

/**
 * Email Monitoring Dashboard for Admins
 * Shows email delivery statistics, notification logs, and troubleshooting tools
 */
export default function EmailMonitoring() {
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "week" | "month">("week");
  const [typeFilter, setTypeFilter] = useState<"all" | "weekly_digest" | "admin_alert" | "instant_match">("all");

  // Fetch notification logs
  const { data: logs, isLoading: logsLoading } = trpc.admin.getNotificationLogs.useQuery({
    dateFilter,
    typeFilter: typeFilter === "all" ? undefined : typeFilter,
  });

  // Fetch email statistics
  const { data: stats, isLoading: statsLoading } = trpc.admin.getEmailStatistics.useQuery({
    dateFilter,
  });

  const sendTestDigestMutation = trpc.admin.sendTestWeeklyDigests.useMutation({
    onSuccess: (result: { sent: number; failed: number }) => {
      toast.success(`Test digests sent: ${result.sent} successful, ${result.failed} failed`);
    },
    onError: (error: { message: string }) => {
      toast.error(`Failed to send test digests: ${error.message}`);
    },
  });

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
