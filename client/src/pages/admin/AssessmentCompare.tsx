import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, AlertTriangle, CheckCircle2, TrendingUp, TrendingDown } from "lucide-react";
import AssessmentRadarChart from "@/components/AssessmentRadarChart";

export default function AssessmentCompare() {
  const [location, setLocation] = useLocation();
  
  // Parse assessment IDs from query string
  const params = new URLSearchParams(location.split('?')[1]);
  const idsParam = params.get('ids');
  const assessmentIds = idsParam ? idsParam.split(',').map(id => parseInt(id)) : [];

  // Fetch all assessments
  const { data: assessments, isLoading } = trpc.assessment.getAllCompleted.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Filter to selected assessments
  const selectedAssessments = assessments?.filter(a => assessmentIds.includes(a.id)) || [];

  if (selectedAssessments.length < 2) {
    return (
      <div className="container py-8">
        <Card>
          <CardHeader>
            <CardTitle>Invalid Comparison</CardTitle>
            <CardDescription>
              Please select 2-3 assessments to compare.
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

  // Helper to get dimension scores
  const getDimensionScores = (assessment: typeof selectedAssessments[0]) => ({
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
  });

  const getScoreColor = (score: number) => {
    if (score >= 4) return "text-green-600";
    if (score >= 3) return "text-yellow-600";
    return "text-red-600";
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  // Calculate dimension averages and find best/worst for each dimension
  const dimensionNames = Object.keys(getDimensionScores(selectedAssessments[0]));
  const dimensionComparison = dimensionNames.map(dimension => {
    const scores = selectedAssessments.map(a => {
      const dimScores = getDimensionScores(a);
      return dimScores[dimension as keyof typeof dimScores];
    });
    const maxScore = Math.max(...scores);
    const minScore = Math.min(...scores);
    const bestIndex = scores.indexOf(maxScore);
    const worstIndex = scores.indexOf(minScore);
    
    return {
      dimension,
      scores,
      maxScore,
      minScore,
      bestIndex,
      worstIndex,
      range: maxScore - minScore
    };
  });

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            onClick={() => setLocation("/admin/assessments")}
            className="mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Assessments
          </Button>
          <h1 className="text-3xl font-bold text-navy">Candidate Comparison</h1>
          <p className="text-muted-foreground">
            Comparing {selectedAssessments.length} candidates side-by-side
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className={`grid grid-cols-1 md:grid-cols-${selectedAssessments.length} gap-4`}>
        {selectedAssessments.map((assessment, index) => {
          const overallScore = Number(assessment.overallScore);
          const compatibilityScore = Number(assessment.compatibilityScore);
          const hasRedFlags = assessment.redFlags && assessment.redFlags.length > 0;

          return (
            <Card key={assessment.id} className="border-2">
              <CardHeader>
                <CardTitle className="text-lg">
                  Candidate {String.fromCharCode(65 + index)}
                </CardTitle>
                <CardDescription>
                  Application #{assessment.applicationId}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Overall Score</div>
                  <div className={`text-3xl font-bold ${getScoreColor(overallScore)}`}>
                    {overallScore.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground">/ 5.0</div>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground mb-1">Compatibility</div>
                  <div className={`text-3xl font-bold ${getCompatibilityColor(compatibilityScore)}`}>
                    {compatibilityScore.toFixed(0)}%
                  </div>
                </div>

                <div>
                  {hasRedFlags ? (
                    <Badge variant="destructive" className="gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      {assessment.redFlags!.length} Red Flag{assessment.redFlags!.length > 1 ? 's' : ''}
                    </Badge>
                  ) : (
                    <Badge variant="default" className="gap-1 bg-green-600">
                      <CheckCircle2 className="h-3 w-3" />
                      No Issues
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Radar Charts */}
      <Card>
        <CardHeader>
          <CardTitle>Dimension Comparison - Radar Charts</CardTitle>
          <CardDescription>
            Visual comparison of scores across all 10 assessment dimensions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className={`grid grid-cols-1 md:grid-cols-${selectedAssessments.length} gap-6`}>
            {selectedAssessments.map((assessment, index) => (
              <div key={assessment.id}>
                <AssessmentRadarChart
                  dimensionScores={getDimensionScores(assessment)}
                  title={`Candidate ${String.fromCharCode(65 + index)}`}
                  showLegend={false}
                  height={350}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dimension-by-Dimension Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Dimension-by-Dimension Analysis</CardTitle>
          <CardDescription>
            Detailed score comparison for each assessment dimension
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dimensionComparison.map(({ dimension, scores, maxScore, minScore, bestIndex, worstIndex, range }) => (
              <div key={dimension} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-navy">{dimension}</h3>
                  <Badge variant="outline">
                    Range: {range.toFixed(2)}
                  </Badge>
                </div>
                
                <div className={`grid grid-cols-${selectedAssessments.length} gap-4`}>
                  {scores.map((score, index) => {
                    const isBest = index === bestIndex && range > 0.3;
                    const isWorst = index === worstIndex && range > 0.3;
                    
                    return (
                      <div key={index} className="text-center">
                        <div className="text-xs text-muted-foreground mb-1">
                          Candidate {String.fromCharCode(65 + index)}
                        </div>
                        <div className={`text-2xl font-bold ${getScoreColor(score)}`}>
                          {score.toFixed(2)}
                        </div>
                        {isBest && (
                          <Badge variant="default" className="mt-2 gap-1 bg-green-600">
                            <TrendingUp className="h-3 w-3" />
                            Highest
                          </Badge>
                        )}
                        {isWorst && (
                          <Badge variant="outline" className="mt-2 gap-1">
                            <TrendingDown className="h-3 w-3" />
                            Lowest
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Progress bars */}
                <div className={`grid grid-cols-${selectedAssessments.length} gap-4 mt-3`}>
                  {scores.map((score, index) => (
                    <div key={index} className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${score >= 4 ? 'bg-green-600' : score >= 3 ? 'bg-yellow-600' : score >= 2 ? 'bg-orange-600' : 'bg-red-600'}`}
                        style={{ width: `${(score / 5) * 100}%` }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Overall Recommendation */}
      <Card className="border-2 border-primary">
        <CardHeader>
          <CardTitle>Comparison Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {selectedAssessments.map((assessment, index) => {
              const overallScore = Number(assessment.overallScore);
              const compatibilityScore = Number(assessment.compatibilityScore);
              const hasRedFlags = assessment.redFlags && assessment.redFlags.length > 0;
              
              let recommendation = "";
              if (!hasRedFlags && compatibilityScore >= 80 && overallScore >= 4) {
                recommendation = "Top candidate with excellent scores across all dimensions.";
              } else if (!hasRedFlags && compatibilityScore >= 70) {
                recommendation = "Strong candidate with good overall performance.";
              } else if (hasRedFlags) {
                recommendation = `Has ${assessment.redFlags!.length} area(s) of concern that should be discussed.`;
              } else {
                recommendation = "Moderate fit with room for development.";
              }

              return (
                <div key={assessment.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="font-bold text-lg text-primary">
                    {String.fromCharCode(65 + index)}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-navy mb-1">
                      Application #{assessment.applicationId}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {recommendation}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
