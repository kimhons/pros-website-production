import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Search, Filter } from "lucide-react";
import { format } from "date-fns";

export default function AdminAssessments() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "score" | "compatibility">("date");
  const [filterRedFlags, setFilterRedFlags] = useState<"all" | "yes" | "no">("all");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const { data: assessments, isLoading } = trpc.assessment.getAllCompleted.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!assessments) {
    return (
      <div className="container py-8">
        <Card>
          <CardHeader>
            <CardTitle>No Assessments Found</CardTitle>
            <CardDescription>
              No completed assessments are available yet.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Filter and sort assessments
  let filtered = assessments.filter(assessment => {
    const matchesSearch = searchTerm === "" || 
      assessment.applicationId.toString().includes(searchTerm);
    
    const hasRedFlags = assessment.redFlags && assessment.redFlags.length > 0;
    const matchesRedFlags = filterRedFlags === "all" ||
      (filterRedFlags === "yes" && hasRedFlags) ||
      (filterRedFlags === "no" && !hasRedFlags);

    return matchesSearch && matchesRedFlags;
  });

  // Sort assessments
  filtered = filtered.sort((a, b) => {
    if (sortBy === "date") {
      return new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime();
    } else if (sortBy === "score") {
      return Number(b.overallScore) - Number(a.overallScore);
    } else if (sortBy === "compatibility") {
      return Number(b.compatibilityScore) - Number(a.compatibilityScore);
    }
    return 0;
  });

  // Calculate statistics
  const avgOverallScore = assessments.reduce((sum, a) => sum + Number(a.overallScore), 0) / assessments.length;
  const avgCompatibility = assessments.reduce((sum, a) => sum + Number(a.compatibilityScore), 0) / assessments.length;
  const redFlagCount = assessments.filter(a => a.redFlags && a.redFlags.length > 0).length;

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

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-navy mb-2">Assessment Analytics</h1>
        <p className="text-muted-foreground">
          Review and analyze candidate personality assessments
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Assessments</CardDescription>
            <CardTitle className="text-3xl">{assessments.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Overall Score</CardDescription>
            <CardTitle className={`text-3xl ${getScoreColor(avgOverallScore)}`}>
              {avgOverallScore.toFixed(2)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Out of 5.0</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Compatibility</CardDescription>
            <CardTitle className={`text-3xl ${getCompatibilityColor(avgCompatibility)}`}>
              {avgCompatibility.toFixed(0)}%
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Red Flags</CardDescription>
            <CardTitle className="text-3xl text-red-600">{redFlagCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {((redFlagCount / assessments.length) * 100).toFixed(0)}% of candidates
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters & Search</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by Application ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date (Newest First)</SelectItem>
                <SelectItem value="score">Overall Score (Highest)</SelectItem>
                <SelectItem value="compatibility">Compatibility (Highest)</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterRedFlags} onValueChange={(value: any) => setFilterRedFlags(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by red flags..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Candidates</SelectItem>
                <SelectItem value="yes">With Red Flags</SelectItem>
                <SelectItem value="no">No Red Flags</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Assessment List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              Completed Assessments ({filtered.length})
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setLocation("/admin/assessments/invite")}
            >
              Send Invitations
            </Button>
            <Button
              variant="outline"
              onClick={() => setLocation("/admin/assessments/reminders")}
            >
              View Reminders
            </Button>
            {selectedIds.length > 0 && (
              <>
                <span className="text-sm text-muted-foreground">
                  {selectedIds.length} selected
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedIds([])}
                >
                  Clear Selection
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  disabled={selectedIds.length < 2 || selectedIds.length > 3}
                  onClick={() => {
                    const ids = selectedIds.join(',');
                    setLocation(`/admin/assessments/compare?ids=${ids}`);
                  }}
                >
                  Compare Selected ({selectedIds.length})
                </Button>
              </>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No assessments match your filters.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filtered.map((assessment) => {
              const hasRedFlags = assessment.redFlags && assessment.redFlags.length > 0;
              const overallScore = Number(assessment.overallScore);
              const compatibilityScore = Number(assessment.compatibilityScore);

              return (
                <Card 
                  key={assessment.id}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      {/* Checkbox */}
                      <div className="md:col-span-1 flex items-center justify-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(assessment.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            if (e.target.checked) {
                              if (selectedIds.length < 3) {
                                setSelectedIds([...selectedIds, assessment.id]);
                              }
                            } else {
                              setSelectedIds(selectedIds.filter(id => id !== assessment.id));
                            }
                          }}
                          className="w-4 h-4 cursor-pointer"
                          disabled={!selectedIds.includes(assessment.id) && selectedIds.length >= 3}
                        />
                      </div>
                      {/* Application Info */}
                      <div 
                        className="md:col-span-2 cursor-pointer"
                        onClick={() => setLocation(`/admin/assessments/${assessment.id}`)}
                      >
                        <div className="font-semibold text-navy">
                          Application #{assessment.applicationId}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Job ID: {assessment.jobId}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {assessment.completedAt && format(new Date(assessment.completedAt), "MMM d, yyyy")}
                        </div>
                      </div>

                      {/* Scores */}
                      <div 
                        className="md:col-span-4 grid grid-cols-2 gap-4 cursor-pointer"
                        onClick={() => setLocation(`/admin/assessments/${assessment.id}`)}
                      >
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Overall Score</div>
                          <div className={`text-2xl font-bold ${getScoreColor(overallScore)}`}>
                            {overallScore.toFixed(2)}
                          </div>
                          <div className="text-xs text-muted-foreground">/ 5.0</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Compatibility</div>
                          <div className={`text-2xl font-bold ${getCompatibilityColor(compatibilityScore)}`}>
                            {compatibilityScore.toFixed(0)}%
                          </div>
                        </div>
                      </div>

                      {/* Time */}
                      <div 
                        className="md:col-span-2 cursor-pointer"
                        onClick={() => setLocation(`/admin/assessments/${assessment.id}`)}
                      >
                        <div className="text-xs text-muted-foreground mb-1">Time Spent</div>
                        <div className="font-semibold">
                          {assessment.timeSpentMinutes} min
                        </div>
                      </div>

                      {/* Status & Red Flags */}
                      <div 
                        className="md:col-span-3 flex items-center justify-end gap-2 cursor-pointer"
                        onClick={() => setLocation(`/admin/assessments/${assessment.id}`)}
                      >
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
                        
                        {compatibilityScore >= 80 ? (
                          <Badge variant="default" className="gap-1 bg-blue-600">
                            <TrendingUp className="h-3 w-3" />
                            High Match
                          </Badge>
                        ) : compatibilityScore < 60 ? (
                          <Badge variant="outline" className="gap-1">
                            <TrendingDown className="h-3 w-3" />
                            Low Match
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
