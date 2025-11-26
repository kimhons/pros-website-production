import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, TrendingUp, TrendingDown, Award, Target } from "lucide-react";
import { useParams, useLocation } from "wouter";
import AssessmentRadarChart from "@/components/AssessmentRadarChart";

/**
 * Candidate self-assessment results portal
 * Allows candidates to view their completed assessment with personalized insights
 */
export default function MyAssessment() {
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const [, setLocation] = useLocation();
  const assessmentId = params.id ? parseInt(params.id) : 0;

  const { data: assessment, isLoading, error } = trpc.assessment.getMyAssessment.useQuery(
    { assessmentId },
    { enabled: !!user && assessmentId > 0 }
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Assessment Not Available</CardTitle>
            <CardDescription>{error.message}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")}>Return Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!assessment) {
    return null;
  }

  // Get top 3 strengths and areas for growth
  const dimensionEntries = Object.entries(assessment.dimensionScores).sort((a, b) => b[1] - a[1]);
  const topStrengths = dimensionEntries.slice(0, 3);
  const areasForGrowth = dimensionEntries.slice(-3).reverse();

  // Generate personalized recommendations
  const recommendations = generateRecommendations(assessment.dimensionScores, assessment.redFlags);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container max-w-6xl py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Your Assessment Results</h1>
          <p className="text-muted-foreground">
            Completed on {new Date(assessment.completedAt!).toLocaleDateString()} • {assessment.jobTitle}
          </p>
        </div>

        {/* Overall Score Card */}
        <Card className="mb-8 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-6 w-6 text-primary" />
              Overall Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Overall Score</p>
                <p className="text-4xl font-bold text-primary">
                  {Number(assessment.overallScore).toFixed(1)}<span className="text-2xl">/5.0</span>
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Role Compatibility</p>
                <p className="text-4xl font-bold text-green-600">
                  {Number(assessment.compatibilityScore).toFixed(1)}<span className="text-2xl">%</span>
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completion Time</p>
                <p className="text-4xl font-bold">
                  {assessment.timeSpentMinutes}<span className="text-2xl text-muted-foreground">min</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Radar Chart */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Dimension Profile</CardTitle>
            <CardDescription>Your scores across 10 professional dimensions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] flex items-center justify-center">
              <AssessmentRadarChart
                dimensionScores={assessment.dimensionScores}
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Top Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Your Top Strengths
              </CardTitle>
              <CardDescription>Areas where you excel</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topStrengths.map(([dimension, score], index) => (
                  <div key={dimension} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-700 font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{dimension}</p>
                        <p className="text-sm text-muted-foreground">Score: {Number(score).toFixed(1)}/5.0</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      Strong
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Areas for Growth */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Development Opportunities
              </CardTitle>
              <CardDescription>Areas with potential for growth</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {areasForGrowth.map(([dimension, score], index) => (
                  <div key={dimension} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{dimension}</p>
                        <p className="text-sm text-muted-foreground">Score: {Number(score).toFixed(1)}/5.0</p>
                      </div>
                    </div>
                    {assessment.redFlags.includes(dimension) ? (
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                        Focus Area
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        Develop
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Personalized Recommendations */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Personalized Development Recommendations</CardTitle>
            <CardDescription>Based on your assessment results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recommendations.map((rec, index) => (
                <div key={index} className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold mb-2">{rec.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {rec.actions.map((action, i) => (
                      <Badge key={i} variant="secondary">{action}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4 print:hidden">
          <Button onClick={handlePrint} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download Results
          </Button>
          <Button onClick={() => setLocation("/")}>
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Generate personalized recommendations based on scores
 */
function generateRecommendations(
  dimensionScores: Record<string, number>,
  redFlags: string[]
): Array<{ title: string; description: string; actions: string[] }> {
  const recommendations: Array<{ title: string; description: string; actions: string[] }> = [];

  // Recommendations based on red flags
  if (redFlags.includes("Clinical Precision")) {
    recommendations.push({
      title: "Enhance Clinical Precision & Attention to Detail",
      description: "Focus on developing systematic approaches to quality assurance and documentation practices.",
      actions: ["Complete AAPM TG-142 QA training", "Practice chart checking protocols", "Shadow senior physicists"]
    });
  }

  if (redFlags.includes("Safety Culture")) {
    recommendations.push({
      title: "Strengthen Safety Culture Awareness",
      description: "Develop a proactive mindset toward error prevention and incident reporting.",
      actions: ["Study ASTRO safety guidelines", "Participate in safety huddles", "Review incident case studies"]
    });
  }

  if (redFlags.includes("Teamwork")) {
    recommendations.push({
      title: "Build Collaborative Communication Skills",
      description: "Enhance your ability to work effectively in multidisciplinary teams.",
      actions: ["Join cross-functional projects", "Practice active listening", "Seek feedback from colleagues"]
    });
  }

  if (redFlags.includes("Stress Management")) {
    recommendations.push({
      title: "Develop Stress Management Strategies",
      description: "Build resilience and coping mechanisms for high-pressure clinical environments.",
      actions: ["Learn mindfulness techniques", "Establish work-life boundaries", "Connect with peer support groups"]
    });
  }

  if (redFlags.includes("Leadership")) {
    recommendations.push({
      title: "Cultivate Leadership Capabilities",
      description: "Take initiative and develop skills to guide and mentor others.",
      actions: ["Volunteer for committee roles", "Mentor junior staff", "Lead quality improvement projects"]
    });
  }

  // General recommendations for all candidates
  recommendations.push({
    title: "Continue Professional Development",
    description: "Stay current with evolving technologies and best practices in radiation oncology.",
    actions: ["Attend ASTRO/AAPM conferences", "Complete continuing education", "Read current literature"]
  });

  return recommendations;
}
