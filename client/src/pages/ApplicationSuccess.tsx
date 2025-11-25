import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, ClipboardList, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function ApplicationSuccess() {
  const searchParams = new URLSearchParams(useSearch());
  const applicationId = searchParams.get("applicationId");
  const jobId = searchParams.get("jobId");
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const [isStartingAssessment, setIsStartingAssessment] = useState(false);

  const startAssessmentMutation = trpc.assessment.startAssessment.useMutation({
    onSuccess: (assessment) => {
      toast.success("Assessment started!");
      setLocation(`/assessment/${assessment.id}`);
    },
    onError: (error) => {
      toast.error(`Failed to start assessment: ${error.message}`);
      setIsStartingAssessment(false);
    }
  });

  const handleStartAssessment = async () => {
    if (!applicationId || !jobId) {
      toast.error("Missing application information");
      return;
    }

    setIsStartingAssessment(true);
    
    try {
      await startAssessmentMutation.mutateAsync({
        applicationId: parseInt(applicationId),
        jobId: parseInt(jobId)
      });
    } catch (error) {
      // Error handled in mutation onError
    }
  };

  const handleSkipAssessment = () => {
    setLocation("/careers");
  };

  if (!applicationId || !jobId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-white">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Invalid Request</CardTitle>
            <CardDescription>
              Missing application information. Please try submitting your application again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/careers")}>
              Return to Careers
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center py-12">
      <div className="container max-w-2xl">
        <Card className="border-2 border-green-200">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <CardTitle className="text-3xl font-bold text-navy mb-2">
              Application Submitted!
            </CardTitle>
            <CardDescription className="text-base">
              Thank you for applying. Your application has been received and will be reviewed by our team.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Assessment Invitation */}
            <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <ClipboardList className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-navy text-lg mb-2">
                    Complete Your Personality Assessment
                  </h3>
                  <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                    Take our 50-question assessment to help us understand your professional approach and 
                    compatibility with radiation oncology roles. This assessment evaluates key dimensions 
                    like clinical precision, safety culture, teamwork, and leadership.
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <span>⏱️ Time: ~15-20 minutes</span>
                    <span>•</span>
                    <span>📊 10 dimensions evaluated</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={handleStartAssessment}
                      disabled={isStartingAssessment}
                      className="flex-1"
                    >
                      {isStartingAssessment ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Starting...
                        </>
                      ) : (
                        <>
                          <ClipboardList className="h-4 w-4 mr-2" />
                          Start Assessment Now
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={handleSkipAssessment}
                      variant="outline"
                      className="flex-1"
                    >
                      Skip for Now
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    You can also complete the assessment later from your profile page.
                  </p>
                </div>
              </div>
            </div>

            {/* What's Next */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-navy mb-2">What happens next?</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">1.</span>
                  <span>
                    Our hiring team will review your application and resume.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">2.</span>
                  <span>
                    If you complete the assessment, we'll analyze your results for role compatibility.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">3.</span>
                  <span>
                    Qualified candidates will be contacted within 5-7 business days for next steps.
                  </span>
                </li>
              </ul>
            </div>

            <div className="text-center pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Questions about your application? Contact us at{" "}
                <a href="mailto:info@pros-staffing.com" className="text-primary hover:underline">
                  info@pros-staffing.com
                </a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
