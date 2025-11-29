import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Calendar, Send, Eye, Clock, CheckCircle2 } from "lucide-react";

export function WeeklyReportSettings() {
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);

  const { data: status, isLoading: statusLoading } = trpc.jobImport.getWeeklyReportStatus.useQuery();
  const { data: previewData, isLoading: previewLoading } = trpc.jobImport.previewWeeklyReport.useQuery(
    undefined,
    { enabled: previewDialogOpen }
  );

  const triggerMutation = trpc.jobImport.triggerWeeklyReport.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Weekly report sent successfully to all admins");
      } else {
        toast.error(`Failed to send report: ${result.error}`);
      }
    },
    onError: (error) => {
      toast.error(`Error sending report: ${error.message}`);
    },
  });

  const formatDate = (date: Date | null) => {
    if (!date) return "Never";
    return new Date(date).toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Weekly Performance Reports
          </CardTitle>
          <CardDescription>
            Automated weekly summaries of import performance sent to all admins every Monday at 8:00 AM
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Scheduler Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">Status</span>
              </div>
              {statusLoading ? (
                <div className="text-lg font-semibold">Loading...</div>
              ) : (
                <Badge variant={status?.isRunning ? "default" : "secondary"}>
                  {status?.isRunning ? "Active" : "Inactive"}
                </Badge>
              )}
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">Last Sent</span>
              </div>
              <div className="text-sm font-semibold">
                {formatDate(status?.lastRunTime || null)}
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">Next Scheduled</span>
              </div>
              <div className="text-sm font-semibold">
                {formatDate(status?.nextRunTime || null)}
              </div>
            </div>
          </div>

          {/* Schedule Info */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">📅 Schedule</h4>
            <p className="text-sm text-blue-800">
              Reports are automatically sent every <strong>Monday at 8:00 AM</strong> to all admin users with email addresses.
              The report includes performance metrics, top sources, issues detected, and week-over-week trends.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setPreviewDialogOpen(true)}
              className="flex-1"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview Report Data
            </Button>
            <Button
              onClick={() => triggerMutation.mutate()}
              disabled={triggerMutation.isPending}
              className="flex-1"
            >
              <Send className="h-4 w-4 mr-2" />
              {triggerMutation.isPending ? "Sending..." : "Send Report Now"}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Use "Send Report Now" to test the email delivery or send an immediate report outside the regular schedule.
          </p>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Weekly Report Preview</DialogTitle>
            <DialogDescription>
              Preview of the data that will be included in the next weekly report
            </DialogDescription>
          </DialogHeader>

          {previewLoading ? (
            <div className="py-8 text-center text-muted-foreground">Loading preview...</div>
          ) : previewData ? (
            <div className="space-y-6">
              {/* Date Range */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold mb-2">Report Period</h3>
                <p className="text-sm text-muted-foreground">
                  {new Date(previewData.weekStart).toLocaleDateString()} - {new Date(previewData.weekEnd).toLocaleDateString()}
                </p>
              </div>

              {/* Summary Metrics */}
              <div>
                <h3 className="font-semibold mb-3">Performance Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 border rounded-lg">
                    <div className="text-2xl font-bold">{previewData.totalJobsImported.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">Jobs Imported</div>
                    <div className="text-xs mt-1">
                      {previewData.weekOverWeekChange.importsChange > 0 ? "▲" : "▼"}{" "}
                      {Math.abs(previewData.weekOverWeekChange.importsChange).toFixed(1)}% vs last week
                    </div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="text-2xl font-bold">{previewData.totalJobsUpdated.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">Jobs Updated</div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="text-2xl font-bold">{previewData.overallSuccessRate}%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                    <div className="text-xs mt-1">
                      {previewData.weekOverWeekChange.successRateChange > 0 ? "▲" : "▼"}{" "}
                      {Math.abs(previewData.weekOverWeekChange.successRateChange).toFixed(1)}% vs last week
                    </div>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="text-2xl font-bold">{previewData.overallDuplicateRate}%</div>
                    <div className="text-sm text-muted-foreground">Duplicate Detection</div>
                  </div>
                </div>
              </div>

              {/* Top Sources */}
              {previewData.topSources.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Top Performing Sources</h3>
                  <div className="space-y-2">
                    {previewData.topSources.map((source, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">
                            {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "📌"} {source.name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {source.imported.toLocaleString()} jobs imported
                          </div>
                        </div>
                        <Badge variant={source.successRate >= 90 ? "default" : "secondary"}>
                          {source.successRate}% success
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Issues */}
              {previewData.issuesDetected.length > 0 ? (
                <div>
                  <h3 className="font-semibold mb-3">Issues Detected</h3>
                  <div className="space-y-2">
                    {previewData.issuesDetected.map((issue, index) => (
                      <div key={index} className="p-3 border-l-4 bg-red-50 rounded" style={{
                        borderLeftColor: issue.severity === "high" ? "#dc2626" : issue.severity === "medium" ? "#f59e0b" : "#3b82f6"
                      }}>
                        <div className="font-medium">{issue.sourceName}</div>
                        <div className="text-sm text-muted-foreground">{issue.issue}</div>
                        <Badge variant="outline" className="mt-1 text-xs">
                          {issue.severity} priority
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                  <div className="text-green-700 font-semibold">✅ No Issues Detected</div>
                  <div className="text-sm text-green-600 mt-1">All sources performing well</div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">No data available</div>
          )}

          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
