import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";

export default function AssessmentComplete() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center py-12">
      <div className="container max-w-2xl">
        <Card className="border-2 border-green-200">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <CardTitle className="text-3xl font-bold text-navy mb-2">
              Assessment Complete!
            </CardTitle>
            <CardDescription className="text-base">
              Thank you for completing the personality and behavioral assessment.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-navy mb-2">What happens next?</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">1.</span>
                  <span>
                    Your responses have been saved and will be reviewed by our hiring team.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">2.</span>
                  <span>
                    We'll analyze your results to understand your professional approach and compatibility with the role.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">3.</span>
                  <span>
                    You'll hear from us within 5-7 business days regarding next steps in the hiring process.
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-navy mb-2">About the Assessment</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                This assessment evaluates 10 key dimensions important for success in radiation oncology: 
                Clinical Precision, Safety Culture, Teamwork, Stress Management, Ethical Decision-Making, 
                Continuous Learning, Leadership, Technical Problem-Solving, Cultural Sensitivity, and 
                Organizational Commitment. Your responses help us identify candidates who align with our 
                values and the demands of working in VA, DoD, and civilian healthcare facilities.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                onClick={() => setLocation("/careers")}
                variant="outline"
                className="flex-1"
              >
                Browse More Jobs
              </Button>
              <Button
                onClick={() => setLocation("/profile")}
                className="flex-1"
              >
                View My Profile
              </Button>
            </div>

            <div className="text-center pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Questions about your assessment? Contact us at{" "}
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
