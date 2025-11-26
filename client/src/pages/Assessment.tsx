import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";
// assessmentQuestions will come from the API response

export default function Assessment() {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const [, setLocation] = useLocation();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [startTime] = useState(new Date());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const assessmentIdNum = parseInt(assessmentId || "0");

  // Fetch assessment data
  const { data: assessmentData, isLoading } = trpc.assessment.getAssessment.useQuery(
    { assessmentId: assessmentIdNum },
    { enabled: assessmentIdNum > 0 }
  );

  // Extract expiration info
  const isExpired = assessmentData?.isExpired || false;
  const expiresAt = assessmentData?.expiresAt;
  const daysUntilExpiration = assessmentData?.daysUntilExpiration || 0;

  // Save response mutation
  const saveResponseMutation = trpc.assessment.saveResponse.useMutation();

  // Complete assessment mutation
  const completeAssessmentMutation = trpc.assessment.completeAssessment.useMutation({
    onSuccess: () => {
      toast.success("Assessment completed successfully!");
      setLocation("/assessment/complete");
    },
    onError: (error) => {
      toast.error(`Failed to complete assessment: ${error.message}`);
      setIsSubmitting(false);
    }
  });

  // Load existing responses
  useEffect(() => {
    if (assessmentData?.responses) {
      const responseMap: Record<number, string> = {};
      assessmentData.responses.forEach((response) => {
        responseMap[response.questionNumber] = response.selectedOption;
      });
      setResponses(responseMap);

      // Set current question to first unanswered or last answered
      const answeredQuestions = Object.keys(responseMap).map(Number).sort((a, b) => a - b);
      const totalQuestions = assessmentData.selectedQuestions?.length || 60;
      if (answeredQuestions.length > 0) {
        const lastAnswered = answeredQuestions[answeredQuestions.length - 1];
        if (lastAnswered < totalQuestions) {
          setCurrentQuestionIndex(lastAnswered); // Next unanswered
        } else {
          setCurrentQuestionIndex(totalQuestions - 1); // Last question
        }
      }
    }
  }, [assessmentData]);

  // Update elapsed time every second
  useEffect(() => {
    const timer = setInterval(() => {
      const elapsed = Math.floor((new Date().getTime() - startTime.getTime()) / 1000);
      setElapsedTime(elapsed);
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  // Set selected option when question changes
  useEffect(() => {
    const currentQuestionNumber = currentQuestionIndex + 1;
    setSelectedOption(responses[currentQuestionNumber] || "");
  }, [currentQuestionIndex, responses]);

  // Use selected questions from assessment data
  const selectedQuestions = assessmentData?.selectedQuestions || [];
  const currentQuestion = selectedQuestions[currentQuestionIndex];
  const currentQuestionNumber = currentQuestionIndex + 1;
  const totalQuestions = selectedQuestions.length;
  const progressPercentage = (Object.keys(responses).length / totalQuestions) * 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleOptionSelect = (option: string) => {
    setSelectedOption(option);
  };

  const handleSaveAndNext = async () => {
    if (!selectedOption) {
      toast.error("Please select an option before continuing");
      return;
    }

    try {
      // Save response
      await saveResponseMutation.mutateAsync({
        assessmentId: assessmentIdNum,
        questionNumber: currentQuestionNumber,
        selectedOption
      });

      // Update local responses
      setResponses((prev) => ({
        ...prev,
        [currentQuestionNumber]: selectedOption
      }));

      // Move to next question or complete
      if (currentQuestionIndex < totalQuestions - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        toast.success("Response saved");
      } else {
        // All questions answered, check if we can complete
        const allAnswered = Object.keys(responses).length + 1 >= totalQuestions;
        if (allAnswered) {
          toast.info("All questions answered! You can now submit your assessment.");
        }
      }
    } catch (error: any) {
      toast.error(`Failed to save response: ${error.message}`);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmitAssessment = async () => {
    const allAnswered = Object.keys(responses).length >= totalQuestions;
    
    if (!allAnswered) {
      toast.error(`Please answer all questions. ${Object.keys(responses).length}/${totalQuestions} completed.`);
      return;
    }

    setIsSubmitting(true);
    
    try {
      await completeAssessmentMutation.mutateAsync({
        assessmentId: assessmentIdNum
      });
    } catch (error) {
      // Error handled in mutation onError
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (!assessmentData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Assessment Not Found
            </CardTitle>
            <CardDescription>
              The assessment you're looking for could not be found.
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

  // Block access if expired
  if (isExpired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-6 w-6" />
              Assessment Expired
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              This assessment expired on {expiresAt && new Date(expiresAt).toLocaleDateString()}.
              You can no longer complete this assessment.
            </p>
            <p className="text-sm text-muted-foreground">
              If you believe this is an error or need an extension, please contact the hiring team.
            </p>
            <Button onClick={() => setLocation("/")} className="w-full">
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allQuestionsAnswered = Object.keys(responses).length >= totalQuestions;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8">
      <div className="container max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy mb-2">
            Personality & Behavioral Assessment
          </h1>
          <p className="text-muted-foreground">
            This assessment helps us understand your professional approach and compatibility with radiation oncology roles.
          </p>
        </div>

        {/* Expiration Warning */}
        {expiresAt && daysUntilExpiration <= 3 && daysUntilExpiration > 0 && (
          <Card className="mb-6 border-2 border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-orange-700 mb-2">
                <Clock className="w-5 h-5" />
                <p className="font-semibold">
                  Assessment expires in {daysUntilExpiration} day{daysUntilExpiration !== 1 ? 's' : ''}
                </p>
              </div>
              <p className="text-sm text-orange-600">
                Please complete this assessment by {new Date(expiresAt).toLocaleDateString()} to ensure your application is considered.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Progress Bar */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Progress</span>
                <span className="text-sm text-muted-foreground">
                  {Object.keys(responses).length} / {totalQuestions} questions
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {formatTime(elapsedTime)}
              </div>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </CardContent>
        </Card>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <CardTitle className="text-lg">
                Question {currentQuestionNumber} of {totalQuestions}
              </CardTitle>
              <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                {currentQuestion.dimension}
              </span>
            </div>
            <CardDescription className="text-base leading-relaxed">
              {currentQuestion.scenario}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-medium mb-4">{currentQuestion.question}</p>

            <RadioGroup value={selectedOption} onValueChange={handleOptionSelect}>
              <div className="space-y-3">
                {currentQuestion.options.map((option: { letter: string; text: string; score: number }) => (
                  <div
                    key={option.letter}
                    className={`flex items-start space-x-3 p-4 rounded-lg border-2 transition-colors cursor-pointer ${
                      selectedOption === option.letter
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => handleOptionSelect(option.letter)}
                  >
                    <RadioGroupItem
                      value={option.letter}
                      id={`option-${option.letter}`}
                      className="mt-1"
                    />
                    <Label
                      htmlFor={`option-${option.letter}`}
                      className="flex-1 cursor-pointer text-sm leading-relaxed"
                    >
                      <span className="font-semibold">{option.letter}.</span> {option.text}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>

          <div className="flex gap-3">
            {currentQuestionIndex < totalQuestions - 1 ? (
              <Button
                onClick={handleSaveAndNext}
                disabled={!selectedOption || saveResponseMutation.isPending}
              >
                {saveResponseMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  "Save & Next"
                )}
              </Button>
            ) : (
              <>
                {!allQuestionsAnswered && (
                  <Button
                    onClick={handleSaveAndNext}
                    disabled={!selectedOption || saveResponseMutation.isPending}
                  >
                    {saveResponseMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      "Save Answer"
                    )}
                  </Button>
                )}
                <Button
                  onClick={handleSubmitAssessment}
                  disabled={!allQuestionsAnswered || isSubmitting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Submit Assessment
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-900">
            <strong>Tip:</strong> Take your time to read each scenario carefully. There are no right or wrong answers - 
            we're looking to understand your natural approach to professional situations in radiation oncology.
          </p>
        </div>
      </div>
    </div>
  );
}
