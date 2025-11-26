import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import {
  GitCompare,
  CheckCircle,
  Sparkles,
  Loader2,
  Lock,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import { useRoute } from "wouter";
import { toast } from "sonner";

export default function SharedComparison() {
  const [, params] = useRoute("/share/:token");
  const [password, setPassword] = useState("");
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);

  const { data: shareData, isLoading, error } = trpc.public.getSharedComparison.useQuery(
    { token: params?.token || "", password },
    { enabled: !!params?.token }
  );

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 60) return "text-blue-600 bg-blue-50 border-blue-200";
    return "text-yellow-600 bg-yellow-50 border-yellow-200";
  };

  const getActionColor = (action: string) => {
    if (action === "interview") return "bg-green-100 text-green-800 border-green-300";
    if (action === "review") return "bg-blue-100 text-blue-800 border-blue-300";
    return "bg-gray-100 text-gray-800 border-gray-300";
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  if (error && error.message.includes("password")) {
    return (
      <div className="container py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Password Required
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              This comparison is password protected. Please enter the password to view.
            </p>
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    // Re-fetch with password
                    window.location.reload();
                  }
                }}
              />
            </div>
            <Button 
              className="w-full"
              onClick={() => window.location.reload()}
            >
              Submit
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !shareData) {
    return (
      <div className="container py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Share Not Found
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              This share link is invalid, expired, or has been revoked.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { comparison, comparisonData } = shareData;

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <GitCompare className="h-8 w-8 text-blue-600" />
          {comparison.name}
        </h1>
        <p className="text-gray-600">
          Shared candidate comparison • {comparisonData.length} candidates
        </p>
      </div>

      <div className="space-y-6">
        {/* Score Comparison Table */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Score Comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border p-3 text-left font-semibold">Metric</th>
                  {comparisonData.map((candidate: any) => (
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
                  {comparisonData.map((candidate: any) => {
                    const isHighest = candidate.overallScore === Math.max(...comparisonData.map((c: any) => c.overallScore));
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
                  {comparisonData.map((candidate: any) => {
                    const isHighest = candidate.matchScore === Math.max(...comparisonData.map((c: any) => c.matchScore));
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
                  {comparisonData.map((candidate: any) => {
                    const isHighest = candidate.experienceScore === Math.max(...comparisonData.map((c: any) => c.experienceScore));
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
                  {comparisonData.map((candidate: any) => {
                    const isHighest = candidate.skillsScore === Math.max(...comparisonData.map((c: any) => c.skillsScore));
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
                  {comparisonData.map((candidate: any) => {
                    const isHighest = candidate.cultureFitScore === Math.max(...comparisonData.map((c: any) => c.cultureFitScore));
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
                  {comparisonData.map((candidate: any) => {
                    const isHighest = candidate.confidence === Math.max(...comparisonData.map((c: any) => c.confidence));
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
                  {comparisonData.map((candidate: any) => (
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
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${comparisonData.length}, 1fr)` }}>
            {comparisonData.map((candidate: any) => (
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
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${comparisonData.length}, 1fr)` }}>
            {comparisonData.map((candidate: any) => (
              <Card key={candidate.applicationId}>
                <CardHeader>
                  <CardTitle className="text-base">{candidate.candidateName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {candidate.keyHighlights.map((highlight: string, i: number) => (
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
      </div>
    </div>
  );
}
