import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, XCircle, ArrowRight, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface ImportPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceId: number;
  sourceName: string;
  onApply?: () => void;
}

export function ImportPreviewModal({
  open,
  onOpenChange,
  sourceId,
  sourceName,
  onApply,
}: ImportPreviewModalProps) {
  const [limit, setLimit] = useState(10);

  const { data, isLoading, error, refetch } = trpc.jobImport.previewImport.useQuery(
    { id: sourceId, limit },
    { enabled: open }
  );

  const handleApply = () => {
    toast.success("Preview mode - no changes applied");
    if (onApply) onApply();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Preview: {sourceName}</DialogTitle>
          <DialogDescription>
            Preview how jobs will be transformed before importing. No changes will be made to the database.
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Loading preview...</span>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-red-900">Preview Failed</h4>
                <p className="text-sm text-red-700 mt-1">{error.message}</p>
              </div>
            </div>
          </div>
        )}

        {data && data.success && (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-4">
              <div className="rounded-lg border bg-card p-4">
                <div className="text-2xl font-bold">{data.totalFound}</div>
                <div className="text-sm text-muted-foreground">Total Jobs Found</div>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <div className="text-2xl font-bold text-green-600">
                  {data.previewJobs.filter(j => j.action === "create").length}
                </div>
                <div className="text-sm text-muted-foreground">New Jobs</div>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <div className="text-2xl font-bold text-blue-600">
                  {data.previewJobs.filter(j => j.action === "update").length}
                </div>
                <div className="text-sm text-muted-foreground">Updates</div>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <div className="text-2xl font-bold text-orange-600">
                  {data.previewJobs.reduce((sum, j) => sum + j.appliedRules.length, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Rules Applied</div>
              </div>
            </div>

            {/* Preview Jobs */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Preview ({data.previewJobs.length} of {data.totalFound} jobs)
                </h3>
                {data.totalFound > limit && (
                  <p className="text-sm text-muted-foreground">
                    Showing first {limit} jobs for preview
                  </p>
                )}
              </div>

              {data.previewJobs.map((previewJob, index) => (
                <div key={index} className="rounded-lg border bg-card">
                  {/* Header */}
                  <div className="border-b p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant={previewJob.action === "create" ? "default" : "secondary"}>
                        {previewJob.action === "create" ? "New Job" : "Update Existing"}
                      </Badge>
                      {previewJob.appliedRules.length > 0 && (
                        <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                          {previewJob.appliedRules.length} rule{previewJob.appliedRules.length > 1 ? "s" : ""} applied
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground">Job #{index + 1}</span>
                  </div>

                  {/* Side-by-side comparison */}
                  <div className="grid grid-cols-2 divide-x">
                    {/* Raw Data */}
                    <div className="p-4 space-y-3">
                      <h4 className="font-semibold text-sm text-muted-foreground flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        Raw Data (External Source)
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium">Title:</span>
                          <p className="text-muted-foreground">{previewJob.raw.title}</p>
                        </div>
                        <div>
                          <span className="font-medium">Department:</span>
                          <p className="text-muted-foreground">{previewJob.raw.department}</p>
                        </div>
                        <div>
                          <span className="font-medium">Location:</span>
                          <p className="text-muted-foreground">{previewJob.raw.location}</p>
                        </div>
                        <div>
                          <span className="font-medium">Clearance:</span>
                          <p className="text-muted-foreground">{previewJob.raw.clearanceRequired || "none"}</p>
                        </div>
                      </div>
                    </div>

                    {/* Transformed Data */}
                    <div className="p-4 space-y-3">
                      <h4 className="font-semibold text-sm text-green-700 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Transformed Data (After Rules)
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium">Title:</span>
                          <p className={previewJob.raw.title !== previewJob.transformed.title ? "text-green-700 font-medium" : "text-muted-foreground"}>
                            {previewJob.transformed.title}
                            {previewJob.raw.title !== previewJob.transformed.title && (
                              <ArrowRight className="inline h-3 w-3 mx-1" />
                            )}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Department:</span>
                          <p className={previewJob.raw.department !== previewJob.transformed.department ? "text-green-700 font-medium" : "text-muted-foreground"}>
                            {previewJob.transformed.department}
                            {previewJob.raw.department !== previewJob.transformed.department && (
                              <ArrowRight className="inline h-3 w-3 mx-1" />
                            )}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Location:</span>
                          <p className={previewJob.raw.location !== previewJob.transformed.location ? "text-green-700 font-medium" : "text-muted-foreground"}>
                            {previewJob.transformed.location}
                            {previewJob.raw.location !== previewJob.transformed.location && (
                              <ArrowRight className="inline h-3 w-3 mx-1" />
                            )}
                          </p>
                        </div>
                        <div>
                          <span className="font-medium">Clearance:</span>
                          <p className={previewJob.raw.clearanceRequired !== previewJob.transformed.clearanceRequired ? "text-green-700 font-medium" : "text-muted-foreground"}>
                            {previewJob.transformed.clearanceRequired || "none"}
                            {previewJob.raw.clearanceRequired !== previewJob.transformed.clearanceRequired && (
                              <ArrowRight className="inline h-3 w-3 mx-1" />
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Applied Rules */}
                  {previewJob.appliedRules.length > 0 && (
                    <div className="border-t p-4 bg-orange-50/50">
                      <h4 className="font-semibold text-sm mb-2">Applied Mapping Rules:</h4>
                      <div className="space-y-1">
                        {previewJob.appliedRules.map((rule, ruleIndex) => (
                          <div key={ruleIndex} className="text-xs bg-white rounded px-2 py-1 border">
                            <span className="font-medium text-orange-700">{rule.field}:</span>{" "}
                            <span className="text-muted-foreground">{rule.ruleName}</span>
                            <span className="mx-2 text-muted-foreground">→</span>
                            <code className="bg-gray-100 px-1 rounded">{rule.pattern}</code>
                            <span className="mx-1">→</span>
                            <code className="bg-green-100 px-1 rounded">{rule.replacement}</code>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                This is a preview only. No jobs will be imported until you run a full sync.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Close Preview
                </Button>
                <Button onClick={handleApply}>
                  Looks Good - Run Full Sync
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
