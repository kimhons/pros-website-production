import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Send, Mail, CheckCircle2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

const DEFAULT_TEMPLATE = {
  subject: "Complete Your Personality Assessment for {{jobTitle}}",
  body: `Dear {{candidateName}},

Thank you for your application to {{jobTitle}} at Precision Radiation Oncology Solutions.

As part of our hiring process, we'd like to invite you to complete a personality and behavioral assessment. This assessment helps us understand your professional strengths, work style, and compatibility with our team culture.

The assessment consists of 50 scenario-based questions and typically takes 20-30 minutes to complete. Your responses will help us better evaluate your fit for the role and our organization.

Please click the link below to begin your assessment:
{{assessmentLink}}

If you have any questions, please don't hesitate to reach out.

Best regards,
PROS Hiring Team`
};

export default function AssessmentInvite() {
  const [, setLocation] = useLocation();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [emailTemplate, setEmailTemplate] = useState(DEFAULT_TEMPLATE);
  const [isSending, setIsSending] = useState(false);

  const { data: applications, isLoading, refetch } = trpc.assessment.getApplicationsWithoutAssessments.useQuery();
  const sendInvitation = trpc.assessment.sendInvitation.useMutation();

  const handleSendInvitation = async (applicationId: number) => {
    setIsSending(true);
    try {
      const result = await sendInvitation.mutateAsync({
        applicationId,
        emailTemplate
      });
      
      toast.success(result.message);
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to send invitation");
    } finally {
      setIsSending(false);
    }
  };

  const handleBulkSend = async () => {
    if (selectedIds.length === 0) {
      toast.error("Please select at least one application");
      return;
    }

    setIsSending(true);
    let successCount = 0;
    let failCount = 0;

    for (const appId of selectedIds) {
      try {
        await sendInvitation.mutateAsync({
          applicationId: appId,
          emailTemplate
        });
        successCount++;
      } catch (error) {
        failCount++;
      }
    }

    setIsSending(false);
    setSelectedIds([]);
    
    if (successCount > 0) {
      toast.success(`Sent ${successCount} invitation(s) successfully`);
    }
    if (failCount > 0) {
      toast.error(`Failed to send ${failCount} invitation(s)`);
    }

    await refetch();
  };

  const resetTemplate = () => {
    setEmailTemplate(DEFAULT_TEMPLATE);
    toast.success("Template reset to default");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          onClick={() => setLocation("/admin/assessments")}
          className="mb-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Assessments
        </Button>
        <h1 className="text-3xl font-bold text-navy">Send Assessment Invitations</h1>
        <p className="text-muted-foreground">
          Invite candidates to complete their personality assessments
        </p>
      </div>

      {/* Email Template Editor */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Email Template</CardTitle>
              <CardDescription>
                Customize the invitation email. Use {`{{candidateName}}`}, {`{{jobTitle}}`}, and {`{{assessmentLink}}`} as placeholders.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={resetTemplate}>
              Reset to Default
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Subject</label>
            <Input
              value={emailTemplate.subject}
              onChange={(e) => setEmailTemplate({ ...emailTemplate, subject: e.target.value })}
              placeholder="Email subject"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Body</label>
            <Textarea
              value={emailTemplate.body}
              onChange={(e) => setEmailTemplate({ ...emailTemplate, body: e.target.value })}
              placeholder="Email body"
              rows={12}
              className="font-mono text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Applications List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Applications Without Assessments ({applications?.length || 0})</CardTitle>
              <CardDescription>
                Select candidates to send assessment invitations
              </CardDescription>
            </div>
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">
                  {selectedIds.length} selected
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedIds([])}
                >
                  Clear Selection
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleBulkSend}
                  disabled={isSending}
                >
                  {isSending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send to Selected ({selectedIds.length})
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!applications || applications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-600" />
              <p className="font-semibold">All caught up!</p>
              <p className="text-sm">All applications have assessments.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(app.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds([...selectedIds, app.id]);
                      } else {
                        setSelectedIds(selectedIds.filter(id => id !== app.id));
                      }
                    }}
                    className="w-4 h-4 cursor-pointer"
                  />

                  {/* Application Info */}
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground">Candidate</div>
                      <div className="font-semibold text-navy">{app.userName}</div>
                      <div className="text-sm text-muted-foreground">{app.userEmail}</div>
                    </div>

                    <div>
                      <div className="text-xs text-muted-foreground">Position</div>
                      <div className="font-semibold">{app.jobTitle}</div>
                    </div>

                    <div>
                      <div className="text-xs text-muted-foreground">Applied</div>
                      <div className="text-sm">{format(new Date(app.submittedAt), "MMM d, yyyy")}</div>
                    </div>

                    <div>
                      <div className="text-xs text-muted-foreground">Status</div>
                      <Badge variant="outline">
                        <Mail className="h-3 w-3 mr-1" />
                        No Assessment
                      </Badge>
                    </div>
                  </div>

                  {/* Send Button */}
                  <Button
                    size="sm"
                    onClick={() => handleSendInvitation(app.id)}
                    disabled={isSending}
                  >
                    {isSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
