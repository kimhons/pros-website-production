import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, AlertTriangle, CheckCircle2, TrendingUp, Clock, Calendar, Plus } from "lucide-react";
import { format } from "date-fns";
import AssessmentRadarChart from "@/components/AssessmentRadarChart";
import { AssessmentExpirationBadge } from "@/components/AssessmentExpirationBadge";
import { NotesSection } from "@/components/NotesSection";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function AssessmentDetail() {
  const [, params] = useRoute("/admin/assessments/:id");
  const [, setLocation] = useLocation();
  const assessmentId = params?.id ? parseInt(params.id) : 0;
  const { user } = useAuth();

  const { data, isLoading, refetch } = trpc.assessment.getAssessment.useQuery({
    assessmentId
  });

  const extendDeadlineMutation = trpc.assessment.extendDeadline.useMutation({
    onSuccess: (result) => {
      toast.success(result.message);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to extend deadline: ${error.message}`);
    }
  });

  const handleExtendDeadline = (days: number) => {
    if (!data?.assessment) return;
    extendDeadlineMutation.mutate({
      assessmentId: data.assessment.id,
      additionalDays: days
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container py-8">
        <Card>
          <CardHeader>
            <CardTitle>Assessment Not Found</CardTitle>
            <CardDescription>
              The requested assessment could not be found.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/admin/assessments")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Assessments
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { assessment, responses, isExpired, expiresAt, daysUntilExpiration } = data;

  // Calculate dimension scores from assessment
  const dimensionScores: Record<string, number> = {
    "Clinical Precision": Number(assessment.clinicalPrecision) || 0,
    "Safety Culture": Number(assessment.safetyCulture) || 0,
    "Teamwork": Number(assessment.teamwork) || 0,
    "Stress Management": Number(assessment.stressManagement) || 0,
    "Ethical Decision-Making": Number(assessment.ethicalDecisionMaking) || 0,
    "Continuous Learning": Number(assessment.continuousLearning) || 0,
    "Leadership": Number(assessment.leadership) || 0,
    "Technical Problem-Solving": Number(assessment.technicalProblemSolving) || 0,
    "Cultural Sensitivity": Number(assessment.culturalSensitivity) || 0,
    "Organizational Commitment": Number(assessment.organizationalCommitment) || 0
  };

  // Identify red flags (scores < 2.5)
  const redFlags = Object.entries(dimensionScores)
    .filter(([_, score]) => score < 2.5)
    .map(([dimension]) => dimension);

  const overallScore = Number(assessment.overallScore);
  const compatibilityScore = Number(assessment.compatibilityScore);

  const getScoreColor = (score: number) => {
    if (score >= 4) return "text-green-600";
    if (score >= 3) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 4) return { variant: "default" as const, label: "Excellent", className: "bg-green-600" };
    if (score >= 3) return { variant: "default" as const, label: "Good", className: "bg-yellow-600" };
    if (score >= 2) return { variant: "default" as const, label: "Fair", className: "bg-orange-600" };
    return { variant: "destructive" as const, label: "Needs Improvement", className: "" };
  };

  const getCompatibilityBadge = (score: number) => {
    if (score >= 80) return { variant: "default" as const, label: "High Match", className: "bg-green-600" };
    if (score >= 60) return { variant: "default" as const, label: "Moderate Match", className: "bg-yellow-600" };
    return { variant: "default" as const, label: "Low Match", className: "bg-orange-600" };
  };

  const getRecommendation = () => {
    if (redFlags.length === 0 && compatibilityScore >= 80) {
      return {
        level: "Highly Recommended",
        color: "text-green-600",
        icon: <CheckCircle2 className="h-5 w-5" />,
        description: "This candidate demonstrates excellent alignment with the role requirements across all dimensions. Strong fit for the position with no concerning areas identified."
      };
    } else if (redFlags.length === 0 && compatibilityScore >= 60) {
      return {
        level: "Recommended",
        color: "text-blue-600",
        icon: <TrendingUp className="h-5 w-5" />,
        description: "This candidate shows good overall compatibility with the role. All dimension scores are within acceptable ranges. Consider for interview."
      };
    } else if (redFlags.length <= 2) {
      return {
        level: "Conditional",
        color: "text-yellow-600",
        icon: <AlertTriangle className="h-5 w-5" />,
        description: `This candidate shows potential but has ${redFlags.length} area(s) of concern. Consider discussing these dimensions during the interview to assess development potential.`
      };
    } else {
      return {
        level: "Not Recommended",
        color: "text-red-600",
        icon: <AlertTriangle className="h-5 w-5" />,
        description: `This candidate has ${redFlags.length} red flags indicating significant gaps in key competencies. Recommend exploring other candidates unless specific circumstances warrant further consideration.`
      };
    }
  };

  const recommendation = getRecommendation();
  const scoreBadge = getScoreBadge(overallScore);
  const compatibilityBadge = getCompatibilityBadge(compatibilityScore);

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        {!assessment.completedAt && expiresAt && (
          <div className="absolute top-4 right-4 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExtendDeadline(7)}
              disabled={extendDeadlineMutation.isPending}
            >
              <Plus className="h-4 w-4 mr-1" />
              +7 Days
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExtendDeadline(14)}
              disabled={extendDeadlineMutation.isPending}
            >
              <Plus className="h-4 w-4 mr-1" />
              +14 Days
            </Button>
          </div>
        )}
        <div>
          <Button
            variant="ghost"
            onClick={() => setLocation("/admin/assessments")}
            className="mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Assessments
          </Button>
          <h1 className="text-3xl font-bold text-navy">Assessment Report</h1>
          <div className="flex items-center gap-3">
            <p className="text-muted-foreground">
              Application #{assessment.applicationId} • Job ID: {assessment.jobId}
            </p>
            {expiresAt && (
              <AssessmentExpirationBadge
                expiresAt={expiresAt}
                completedAt={assessment.completedAt}
              />
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Overall Score</CardDescription>
            <CardTitle className={`text-3xl ${getScoreColor(overallScore)}`}>
              {overallScore.toFixed(2)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={scoreBadge.variant} className={scoreBadge.className}>
              {scoreBadge.label}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Role Compatibility</CardDescription>
            <CardTitle className="text-3xl text-primary">
              {compatibilityScore.toFixed(0)}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={compatibilityBadge.variant} className={compatibilityBadge.className}>
              {compatibilityBadge.label}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Time Spent</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              <Clock className="h-6 w-6" />
              {assessment.timeSpentMinutes}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">minutes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completed</CardDescription>
            <CardTitle className="text-xl flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {assessment.completedAt && format(new Date(assessment.completedAt), "MMM d, yyyy")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {assessment.completedAt && format(new Date(assessment.completedAt), "h:mm a")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Hiring Recommendation */}
      <Card className="border-2">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className={recommendation.color}>
              {recommendation.icon}
            </div>
            <div>
              <CardTitle className={recommendation.color}>
                {recommendation.level}
              </CardTitle>
              <CardDescription className="mt-1">
                {recommendation.description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Red Flags */}
      {redFlags.length > 0 && (
        <Card className="border-2 border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              Red Flags Identified ({redFlags.length})
            </CardTitle>
            <CardDescription>
              The following dimensions scored below the acceptable threshold (2.5/5.0):
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {redFlags.map((dimension) => (
                <div key={dimension} className="flex items-center justify-between bg-white p-3 rounded-lg border border-red-200">
                  <span className="font-semibold text-navy">{dimension}</span>
                  <Badge variant="destructive">
                    {dimensionScores[dimension].toFixed(2)} / 5.0
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Radar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Dimension Breakdown</CardTitle>
          <CardDescription>
            Visual representation of scores across all 10 assessment dimensions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AssessmentRadarChart dimensionScores={dimensionScores} />
        </CardContent>
      </Card>

      {/* Detailed Dimension Scores */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Dimension Analysis</CardTitle>
          <CardDescription>
            Individual scores and performance indicators for each dimension
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(dimensionScores).map(([dimension, score]) => {
              const isRedFlag = score < 2.5;
              const badge = getScoreBadge(score);
              
              return (
                <div key={dimension} className={`p-4 rounded-lg border-2 ${isRedFlag ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-navy">{dimension}</h3>
                      {isRedFlag && (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Red Flag
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-2xl font-bold ${getScoreColor(score)}`}>
                        {score.toFixed(2)}
                      </span>
                      <Badge variant={badge.variant} className={badge.className}>
                        {badge.label}
                      </Badge>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${score >= 4 ? 'bg-green-600' : score >= 3 ? 'bg-yellow-600' : score >= 2 ? 'bg-orange-600' : 'bg-red-600'}`}
                      style={{ width: `${(score / 5) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Response Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Response Summary</CardTitle>
          <CardDescription>
            {responses.length} questions answered
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            <p>Assessment completed with all {responses.length} questions answered.</p>
            <p className="mt-2">
              Time per question: ~{assessment.timeSpentMinutes ? (assessment.timeSpentMinutes / responses.length).toFixed(1) : 'N/A'} minutes
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Admin Notes */}
      {user && (
        <NotesSection
          assessmentId={assessmentId}
          currentUserId={user.id}
        />
      )}
    </div>
  );
}
