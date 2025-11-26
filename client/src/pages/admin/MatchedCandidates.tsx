import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, Users, TrendingUp, Briefcase, Mail, Phone, Award, Building2, GraduationCap, CheckCircle2, Sparkles } from "lucide-react";
import { useParams, useLocation } from "wouter";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function MatchedCandidates() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams<{ jobId: string }>();
  const [, navigate] = useLocation();
  const jobId = parseInt(params.jobId || "0");

  // Fetch job details
  const { data: job, isLoading: jobLoading } = trpc.jobs.getById.useQuery({ id: jobId });

  // Fetch matched candidates
  const { data: matches = [], isLoading: matchesLoading, refetch } = trpc.matching.getMatchedCandidates.useQuery(
    { jobId, limit: 20 },
    { enabled: jobId > 0 }
  );

  // Calculate matches mutation
  const calculateMatchesMutation = trpc.matching.calculateMatchesForJob.useMutation({
    onSuccess: (data) => {
      toast.success(`Successfully calculated ${data.matchCount} candidate matches`);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to calculate matches: ${error.message}`);
    },
  });

  const handleCalculateMatches = () => {
    calculateMatchesMutation.mutate({ jobId });
  };

  if (authLoading || jobLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </DashboardLayout>
    );
  }

  if (!job) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Job not found</h2>
          <Button onClick={() => navigate("/admin/jobs")} className="mt-4">
            Back to Jobs
          </Button>
        </div>
      </DashboardLayout>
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
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => navigate("/admin/jobs")} className="mb-2">
              ← Back to Jobs
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">AI-Matched Candidates</h1>
            <p className="text-gray-600 mt-1">
              {job.title} • {job.department} • {job.location}
            </p>
          </div>
          <Button
            onClick={handleCalculateMatches}
            disabled={calculateMatchesMutation.isPending}
            className="flex items-center gap-2"
          >
            {calculateMatchesMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Calculating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Calculate Matches
              </>
            )}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Matches</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{matches.length}</div>
              <p className="text-xs text-muted-foreground">
                Candidates analyzed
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
                {matches.filter(m => parseFloat(m.matchScore.toString()) >= 80).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Score ≥ 80%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {matches.length > 0
                  ? Math.round(matches.reduce((sum, m) => sum + parseFloat(m.matchScore.toString()), 0) / matches.length)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                Across all candidates
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Matched Candidates List */}
        {matchesLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : matches.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No matches calculated yet</h3>
              <p className="text-gray-600 mb-4">
                Click "Calculate Matches" to analyze candidates for this position
              </p>
              <Button onClick={handleCalculateMatches} disabled={calculateMatchesMutation.isPending}>
                <Sparkles className="mr-2 h-4 w-4" />
                Calculate Matches
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {matches
              .sort((a, b) => parseFloat(b.matchScore.toString()) - parseFloat(a.matchScore.toString()))
              .map((match) => {
                const score = parseFloat(match.matchScore.toString());
                const skillsScore = parseFloat(match.skillsScore?.toString() || "0");
                const experienceScore = parseFloat(match.experienceScore?.toString() || "0");
                const educationScore = parseFloat(match.educationScore?.toString() || "0");

                return (
                  <Card key={match.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">
                              {match.candidate.name || "Anonymous Candidate"}
                            </h3>
                            <Badge variant={getScoreBadgeVariant(score)}>
                              {score}% Match
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                            {match.candidate.jobTitle && (
                              <div className="flex items-center gap-1">
                                <Briefcase className="h-4 w-4" />
                                {match.candidate.jobTitle}
                              </div>
                            )}
                            {match.candidate.organization && (
                              <div className="flex items-center gap-1">
                                <Building2 className="h-4 w-4" />
                                {match.candidate.organization}
                              </div>
                            )}
                            {match.candidate.yearsExperience && (
                              <div className="flex items-center gap-1">
                                <Award className="h-4 w-4" />
                                {match.candidate.yearsExperience} years experience
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <a href={`mailto:${match.candidate.email}`}>
                              <Mail className="h-4 w-4 mr-1" />
                              Email
                            </a>
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => navigate(`/admin/candidates/${match.candidate.id}`)}>
                            View Profile
                          </Button>
                        </div>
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
                      {match.matchReasons && match.matchReasons.length > 0 && (
                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                          <h4 className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" />
                            Why This Candidate Matches
                          </h4>
                          <ul className="space-y-1">
                            {match.matchReasons.map((reason: string, idx: number) => (
                              <li key={idx} className="text-sm text-blue-800 flex items-start gap-2">
                                <span className="text-blue-600 mt-0.5">•</span>
                                <span>{reason}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Credentials */}
                      {match.candidate.credentials && (
                        <div className="mt-3 flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">
                            <strong>Credentials:</strong> {match.candidate.credentials}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
