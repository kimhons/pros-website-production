import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Mail, Clock, Send } from "lucide-react";
import { toast } from "sonner";

export default function AssessmentReminders() {
  const [, setLocation] = useLocation();
  const [daysSince, setDaysSince] = useState(3);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sendingId, setSendingId] = useState<number | null>(null);

  const { data: reminders, isLoading, refetch } = trpc.assessment.getAssessmentsNeedingReminders.useQuery({
    daysSinceInvitation: daysSince
  });

  const sendReminderMutation = trpc.assessment.sendReminder.useMutation({
    onSuccess: (data, variables) => {
      if (data.success) {
        toast.success(data.message);
        setSelectedIds(prev => prev.filter(id => id !== variables.assessmentId));
        refetch();
      } else {
        toast.error(data.message);
      }
      setSendingId(null);
    },
    onError: (error) => {
      toast.error(`Failed to send reminder: ${error.message}`);
      setSendingId(null);
    }
  });

  const handleSendReminder = async (assessmentId: number) => {
    setSendingId(assessmentId);
    await sendReminderMutation.mutateAsync({ assessmentId });
  };

  const handleSendBulk = async () => {
    if (selectedIds.length === 0) return;

    toast.info(`Sending ${selectedIds.length} reminder emails...`);
    
    for (const id of selectedIds) {
      await handleSendReminder(id);
      // Small delay between emails to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    toast.success(`Sent ${selectedIds.length} reminder emails`);
    setSelectedIds([]);
  };

  const toggleSelection = (assessmentId: number) => {
    setSelectedIds(prev =>
      prev.includes(assessmentId)
        ? prev.filter(id => id !== assessmentId)
        : [...prev, assessmentId]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === reminders?.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(reminders?.map(r => r.assessmentId) || []);
    }
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" onClick={() => setLocation("/admin/assessments")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold">Assessment Reminders</h1>
        </div>
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Loading reminders...
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/admin/assessments")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">Assessment Reminders</h1>
      </div>

      {/* Filter Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filter Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4">
            <div className="flex-1 max-w-xs">
              <Label htmlFor="daysSince">Days Since Invitation</Label>
              <Input
                id="daysSince"
                type="number"
                min="1"
                value={daysSince}
                onChange={(e) => setDaysSince(Number(e.target.value))}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Show candidates who were invited at least this many days ago
              </p>
            </div>
            <Button onClick={() => refetch()}>
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reminders List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              Pending Reminders ({reminders?.length || 0})
            </h2>
            <p className="text-sm text-muted-foreground">
              Candidates who haven't started their assessments
            </p>
          </div>
          {reminders && reminders.length > 0 && (
            <div className="flex items-center gap-3">
              {selectedIds.length > 0 && (
                <>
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
                    onClick={handleSendBulk}
                    disabled={sendingId !== null}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send to Selected ({selectedIds.length})
                  </Button>
                </>
              )}
            </div>
          )}
        </div>

        {!reminders || reminders.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No pending reminders found</p>
              <p className="text-sm mt-2">
                All invited candidates have either started their assessments or already received reminders
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="mb-4">
              <CardContent className="py-3">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={selectedIds.length === reminders.length}
                    onCheckedChange={toggleAll}
                  />
                  <span className="text-sm font-medium">Select All</span>
                </div>
              </CardContent>
            </Card>

            {reminders.map((reminder) => (
              <Card key={reminder.assessmentId}>
                <CardContent className="py-4">
                  <div className="flex items-start gap-4">
                    <Checkbox
                      checked={selectedIds.includes(reminder.assessmentId)}
                      onCheckedChange={() => toggleSelection(reminder.assessmentId)}
                      className="mt-1"
                    />
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold">{reminder.candidateName}</h3>
                          <p className="text-sm text-muted-foreground">{reminder.candidateEmail}</p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleSendReminder(reminder.assessmentId)}
                          disabled={sendingId === reminder.assessmentId}
                        >
                          <Send className="w-4 h-4 mr-2" />
                          {sendingId === reminder.assessmentId ? "Sending..." : "Send Reminder"}
                        </Button>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          <span>{reminder.jobTitle}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>
                            Invited {reminder.daysSinceInvitation} day{reminder.daysSinceInvitation !== 1 ? 's' : ''} ago
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 text-xs text-muted-foreground">
                        Assessment ID: {reminder.assessmentId} | Application ID: {reminder.applicationId}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
