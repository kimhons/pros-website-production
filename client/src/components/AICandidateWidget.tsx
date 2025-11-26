import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { 
  Sparkles, 
  TrendingUp, 
  Mail, 
  Eye, 
  X, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  RefreshCw
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AICandidateWidget() {
  const [limit] = useState(3);
  const { data: recommendations, isLoading, refetch, isRefetching } = trpc.employer.getAIRecommendations.useQuery(
    { limit },
    {
      refetchOnWindowFocus: false,
    }
  );

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 60) return "text-blue-600 bg-blue-50 border-blue-200";
    if (score >= 40) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-gray-600 bg-gray-50 border-gray-200";
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case "interview":
        return "bg-green-100 text-green-800 border-green-300";
      case "review":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "consider":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "pass":
        return "bg-gray-100 text-gray-800 border-gray-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const handleRefresh = () => {
    refetch();
    toast.info("Refreshing recommendations...");
  };

  if (isLoading) {
    return (
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-600" />
                AI-Recommended Candidates
              </CardTitle>
              <CardDescription>
                Intelligent candidate ranking powered by AI
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-600" />
                AI-Recommended Candidates
              </CardTitle>
              <CardDescription>
                Intelligent candidate ranking powered by AI
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefetching}
            >
              {isRefetching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">No active applications to analyze</p>
            <p className="text-sm text-gray-500">
              AI recommendations will appear here when candidates apply to your jobs
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-600" />
              AI-Recommended Candidates
            </CardTitle>
            <CardDescription>
              Top {recommendations.length} candidates ranked by AI analysis
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefetching}
          >
            {isRefetching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((candidate, index) => (
          <Card key={candidate.applicationId} className="border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{candidate.candidateName}</h3>
                    <Badge variant="outline" className={getActionColor(candidate.recommendedAction)}>
                      {candidate.recommendedAction.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">{candidate.jobTitle}</p>
                </div>
                <div className={`px-4 py-2 rounded-lg border-2 ${getScoreColor(candidate.overallScore)}`}>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{candidate.overallScore}</div>
                    <div className="text-xs">Match Score</div>
                  </div>
                </div>
              </div>

              {/* AI Insight */}
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-900 italic">{candidate.aiInsight}</p>
                </div>
              </div>

              {/* Score Breakdown */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                <div className="text-center p-2 bg-white rounded border">
                  <div className="text-lg font-semibold text-gray-900">{candidate.matchScore}</div>
                  <div className="text-xs text-gray-600">Match</div>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <div className="text-lg font-semibold text-gray-900">{candidate.experienceScore}</div>
                  <div className="text-xs text-gray-600">Experience</div>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <div className="text-lg font-semibold text-gray-900">{candidate.skillsScore}</div>
                  <div className="text-xs text-gray-600">Skills</div>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <div className="text-lg font-semibold text-gray-900">{candidate.cultureFitScore}</div>
                  <div className="text-xs text-gray-600">Culture Fit</div>
                </div>
              </div>

              {/* Key Highlights */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  <TrendingUp className="h-4 w-4" />
                  Key Highlights
                </h4>
                <ul className="space-y-1">
                  {candidate.keyHighlights.slice(0, 3).map((highlight, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Match Reasons */}
              {candidate.matchReasons.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Why They Match</h4>
                  <ul className="space-y-1">
                    {candidate.matchReasons.slice(0, 2).map((reason, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-blue-600">•</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Potential Concerns */}
              {candidate.potentialConcerns.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                    Areas to Explore
                  </h4>
                  <ul className="space-y-1">
                    {candidate.potentialConcerns.slice(0, 2).map((concern, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-yellow-600">•</span>
                        <span>{concern}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Confidence Badge */}
              <div className="mb-4">
                <Badge variant="outline" className="text-xs">
                  AI Confidence: {candidate.confidence}%
                </Badge>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2 pt-4 border-t">
                <Button 
                  size="sm" 
                  className="flex-1"
                  onClick={() => toast.info("Opening application details...")}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Profile
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => toast.info("Opening email client...")}
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Contact
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => toast.info("Candidate removed from recommendations")}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
