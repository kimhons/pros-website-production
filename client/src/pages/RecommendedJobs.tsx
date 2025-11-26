import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Briefcase, MapPin, Clock, Shield, DollarSign, TrendingUp, Sparkles, CheckCircle2, ArrowRight, Building2, Navigation } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function RecommendedJobs() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  // Fetch recommended jobs
  const { data: recommendations = [], isLoading, refetch } = trpc.matching.getRecommendedJobs.useQuery(
    { limit: 20 },
    { enabled: isAuthenticated }
  );

  // Calculate matches mutation
  const calculateMatchesMutation = trpc.matching.calculateMyMatches.useMutation({
    onSuccess: (data) => {
      toast.success(`Successfully calculated ${data.matchCount} job recommendations`);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to calculate recommendations: ${error.message}`);
    },
  });

  const handleCalculateMatches = () => {
    calculateMatchesMutation.mutate();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to view personalized job recommendations based on your profile.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-blue-600";
    if (score >= 40) return "text-yellow-600";
    return "text-gray-600";
  };

  const getScoreBadgeVariant = (score: number): "default" | "secondary" | "destructive" | "outline" => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "outline";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Sparkles className="h-8 w-8 text-blue-600" />
                Recommended Jobs for You
              </h1>
              <p className="text-gray-600 mt-2">
                AI-powered job matches based on your skills, experience, and education
              </p>
            </div>
            <Button
              onClick={handleCalculateMatches}
              disabled={calculateMatchesMutation.isPending}
              variant="outline"
            >
              {calculateMatchesMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Updating...
                </>
              ) : (
                <>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Refresh Matches
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : recommendations.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No recommendations yet</h3>
              <p className="text-gray-600 mb-4">
                Upload your resume and complete your profile to get personalized job recommendations
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => navigate("/profile")}>
                  Complete Profile
                </Button>
                <Button variant="outline" onClick={handleCalculateMatches}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Calculate Matches
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Matches</CardTitle>
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{recommendations.length}</div>
                  <p className="text-xs text-muted-foreground">
                    Jobs matched to your profile
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">High Matches</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {recommendations.filter(r => parseFloat(r.matchScore.toString()) >= 80).length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Score ≥ 80%
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Best Match</CardTitle>
                  <Sparkles className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {recommendations.length > 0
                      ? Math.round(Math.max(...recommendations.map(r => parseFloat(r.matchScore.toString()))))
                      : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your top match score
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Job Recommendations */}
            <div className="space-y-4">
              {recommendations
                .sort((a, b) => parseFloat(b.matchScore.toString()) - parseFloat(a.matchScore.toString()))
                .map((rec) => {
                  const score = parseFloat(rec.matchScore.toString());
                  const skillsScore = parseFloat(rec.skillsScore?.toString() || "0");
                  const experienceScore = parseFloat(rec.experienceScore?.toString() || "0");
                  const educationScore = parseFloat(rec.educationScore?.toString() || "0");

                  return (
                    <Card key={rec.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <h3 className="text-xl font-bold text-gray-900">
                                {rec.job.title}
                              </h3>
                              <Badge variant={getScoreBadgeVariant(score)} className="flex items-center gap-1">
                                <Sparkles className="h-3 w-3" />
                                {score}% Match
                              </Badge>
                              
                              {/* Preference Match Badges */}
                              <TooltipProvider>
                                {rec.preferenceMatches?.department && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 flex items-center gap-1">
                                        <Building2 className="h-3 w-3" />
                                        Preferred Dept
                                      </Badge>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Matches your preferred department (+5% boost)</p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                                
                                {rec.preferenceMatches?.location && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200 flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />
                                        Preferred Location
                                      </Badge>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Matches your preferred location (+5% boost)</p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                                
                                {rec.preferenceMatches?.employmentType && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Badge variant="secondary" className="bg-purple-50 text-purple-700 border-purple-200 flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        Preferred Type
                                      </Badge>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Matches your preferred employment type (+3% boost)</p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                              </TooltipProvider>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                              <div className="flex items-center gap-1">
                                <Briefcase className="h-4 w-4" />
                                {rec.job.department}
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {rec.job.location}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {rec.job.employmentType}
                              </div>
                              {rec.job.clearanceRequired !== "none" && (
                                <div className="flex items-center gap-1">
                                  <Shield className="h-4 w-4" />
                                  {rec.job.clearanceRequired}
                                </div>
                              )}
                              {rec.job.salaryRange && (
                                <div className="flex items-center gap-1">
                                  <DollarSign className="h-4 w-4" />
                                  {rec.job.salaryRange}
                                </div>
                              )}
                            </div>
                          </div>
                          <Button onClick={() => navigate(`/careers/${rec.job.id}`)}>
                            Apply Now
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </div>

                        {/* Score Breakdown */}
                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-gray-600">Skills</span>
                              <span className={`text-xs font-bold ${getScoreColor(skillsScore)}`}>
                                {skillsScore}%
                              </span>
                            </div>
                            <Progress value={skillsScore} className="h-2" />
                          </div>
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-gray-600">Experience</span>
                              <span className={`text-xs font-bold ${getScoreColor(experienceScore)}`}>
                                {experienceScore}%
                              </span>
                            </div>
                            <Progress value={experienceScore} className="h-2" />
                          </div>
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-gray-600">Education</span>
                              <span className={`text-xs font-bold ${getScoreColor(educationScore)}`}>
                                {educationScore}%
                              </span>
                            </div>
                            <Progress value={educationScore} className="h-2" />
                          </div>
                        </div>

                        {/* Match Reasons */}
                        {rec.matchReasons && rec.matchReasons.length > 0 && (
                          <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                            <h4 className="text-sm font-semibold text-green-900 mb-2 flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4" />
                              Why This Job is Perfect for You
                            </h4>
                            <ul className="space-y-1">
                              {rec.matchReasons.map((reason: string, idx: number) => (
                                <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                                  <span className="text-green-600 mt-0.5">•</span>
                                  <span>{reason}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
