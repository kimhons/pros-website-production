import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Award, Eye, ExternalLink, TrendingUp } from "lucide-react";
import { useParams, useLocation } from "wouter";
import { Helmet } from "react-helmet-async";
import AssessmentRadarChart from "@/components/AssessmentRadarChart";
import { APP_LOGO, APP_TITLE } from "@/const";

/**
 * Public assessment results page
 * Accessible via share link without authentication
 */
export default function PublicAssessmentResults() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const shareToken = params.token || '';

  const { data: assessment, isLoading, error } = trpc.assessment.getPublicAssessment.useQuery(
    { shareToken },
    { enabled: !!shareToken }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Assessment Not Available</CardTitle>
            <CardDescription>
              {error?.message || 'This assessment is no longer publicly shared or does not exist.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")}>Return Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Get top 3 strengths
  const dimensionEntries = Object.entries(assessment.dimensionScores).sort((a, b) => b[1] - a[1]);
  const topStrengths = dimensionEntries.slice(0, 3);

  // Prepare meta tag content
  const pageUrl = `${window.location.origin}/share/${shareToken}`;
  const pageTitle = `Professional Assessment Results - ${assessment.jobTitle} | ${APP_TITLE}`;
  const pageDescription = `View professional assessment results: ${Number(assessment.overallScore).toFixed(1)}/5.0 overall score with ${Number(assessment.compatibilityScore).toFixed(1)}% role compatibility. Top strengths: ${topStrengths.map(([d]) => d).join(', ')}.`;
  const ogImageUrl = `${window.location.origin}/api/og-image/${shareToken}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <Helmet>
        {/* Primary Meta Tags */}
        <title>{pageTitle}</title>
        <meta name="title" content={pageTitle} />
        <meta name="description" content={pageDescription} />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content={APP_TITLE} />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={pageUrl} />
        <meta property="twitter:title" content={pageTitle} />
        <meta property="twitter:description" content={pageDescription} />
        <meta property="twitter:image" content={ogImageUrl} />

        {/* Additional SEO */}
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={pageUrl} />
      </Helmet>

      {/* Header with PROS branding */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            {APP_LOGO && (
              <img src={APP_LOGO} alt={APP_TITLE} className="h-10 w-10" />
            )}
            <div>
              <h2 className="text-lg font-bold">{APP_TITLE}</h2>
              <p className="text-xs text-muted-foreground">Professional Assessment Results</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Eye className="h-4 w-4" />
            <span>{assessment.shareViewCount} views</span>
          </div>
        </div>
      </div>

      <div className="container max-w-6xl py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2">Professional Assessment Results</h1>
          <p className="text-muted-foreground">
            {assessment.jobTitle} • Completed {new Date(assessment.completedAt!).toLocaleDateString()}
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
            <CardTitle>Professional Dimension Profile</CardTitle>
            <CardDescription>Scores across 10 key professional dimensions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] flex items-center justify-center">
              <AssessmentRadarChart
                dimensionScores={assessment.dimensionScores}
              />
            </div>
          </CardContent>
        </Card>

        {/* Top Strengths */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Top Professional Strengths
            </CardTitle>
            <CardDescription>Highest scoring dimensions</CardDescription>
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

        {/* CTA Section */}
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <h3 className="text-2xl font-bold">Discover Your Professional Strengths</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Take our comprehensive 60-question behavioral assessment to gain insights into your professional capabilities 
                and identify opportunities for growth in radiation oncology.
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Button size="lg" onClick={() => setLocation("/careers")}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Open Positions
                </Button>
                <Button size="lg" variant="outline" onClick={() => setLocation("/")}>
                  Learn More About PROS
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer Note */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>
            This assessment evaluates professional competencies across clinical precision, safety culture, 
            teamwork, stress management, ethical decision-making, continuous learning, leadership, 
            technical problem-solving, cultural sensitivity, and organizational commitment.
          </p>
        </div>
      </div>
    </div>
  );
}
