import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, FileQuestion, Copy, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function AIInterviewQuestions() {
  const [jobId, setJobId] = useState("");
  const [candidateBackground, setCandidateBackground] = useState("");
  const [questionCount, setQuestionCount] = useState("10");
  const [questions, setQuestions] = useState<any[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const { data: jobs } = trpc.jobs.list.useQuery();

  const generateMutation = trpc.employerAI.generateInterviewQuestions.useMutation({
    onSuccess: (data) => {
      setQuestions(data);
      toast.success(`Generated ${data.length} interview questions!`);
    },
    onError: (error) => {
      toast.error("Failed to generate questions: " + error.message);
    },
  });

  const handleGenerate = () => {
    if (!jobId) {
      toast.error("Please select a job position");
      return;
    }

    generateMutation.mutate({
      jobId: parseInt(jobId),
      candidateBackground: candidateBackground || undefined,
      questionCount: parseInt(questionCount),
    });
  };

  const handleCopyQuestion = (index: number, question: string) => {
    navigator.clipboard.writeText(question);
    setCopied(index);
    toast.success("Question copied to clipboard!");
    setTimeout(() => setCopied(null), 2000);
  };

  const handleCopyAll = () => {
    const allQuestions = questions
      .map((q, i) => `${i + 1}. ${q.question}\n   Category: ${q.category} | Difficulty: ${q.difficulty}\n   Purpose: ${q.purpose}\n   Ideal Answer: ${q.idealAnswerGuidelines}\n`)
      .join("\n");
    navigator.clipboard.writeText(allQuestions);
    toast.success("All questions copied to clipboard!");
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "technical":
        return "bg-blue-100 text-blue-800";
      case "behavioral":
        return "bg-green-100 text-green-800";
      case "situational":
        return "bg-purple-100 text-purple-800";
      case "cultural_fit":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "hard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy-900 mb-2">AI Interview Question Generator</h1>
          <p className="text-gray-600">
            Generate tailored interview questions for your open positions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Form */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Question Parameters</CardTitle>
                <CardDescription>Customize your interview questions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="jobId">Job Position *</Label>
                  <Select value={jobId} onValueChange={setJobId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a job" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobs?.map((job) => (
                        <SelectItem key={job.id} value={job.id.toString()}>
                          {job.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="questionCount">Number of Questions</Label>
                  <Select value={questionCount} onValueChange={setQuestionCount}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 questions</SelectItem>
                      <SelectItem value="10">10 questions</SelectItem>
                      <SelectItem value="15">15 questions</SelectItem>
                      <SelectItem value="20">20 questions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="candidateBackground">
                    Candidate Background (Optional)
                  </Label>
                  <Textarea
                    id="candidateBackground"
                    value={candidateBackground}
                    onChange={(e) => setCandidateBackground(e.target.value)}
                    placeholder="e.g., 5 years experience in IMRT planning, ABR certified..."
                    rows={4}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Provide candidate details to generate more targeted questions
                  </p>
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={generateMutation.isPending}
                  className="w-full"
                  size="lg"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Generate Questions
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Generated Questions */}
          <div className="lg:col-span-2">
            {questions.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">
                    Generated Interview Questions ({questions.length})
                  </h2>
                  <Button variant="outline" size="sm" onClick={handleCopyAll}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy All
                  </Button>
                </div>

                {questions.map((question, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getCategoryColor(question.category)}>
                              {question.category.replace("_", " ")}
                            </Badge>
                            <Badge className={getDifficultyColor(question.difficulty)}>
                              {question.difficulty}
                            </Badge>
                          </div>
                          <CardTitle className="text-lg">
                            {index + 1}. {question.question}
                          </CardTitle>
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleCopyQuestion(index, question.question)}
                        >
                          {copied === index ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-1">Purpose:</p>
                        <p className="text-sm text-gray-600">{question.purpose}</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-1">
                          What to Look For in Answers:
                        </p>
                        <p className="text-sm text-gray-600">{question.idealAnswerGuidelines}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <Button
                  onClick={() => setQuestions([])}
                  variant="outline"
                  className="w-full"
                >
                  Generate New Questions
                </Button>
              </div>
            ) : (
              <Card className="h-full flex items-center justify-center min-h-[500px]">
                <CardContent className="text-center py-12">
                  <FileQuestion className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    AI-Generated Questions Will Appear Here
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Select a job position and click "Generate" to create tailored interview questions
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Badge variant="outline">Technical Questions</Badge>
                    <Badge variant="outline">Behavioral Questions</Badge>
                    <Badge variant="outline">Situational Questions</Badge>
                    <Badge variant="outline">Cultural Fit</Badge>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
