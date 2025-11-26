import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, Send, FileText, Target, Lightbulb, MessageSquare } from "lucide-react";
import { Streamdown } from "streamdown";

export default function AICareerCoach() {
  const { user, loading: authLoading } = useAuth();
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");

  const chatMutation = trpc.careerCoach.chat.useMutation({
    onSuccess: (data) => {
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.response }]);
      setCurrentMessage("");
    },
    onError: () => {
      toast.error("Failed to get response. Please try again.");
    }
  });

  const analyzeResumeMutation = trpc.careerCoach.analyzeResume.useMutation({
    onSuccess: () => {
      toast.success("Resume analysis complete!");
    },
    onError: () => {
      toast.error("Failed to analyze resume.");
    }
  });

  const skillGapMutation = trpc.careerCoach.analyzeSkillGaps.useMutation({
    onSuccess: () => {
      toast.success("Skill gap analysis complete!");
    },
    onError: () => {
      toast.error("Failed to analyze skill gaps.");
    }
  });

  const handleSendMessage = () => {
    if (!currentMessage.trim()) return;

    const newHistory = [...chatHistory, { role: 'user' as const, content: currentMessage }];
    setChatHistory(newHistory);

    chatMutation.mutate({
      message: currentMessage,
      history: newHistory.map(h => ({ role: h.role, content: h.content }))
    });
  };

  const handleAnalyzeResume = () => {
    if (!resumeText.trim()) {
      toast.error("Please enter your resume text");
      return;
    }

    analyzeResumeMutation.mutate({
      resumeText,
      targetRole: targetRole || undefined
    });
  };

  const handleAnalyzeSkillGaps = () => {
    if (!targetRole.trim()) {
      toast.error("Please enter a target role");
      return;
    }

    skillGapMutation.mutate({ targetRole });
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto py-12">
        <Card>
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>Please sign in to access the AI Career Coach</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">AI Career Coach</h1>
        <p className="text-muted-foreground">
          Get personalized career guidance, resume feedback, and skill development recommendations
        </p>
      </div>

      <Tabs defaultValue="chat" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="chat">
            <MessageSquare className="w-4 h-4 mr-2" />
            Career Chat
          </TabsTrigger>
          <TabsTrigger value="resume">
            <FileText className="w-4 h-4 mr-2" />
            Resume Analyzer
          </TabsTrigger>
          <TabsTrigger value="skills">
            <Target className="w-4 h-4 mr-2" />
            Skill Gaps
          </TabsTrigger>
          <TabsTrigger value="tips">
            <Lightbulb className="w-4 h-4 mr-2" />
            Quick Tips
          </TabsTrigger>
        </TabsList>

        {/* Career Chat Tab */}
        <TabsContent value="chat">
          <Card>
            <CardHeader>
              <CardTitle>Chat with Your AI Career Coach</CardTitle>
              <CardDescription>
                Ask questions about your career path, job search, certifications, or industry trends
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border rounded-lg p-4 min-h-[400px] max-h-[600px] overflow-y-auto space-y-4">
                {chatHistory.length === 0 ? (
                  <div className="text-center text-muted-foreground py-12">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Start a conversation with your AI career coach!</p>
                    <p className="text-sm mt-2">Try asking about:</p>
                    <ul className="text-sm mt-2 space-y-1">
                      <li>• Career advancement in radiation oncology</li>
                      <li>• Required certifications for medical physicists</li>
                      <li>• Interview preparation tips</li>
                      <li>• Salary negotiation strategies</li>
                    </ul>
                  </div>
                ) : (
                  chatHistory.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-4 ${
                          msg.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        {msg.role === 'assistant' ? (
                          <Streamdown>{msg.content}</Streamdown>
                        ) : (
                          <p>{msg.content}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
                {chatMutation.isPending && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-lg p-4">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Textarea
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  placeholder="Ask your career coach anything..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="min-h-[60px]"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={chatMutation.isPending || !currentMessage.trim()}
                  size="lg"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Resume Analyzer Tab */}
        <TabsContent value="resume">
          <Card>
            <CardHeader>
              <CardTitle>AI Resume Analyzer</CardTitle>
              <CardDescription>
                Get instant feedback on your resume with specific improvement suggestions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Paste your resume text
                </label>
                <Textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume content here..."
                  className="min-h-[200px]"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Target role (optional)
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g., Medical Physicist, Radiation Therapist"
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>

              <Button
                onClick={handleAnalyzeResume}
                disabled={analyzeResumeMutation.isPending || !resumeText.trim()}
                className="w-full"
              >
                {analyzeResumeMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    Analyze Resume
                  </>
                )}
              </Button>

              {analyzeResumeMutation.data && (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg">
                    <span className="font-semibold">Overall Score</span>
                    <span className="text-3xl font-bold text-primary">
                      {analyzeResumeMutation.data.overallScore}/100
                    </span>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2 text-green-600">✓ Strengths</h3>
                    <ul className="space-y-1">
                      {analyzeResumeMutation.data.strengths.map((strength, idx) => (
                        <li key={idx} className="text-sm pl-4">• {strength}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2 text-orange-600">⚠ Areas for Improvement</h3>
                    <ul className="space-y-1">
                      {analyzeResumeMutation.data.improvements.map((improvement, idx) => (
                        <li key={idx} className="text-sm pl-4">• {improvement}</li>
                      ))}
                    </ul>
                  </div>

                  {analyzeResumeMutation.data.missingSkills.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2 text-blue-600">+ Skills to Add</h3>
                      <ul className="space-y-1">
                        {analyzeResumeMutation.data.missingSkills.map((skill, idx) => (
                          <li key={idx} className="text-sm pl-4">• {skill}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analyzeResumeMutation.data.formattingSuggestions.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">📝 Formatting Tips</h3>
                      <ul className="space-y-1">
                        {analyzeResumeMutation.data.formattingSuggestions.map((tip, idx) => (
                          <li key={idx} className="text-sm pl-4">• {tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Skill Gap Analysis Tab */}
        <TabsContent value="skills">
          <Card>
            <CardHeader>
              <CardTitle>Skill Gap Analysis</CardTitle>
              <CardDescription>
                Discover what skills you need to reach your career goals
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  What role are you targeting?
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g., Chief Medical Physicist, Radiation Oncologist"
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>

              <Button
                onClick={handleAnalyzeSkillGaps}
                disabled={skillGapMutation.isPending || !targetRole.trim()}
                className="w-full"
              >
                {skillGapMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Target className="w-4 h-4 mr-2" />
                    Analyze Skill Gaps
                  </>
                )}
              </Button>

              {skillGapMutation.data && (
                <div className="mt-6 space-y-6">
                  <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg">
                    <span className="font-semibold">Career Readiness</span>
                    <span className="text-3xl font-bold text-primary">
                      {skillGapMutation.data.careerReadiness}%
                    </span>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-4">Skill Gaps to Address</h3>
                    <div className="space-y-3">
                      {skillGapMutation.data.skillGaps.map((gap, idx) => (
                        <div key={idx} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{gap.skill}</span>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              gap.priority === 'high' ? 'bg-red-100 text-red-700' :
                              gap.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              {gap.priority.toUpperCase()} PRIORITY
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">{gap.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-4">Recommended Learning Path</h3>
                    <div className="space-y-4">
                      {skillGapMutation.data.learningPath.map((step) => (
                        <div key={step.step} className="border-l-4 border-primary pl-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold text-primary">Step {step.step}</span>
                            <span className="font-medium">{step.skill}</span>
                            <span className="text-sm text-muted-foreground ml-auto">
                              {step.estimatedTime}
                            </span>
                          </div>
                          <div className="text-sm">
                            <p className="font-medium mb-1">Resources:</p>
                            <ul className="space-y-1">
                              {step.resources.map((resource, idx) => (
                                <li key={idx} className="pl-4">• {resource}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quick Tips Tab */}
        <TabsContent value="tips">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Resume Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Quantify achievements with specific numbers and metrics</li>
                  <li>• Use action verbs (managed, developed, implemented)</li>
                  <li>• Tailor your resume to each job posting</li>
                  <li>• Keep it to 1-2 pages maximum</li>
                  <li>• Include relevant certifications (ABR, CAMPEP)</li>
                  <li>• Highlight technical skills and software proficiency</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Interview Preparation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Research the facility and their treatment modalities</li>
                  <li>• Prepare STAR method examples for behavioral questions</li>
                  <li>• Review common physics and clinical scenarios</li>
                  <li>• Prepare questions about team structure and equipment</li>
                  <li>• Practice explaining complex concepts simply</li>
                  <li>• Bring portfolio of relevant projects or publications</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Career Development
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Pursue board certification (ABR for physicists)</li>
                  <li>• Attend ASTRO, AAPM, or ACRO conferences</li>
                  <li>• Publish research or case studies</li>
                  <li>• Seek mentorship from senior professionals</li>
                  <li>• Stay current with new technologies (SBRT, proton therapy)</li>
                  <li>• Network through professional organizations</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Job Search Strategy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Use specialized job boards (AAPM, ASTRO career centers)</li>
                  <li>• Leverage LinkedIn for networking and opportunities</li>
                  <li>• Follow up on applications within 1-2 weeks</li>
                  <li>• Consider geographic preferences and lifestyle</li>
                  <li>• Research salary ranges for your experience level</li>
                  <li>• Be open to contract or temporary positions</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
