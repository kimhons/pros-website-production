import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  RefreshCw,
  GitCompare,
  Save
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AICandidateWidget() {
  const [limit] = useState(3);
  const [selectedCandidates, setSelectedCandidates] = useState<number[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [comparisonName, setComparisonName] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const { data: recommendations, isLoading, refetch, isRefetching } = trpc.employer.getAIRecommendations.useQuery(
    { limit },
    {
      refetchOnWindowFocus: false,
    }
  );
  
  const { data: templates } = trpc.employer.getTemplates.useQuery();
  
  const saveComparisonMutation = trpc.employer.saveComparison.useMutation({
    onSuccess: () => {
      toast.success("Comparison saved successfully!");
      setShowSaveDialog(false);
      setComparisonName("");
    },
    onError: (error) => {
      toast.error(`Failed to save comparison: ${error.message}`);
    },
  });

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

  const toggleSelection = (applicationId: number) => {
    setSelectedCandidates(prev => {
      if (prev.includes(applicationId)) {
        return prev.filter(id => id !== applicationId);
      } else {
        if (prev.length >= 3) {
          toast.warning("You can compare up to 3 candidates at a time");
          return prev;
        }
        return [...prev, applicationId];
      }
    });
  };

  const handleCompare = () => {
    if (selectedCandidates.length < 2) {
      toast.error("Please select at least 2 candidates to compare");
      return;
    }
    setShowComparison(true);
  };

  const clearSelection = () => {
    setSelectedCandidates([]);
    setShowComparison(false);
  };

  const handleSaveComparison = () => {
    if (!comparisonName.trim()) {
      toast.error("Please enter a name for this comparison");
      return;
    }
    
    const selectedData = recommendations?.filter(c => 
      selectedCandidates.includes(c.applicationId)
    ) || [];
    
    saveComparisonMutation.mutate({
      name: comparisonName.trim(),
      candidateIds: selectedCandidates,
      comparisonData: selectedData,
    });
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
    <>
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
          <div className="flex items-center gap-2">
            {selectedCandidates.length > 0 && (
              <>
                <Badge variant="outline" className="bg-blue-100 text-blue-800">
                  {selectedCandidates.length} selected
                </Badge>
                <Button
                  size="sm"
                  onClick={handleCompare}
                  disabled={selectedCandidates.length < 2}
                >
                  <GitCompare className="h-4 w-4 mr-2" />
                  Compare
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearSelection}
                >
                  <X className="h-4 w-4" />
                </Button>
              </>
            )}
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
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((candidate, index) => (
          <Card key={candidate.applicationId} className="border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              {/* Header */}
              <div className="flex items-start gap-3 mb-4">
                <input
                  type="checkbox"
                  checked={selectedCandidates.includes(candidate.applicationId)}
                  onChange={() => toggleSelection(candidate.applicationId)}
                  className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <div className="flex-1 flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">{candidate.candidateName}</h3>
                      <Badge variant="outline" className={getActionColor(candidate.recommendedAction)}>
                        {candidate.recommendedAction.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{candidate.jobTitle}</p>
                  </div>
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

    {/* Comparison Modal */}
    <Dialog open={showComparison} onOpenChange={setShowComparison}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitCompare className="h-5 w-5" />
            Candidate Comparison
          </DialogTitle>
          <DialogDescription>
            Side-by-side comparison of {selectedCandidates.length} selected candidates
          </DialogDescription>
        </DialogHeader>

        {/* Template Selector */}
        {templates && templates.length > 0 && (
          <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
            <label className="text-sm font-medium">Evaluation Template:</label>
            <select
              value={selectedTemplateId || ""}
              onChange={(e) => setSelectedTemplateId(e.target.value ? parseInt(e.target.value) : null)}
              className="flex-1 px-3 py-2 border rounded-md text-sm"
            >
              <option value="">Default Scoring</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name} {template.isDefault === 1 && "(Default)"}
                </option>
              ))}
            </select>
            {selectedTemplateId && (
              <Badge variant="secondary" className="text-xs">
                Using Template Weights
              </Badge>
            )}
          </div>
        )}

        {(() => {
          const selectedData = recommendations?.filter(c => 
            selectedCandidates.includes(c.applicationId)
          ) || [];

          if (selectedData.length === 0) return null;

          return (
            <div className="space-y-6">
              {/* Score Comparison Table */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Score Comparison</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border p-3 text-left font-semibold">Metric</th>
                        {selectedData.map(candidate => (
                          <th key={candidate.applicationId} className="border p-3 text-center">
                            <div className="font-semibold">{candidate.candidateName}</div>
                            <div className="text-xs text-gray-600 font-normal">{candidate.jobTitle}</div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border p-3 font-medium">Overall Score</td>
                        {selectedData.map(candidate => {
                          const isHighest = candidate.overallScore === Math.max(...selectedData.map(c => c.overallScore));
                          return (
                            <td key={candidate.applicationId} className="border p-3 text-center">
                              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border-2 ${
                                isHighest ? 'bg-green-50 border-green-500 text-green-900 font-bold' : getScoreColor(candidate.overallScore)
                              }`}>
                                <span className="text-2xl">{candidate.overallScore}</span>
                                {isHighest && <CheckCircle className="h-5 w-5 text-green-600" />}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border p-3 font-medium">Match Score</td>
                        {selectedData.map(candidate => {
                          const isHighest = candidate.matchScore === Math.max(...selectedData.map(c => c.matchScore));
                          return (
                            <td key={candidate.applicationId} className="border p-3 text-center">
                              <span className={isHighest ? 'font-bold text-green-600' : ''}>
                                {candidate.matchScore}
                                {isHighest && ' ✓'}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="border p-3 font-medium">Experience Score</td>
                        {selectedData.map(candidate => {
                          const isHighest = candidate.experienceScore === Math.max(...selectedData.map(c => c.experienceScore));
                          return (
                            <td key={candidate.applicationId} className="border p-3 text-center">
                              <span className={isHighest ? 'font-bold text-green-600' : ''}>
                                {candidate.experienceScore}
                                {isHighest && ' ✓'}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border p-3 font-medium">Skills Score</td>
                        {selectedData.map(candidate => {
                          const isHighest = candidate.skillsScore === Math.max(...selectedData.map(c => c.skillsScore));
                          return (
                            <td key={candidate.applicationId} className="border p-3 text-center">
                              <span className={isHighest ? 'font-bold text-green-600' : ''}>
                                {candidate.skillsScore}
                                {isHighest && ' ✓'}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="border p-3 font-medium">Culture Fit Score</td>
                        {selectedData.map(candidate => {
                          const isHighest = candidate.cultureFitScore === Math.max(...selectedData.map(c => c.cultureFitScore));
                          return (
                            <td key={candidate.applicationId} className="border p-3 text-center">
                              <span className={isHighest ? 'font-bold text-green-600' : ''}>
                                {candidate.cultureFitScore}
                                {isHighest && ' ✓'}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border p-3 font-medium">AI Confidence</td>
                        {selectedData.map(candidate => {
                          const isHighest = candidate.confidence === Math.max(...selectedData.map(c => c.confidence));
                          return (
                            <td key={candidate.applicationId} className="border p-3 text-center">
                              <span className={isHighest ? 'font-bold text-green-600' : ''}>
                                {candidate.confidence}%
                                {isHighest && ' ✓'}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="border p-3 font-medium">Recommended Action</td>
                        {selectedData.map(candidate => (
                          <td key={candidate.applicationId} className="border p-3 text-center">
                            <Badge variant="outline" className={getActionColor(candidate.recommendedAction)}>
                              {candidate.recommendedAction.toUpperCase()}
                            </Badge>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* AI Insights Comparison */}
              <div>
                <h3 className="text-lg font-semibold mb-3">AI Insights</h3>
                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${selectedData.length}, 1fr)` }}>
                  {selectedData.map(candidate => (
                    <Card key={candidate.applicationId}>
                      <CardHeader>
                        <CardTitle className="text-base">{candidate.candidateName}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-start gap-2">
                            <Sparkles className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-blue-900 italic">{candidate.aiInsight}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Key Highlights Comparison */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Key Highlights</h3>
                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${selectedData.length}, 1fr)` }}>
                  {selectedData.map(candidate => (
                    <Card key={candidate.applicationId}>
                      <CardHeader>
                        <CardTitle className="text-base">{candidate.candidateName}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {candidate.keyHighlights.map((highlight, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Match Reasons Comparison */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Why They Match</h3>
                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${selectedData.length}, 1fr)` }}>
                  {selectedData.map(candidate => (
                    <Card key={candidate.applicationId}>
                      <CardHeader>
                        <CardTitle className="text-base">{candidate.candidateName}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {candidate.matchReasons.map((reason, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <span className="text-blue-600 mt-1">•</span>
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Potential Concerns Comparison */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Areas to Explore</h3>
                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${selectedData.length}, 1fr)` }}>
                  {selectedData.map(candidate => (
                    <Card key={candidate.applicationId}>
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          {candidate.candidateName}
                          <AlertCircle className="h-4 w-4 text-yellow-600" />
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {candidate.potentialConcerns.length > 0 ? (
                          <ul className="space-y-2">
                            {candidate.potentialConcerns.map((concern, i) => (
                              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-yellow-600 mt-1">•</span>
                                <span>{concern}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-500 italic">No major concerns identified</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setShowSaveDialog(true)}
                  disabled={saveComparisonMutation.isPending}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Comparison
                </Button>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={clearSelection}>
                    Clear Selection
                  </Button>
                  <Button onClick={() => setShowComparison(false)}>
                    Close Comparison
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}
      </DialogContent>
    </Dialog>

    {/* Save Comparison Dialog */}
    <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save Comparison</DialogTitle>
          <DialogDescription>
            Give this comparison a name so you can find it later
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <label htmlFor="comparison-name" className="text-sm font-medium mb-2 block">
              Comparison Name
            </label>
            <input
              id="comparison-name"
              type="text"
              value={comparisonName}
              onChange={(e) => setComparisonName(e.target.value)}
              placeholder="e.g., Top 3 Medical Physicists - Jan 2025"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSaveComparison();
                }
              }}
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button 
              variant="outline" 
              onClick={() => {
                setShowSaveDialog(false);
                setComparisonName("");
              }}
              disabled={saveComparisonMutation.isPending}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveComparison}
              disabled={saveComparisonMutation.isPending || !comparisonName.trim()}
            >
              {saveComparisonMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </>
  );
}
