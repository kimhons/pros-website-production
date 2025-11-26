import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Download, TrendingUp, Award, Target, Share2, Copy, Check, Eye, Link as LinkIcon, X, Trophy, Medal } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useParams, useLocation, Link } from "wouter";
import AssessmentRadarChart from "@/components/AssessmentRadarChart";
import { ResumeUpload } from "@/components/ResumeUpload";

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
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">Your Assessment Results</h1>
              <p className="text-muted-foreground">
                Completed on {new Date(assessment.completedAt!).toLocaleDateString()} • {assessment.jobTitle}
              </p>
            </div>
            <Badge variant="outline" className="bg-[#0077b5]/10 text-[#0077b5] border-[#0077b5]/30 px-3 py-1.5">
              <svg className="h-4 w-4 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              LinkedIn Shareable Certification
            </Badge>
          </div>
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

        {/* Share Results Section */}
        <ShareResultsSection assessmentId={assessmentId} />

        {/* Leaderboard Section */}
        <LeaderboardSection assessmentId={assessmentId} assessment={assessment} />

        {/* Resume Upload Section */}
        <ResumeUpload />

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
 * Share Results Section Component
 */
function ShareResultsSection({ assessmentId }: { assessmentId: number }) {
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const { mutate: generateLink, isPending: generating } = trpc.assessment.generateShareLink.useMutation({
    onSuccess: (data) => {
      setIsSharing(true);
      toast.success('Share link generated successfully!');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to generate share link');
    }
  });

  const { mutate: revokeLink, isPending: revoking } = trpc.assessment.revokeShareLink.useMutation({
    onSuccess: () => {
      setIsSharing(false);
      toast.success('Share link revoked successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to revoke share link');
    }
  });

  // Check if already shared by querying the assessment
  const { data: myAssessment } = trpc.assessment.getMyAssessment.useQuery({ assessmentId });
  const shareUrl = myAssessment?.shareToken 
    ? `${window.location.origin}/share/${myAssessment.shareToken}` 
    : '';
  const isPubliclyShared = myAssessment?.isPubliclyShared === 1;

  const handleCopyLink = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleGenerateLink = () => {
    generateLink({ assessmentId });
  };

  const handleRevokeLink = () => {
    revokeLink({ assessmentId });
  };

  return (
    <Card className="mb-8 print:hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="h-5 w-5" />
          Share Your Results
        </CardTitle>
        <CardDescription>
          Share your assessment results publicly via a unique link
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!isPubliclyShared ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Generate a public link to share your professional assessment results on social media, 
              your resume, or with potential employers. You can revoke access at any time.
            </p>
            <Button onClick={handleGenerateLink} disabled={generating}>
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <LinkIcon className="h-4 w-4 mr-2" />
                  Generate Share Link
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-green-600">
              <Check className="h-4 w-4" />
              <span>Your results are publicly shared</span>
            </div>
            
            {myAssessment?.shareViewCount !== undefined && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Eye className="h-4 w-4" />
                <span>{myAssessment.shareViewCount} views</span>
              </div>
            )}

            <div className="flex gap-2">
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 px-3 py-2 text-sm border rounded-md bg-muted"
                />
                <Button onClick={handleCopyLink} variant="outline" size="sm">
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Social Media Share Buttons */}
            <div className="border-t pt-4">
              <p className="text-sm font-medium mb-3">Share on social media:</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Enhanced LinkedIn share with UTM tracking
                    const shareUrlWithUTM = `${shareUrl}?utm_source=linkedin&utm_medium=social&utm_campaign=assessment_share`;
                    window.open(
                      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrlWithUTM)}`,
                      '_blank',
                      'width=600,height=400'
                    );
                    toast.success('Opening LinkedIn share dialog...');
                  }}
                >
                  <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  Share on LinkedIn
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const text = `I completed a professional assessment with ${myAssessment?.overallScore ? Number(myAssessment.overallScore).toFixed(1) : ''}/5.0 overall score! #ProfessionalDevelopment #RadiationOncology`;
                    window.open(
                      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
                      '_blank',
                      'width=600,height=400'
                    );
                  }}
                >
                  <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    window.open(
                      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
                      '_blank',
                      'width=600,height=400'
                    );
                  }}
                >
                  <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  Facebook
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const subject = 'My Professional Assessment Results';
                    const body = `I wanted to share my professional assessment results with you:\n\n${shareUrl}\n\nI scored ${myAssessment?.overallScore ? Number(myAssessment.overallScore).toFixed(1) : ''}/5.0 overall with ${myAssessment?.compatibilityScore ? Number(myAssessment.compatibilityScore).toFixed(1) : ''}% role compatibility.`;
                    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                  }}
                >
                  <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Email
                </Button>
              </div>
            </div>

            {/* LinkedIn Add to Profile */}
            <div className="border-t pt-4">
              <p className="text-sm font-medium mb-3">Add to your LinkedIn profile:</p>
              <Button
                variant="default"
                size="sm"
                className="bg-[#0077b5] hover:bg-[#006399] text-white"
                onClick={() => {
                  const certificationName = `Professional Assessment - ${myAssessment?.jobTitle || 'Healthcare Professional'}`;
                  const issuingOrg = encodeURIComponent('Precision Radiation Oncology Solutions (PROS)');
                  const issueDate = myAssessment?.completedAt ? new Date(myAssessment.completedAt) : new Date();
                  const issueMonth = String(issueDate.getMonth() + 1).padStart(2, '0');
                  const issueYear = issueDate.getFullYear();
                  const certUrl = encodeURIComponent(shareUrl);
                  const certId = `PROS-${myAssessment?.id || ''}`;
                  
                  // LinkedIn Add to Profile URL for certifications
                  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(certificationName)}&organizationName=${issuingOrg}&issueYear=${issueYear}&issueMonth=${issueMonth}&certUrl=${certUrl}&certId=${encodeURIComponent(certId)}`;
                  
                  window.open(linkedInUrl, '_blank', 'width=600,height=600');
                  toast.success('Opening LinkedIn to add certification...');
                }}
              >
                <svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                Add Certification to LinkedIn Profile
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                This will add your professional assessment certification to your LinkedIn profile's certifications section.
              </p>
            </div>

            <div className="flex gap-2 border-t pt-4">
              <Button 
                onClick={handleRevokeLink} 
                variant="destructive" 
                size="sm"
                disabled={revoking}
              >
                {revoking ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Revoking...
                  </>
                ) : (
                  <>
                    <X className="h-4 w-4 mr-2" />
                    Revoke Link
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Leaderboard Section Component
 */
function LeaderboardSection({ assessmentId, assessment }: { assessmentId: number; assessment: any }) {
  const [displayName, setDisplayName] = useState(assessment.leaderboardDisplayName || '');
  const [showOnLeaderboard, setShowOnLeaderboard] = useState(!!assessment.showOnLeaderboard);
  const utils = trpc.useUtils();

  const { mutate: updateConsent, isPending } = trpc.assessment.updateLeaderboardConsent.useMutation({
    onSuccess: () => {
      utils.assessment.getMyAssessment.invalidate({ assessmentId });
      toast.success(showOnLeaderboard ? 'Joined the leaderboard!' : 'Removed from leaderboard');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update leaderboard settings');
      // Revert toggle on error
      setShowOnLeaderboard(!showOnLeaderboard);
    }
  });

  const { data: leaderboard } = trpc.assessment.getLeaderboard.useQuery({
    timePeriod: 'all',
    limit: 100
  });

  // Find current user's rank
  const myRank = leaderboard?.findIndex(entry => entry.id === assessmentId);
  const currentRank = myRank !== undefined && myRank >= 0 ? myRank + 1 : null;

  const handleToggle = () => {
    const newValue = !showOnLeaderboard;
    setShowOnLeaderboard(newValue);
    updateConsent({
      assessmentId,
      showOnLeaderboard: newValue,
      displayName: displayName || undefined
    });
  };

  const handleUpdateDisplayName = () => {
    updateConsent({
      assessmentId,
      showOnLeaderboard,
      displayName: displayName || undefined
    });
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          <CardTitle>Leaderboard</CardTitle>
        </div>
        <CardDescription>
          Showcase your skills on the public leaderboard and compete with top radiation oncology professionals
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Opt-in Toggle */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex-1">
              <p className="font-medium mb-1">Show on Public Leaderboard</p>
              <p className="text-sm text-muted-foreground">
                Allow your results to be displayed on the public leaderboard
              </p>
            </div>
            <Button
              variant={showOnLeaderboard ? "default" : "outline"}
              size="sm"
              onClick={handleToggle}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : showOnLeaderboard ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Enabled
                </>
              ) : (
                'Enable'
              )}
            </Button>
          </div>

          {/* Display Name Customization */}
          {showOnLeaderboard && (
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Display Name (optional)
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Leave blank to use your account name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={100}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUpdateDisplayName}
                    disabled={isPending || displayName === assessment.leaderboardDisplayName}
                  >
                    Update
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Customize how your name appears on the leaderboard
                </p>
              </div>

              {/* Current Rank */}
              {currentRank && (
                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Your Current Rank</p>
                      <div className="flex items-center gap-2">
                        {currentRank === 1 && <Trophy className="h-6 w-6 text-yellow-500" />}
                        {currentRank === 2 && <Medal className="h-6 w-6 text-gray-400" />}
                        {currentRank === 3 && <Medal className="h-6 w-6 text-amber-600" />}
                        {currentRank > 3 && <TrendingUp className="h-6 w-6 text-primary" />}
                        <span className="text-2xl font-bold text-primary">#{currentRank}</span>
                        <span className="text-muted-foreground">of {leaderboard?.length || 0}</span>
                      </div>
                    </div>
                    <Link href="/leaderboard">
                      <Button variant="outline" size="sm">
                        View Full Leaderboard
                      </Button>
                    </Link>
                  </div>
                </div>
              )}

              {!currentRank && (
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Your rank will appear here once the leaderboard is updated.
                  </p>
                  <Link href="/leaderboard">
                    <Button variant="link" className="p-0 h-auto text-sm">
                      View Full Leaderboard →
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          {!showOnLeaderboard && (
            <div className="p-4 bg-muted/50 rounded-lg text-center">
              <Trophy className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground mb-3">
                Enable leaderboard visibility to showcase your professional skills and compete with top performers!
              </p>
              <Link href="/leaderboard">
                <Button variant="link" className="p-0 h-auto text-sm">
                  Preview Leaderboard →
                </Button>
              </Link>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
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
