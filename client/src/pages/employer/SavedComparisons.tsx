import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  Folder,
  Eye,
  Trash2,
  Edit,
  Loader2,
  GitCompare,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Save,
  Share2,
  Copy,
  Lock,
  Calendar,
  BarChart3,
  MessageSquare
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function SavedComparisons() {
  const [selectedComparison, setSelectedComparison] = useState<any>(null);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showNotesDialog, setShowNotesDialog] = useState(false);
  const [renameId, setRenameId] = useState<number | null>(null);
  const [shareId, setShareId] = useState<number | null>(null);
  const [notesComparisonId, setNotesComparisonId] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [sharePassword, setSharePassword] = useState("");
  const [shareExpireDays, setShareExpireDays] = useState<number | undefined>();
  const [newNote, setNewNote] = useState("");

  const { data: comparisons, isLoading, refetch } = trpc.employer.getSavedComparisons.useQuery();

  const deleteMutation = trpc.employer.deleteSavedComparison.useMutation({
    onSuccess: () => {
      toast.success("Comparison deleted successfully");
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to delete: ${error.message}`);
    },
  });

  const renameMutation = trpc.employer.updateSavedComparison.useMutation({
    onSuccess: () => {
      toast.success("Comparison renamed successfully");
      setShowRenameDialog(false);
      setRenameId(null);
      setNewName("");
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to rename: ${error.message}`);
    },
  });

  const createShareMutation = trpc.employer.createShareLink.useMutation({
    onSuccess: (data) => {
      const shareUrl = `${window.location.origin}/share/${data.shareToken}`;
      navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied to clipboard!");
      setShowShareDialog(false);
      setSharePassword("");
      setShareExpireDays(undefined);
    },
    onError: (error) => {
      toast.error(`Failed to create share link: ${error.message}`);
    },
  });

  const addNoteMutation = trpc.employer.addComparisonNote.useMutation({
    onSuccess: () => {
      toast.success("Note added successfully");
      setNewNote("");
      notesQuery.refetch();
    },
    onError: (error) => {
      toast.error(`Failed to add note: ${error.message}`);
    },
  });

  const notesQuery = trpc.employer.getComparisonNotes.useQuery(
    { comparisonId: notesComparisonId! },
    { enabled: !!notesComparisonId }
  );

  const handleView = (comparison: any) => {
    setSelectedComparison(comparison);
    setShowViewDialog(true);
  };

  const handleRename = (id: number, currentName: string) => {
    setRenameId(id);
    setNewName(currentName);
    setShowRenameDialog(true);
  };

  const handleShare = (id: number) => {
    setShareId(id);
    setShowShareDialog(true);
  };

  const handleNotes = (id: number) => {
    setNotesComparisonId(id);
    setShowNotesDialog(true);
  };

  const handleDelete = (id: number, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteMutation.mutate({ id });
    }
  };

  const submitShare = () => {
    if (!shareId) return;
    createShareMutation.mutate({
      comparisonId: shareId,
      password: sharePassword || undefined,
      expiresInDays: shareExpireDays,
    });
  };

  const submitNote = () => {
    if (!newNote.trim() || !notesComparisonId) return;
    addNoteMutation.mutate({
      comparisonId: notesComparisonId,
      content: newNote.trim(),
    });
  };

  const submitRename = () => {
    if (!newName.trim()) {
      toast.error("Please enter a name");
      return;
    }
    if (renameId) {
      renameMutation.mutate({ id: renameId, name: newName.trim() });
    }
  };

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

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Folder className="h-8 w-8 text-blue-600" />
          Saved Comparisons
        </h1>
        <p className="text-gray-600">
          View and manage your saved candidate comparisons
        </p>
      </div>

      {!comparisons || comparisons.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <GitCompare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Saved Comparisons</h3>
            <p className="text-gray-600 mb-4">
              You haven't saved any candidate comparisons yet.
            </p>
            <p className="text-sm text-gray-500">
              Use the AI Candidate Recommendation widget on your dashboard to compare candidates and save your comparisons.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {comparisons.map((comparison) => (
            <Card key={comparison.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <GitCompare className="h-5 w-5 text-blue-600" />
                  {comparison.name}
                </CardTitle>
                <CardDescription>
                  {new Date(comparison.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    {comparison.candidateIds.length} candidates compared
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {comparison.comparisonData.slice(0, 3).map((candidate: any, idx: number) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {candidate.candidateName}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handleView(comparison)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleShare(comparison.id)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleNotes(comparison.id)}
                    >
                      <MessageSquare className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleRename(comparison.id, comparison.name)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Rename
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(comparison.id, comparison.name)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View Comparison Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GitCompare className="h-5 w-5" />
              {selectedComparison?.name}
            </DialogTitle>
            <DialogDescription>
              Saved on {selectedComparison && new Date(selectedComparison.createdAt).toLocaleDateString()}
            </DialogDescription>
          </DialogHeader>

          {selectedComparison && (
            <div className="space-y-6">
              {/* Score Comparison Table */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Score Comparison</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border p-3 text-left font-semibold">Metric</th>
                        {selectedComparison.comparisonData.map((candidate: any) => (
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
                        {selectedComparison.comparisonData.map((candidate: any) => {
                          const isHighest = candidate.overallScore === Math.max(...selectedComparison.comparisonData.map((c: any) => c.overallScore));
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
                        {selectedComparison.comparisonData.map((candidate: any) => {
                          const isHighest = candidate.matchScore === Math.max(...selectedComparison.comparisonData.map((c: any) => c.matchScore));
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
                        {selectedComparison.comparisonData.map((candidate: any) => {
                          const isHighest = candidate.experienceScore === Math.max(...selectedComparison.comparisonData.map((c: any) => c.experienceScore));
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
                        {selectedComparison.comparisonData.map((candidate: any) => {
                          const isHighest = candidate.skillsScore === Math.max(...selectedComparison.comparisonData.map((c: any) => c.skillsScore));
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
                        {selectedComparison.comparisonData.map((candidate: any) => {
                          const isHighest = candidate.cultureFitScore === Math.max(...selectedComparison.comparisonData.map((c: any) => c.cultureFitScore));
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
                        {selectedComparison.comparisonData.map((candidate: any) => {
                          const isHighest = candidate.confidence === Math.max(...selectedComparison.comparisonData.map((c: any) => c.confidence));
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
                        {selectedComparison.comparisonData.map((candidate: any) => (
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
                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${selectedComparison.comparisonData.length}, 1fr)` }}>
                  {selectedComparison.comparisonData.map((candidate: any) => (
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
                <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${selectedComparison.comparisonData.length}, 1fr)` }}>
                  {selectedComparison.comparisonData.map((candidate: any) => (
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

              <div className="flex justify-end pt-4 border-t">
                <Button onClick={() => setShowViewDialog(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Rename Dialog */}
      <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Comparison</DialogTitle>
            <DialogDescription>
              Enter a new name for this comparison
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="new-name" className="text-sm font-medium mb-2 block">
                New Name
              </label>
              <input
                id="new-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter new name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    submitRename();
                  }
                }}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowRenameDialog(false);
                  setRenameId(null);
                  setNewName("");
                }}
                disabled={renameMutation.isPending}
              >
                Cancel
              </Button>
              <Button 
                onClick={submitRename}
                disabled={renameMutation.isPending || !newName.trim()}
              >
                {renameMutation.isPending ? (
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

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5" />
              Share Comparison
            </DialogTitle>
            <DialogDescription>
              Generate a shareable link with optional password protection
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label htmlFor="share-password" className="text-sm font-medium mb-2 block flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Password (Optional)
              </label>
              <input
                id="share-password"
                type="password"
                value={sharePassword}
                onChange={(e) => setSharePassword(e.target.value)}
                placeholder="Leave empty for no password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="expire-days" className="text-sm font-medium mb-2 block flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Expires In (Days)
              </label>
              <input
                id="expire-days"
                type="number"
                min="1"
                max="365"
                value={shareExpireDays || ""}
                onChange={(e) => setShareExpireDays(e.target.value ? parseInt(e.target.value) : undefined)}
                placeholder="Never expires"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowShareDialog(false);
                  setSharePassword("");
                  setShareExpireDays(undefined);
                }}
                disabled={createShareMutation.isPending}
              >
                Cancel
              </Button>
              <Button 
                onClick={submitShare}
                disabled={createShareMutation.isPending}
              >
                {createShareMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Create & Copy Link
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Notes Dialog */}
      <Dialog open={showNotesDialog} onOpenChange={setShowNotesDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Comparison Notes
            </DialogTitle>
            <DialogDescription>
              Add timestamped notes to track your evaluation process
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Add Note */}
            <div>
              <label htmlFor="new-note" className="text-sm font-medium mb-2 block">
                Add New Note
              </label>
              <textarea
                id="new-note"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="e.g., Interviewed on 2/15, strong technical skills"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
              />
              <Button 
                onClick={submitNote}
                disabled={addNoteMutation.isPending || !newNote.trim()}
                className="mt-2"
              >
                {addNoteMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Add Note
                  </>
                )}
              </Button>
            </div>

            {/* Notes List */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Previous Notes</h4>
              {notesQuery.isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                </div>
              ) : !notesQuery.data || notesQuery.data.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  No notes yet. Add your first note above.
                </p>
              ) : (
                <div className="space-y-3">
                  {notesQuery.data.map((item: any) => (
                    <Card key={item.note.id}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{item.user?.name || "Unknown"}</span>
                            <span className="text-xs text-gray-500">
                              {new Date(item.note.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700">{item.note.content}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
