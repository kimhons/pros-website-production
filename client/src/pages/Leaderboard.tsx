import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Trophy, Medal, Award, TrendingUp, Clock, Search, Filter } from "lucide-react";
import { Link } from "wouter";

/**
 * Public leaderboard showcasing top-performing candidates
 * Gamifies the assessment experience and motivates excellence
 */
export default function Leaderboard() {
  const [timePeriod, setTimePeriod] = useState<'all' | 'month' | 'week'>('all');
  const [dimension, setDimension] = useState<string>('overall');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: leaderboard, isLoading } = trpc.assessment.getLeaderboard.useQuery({
    timePeriod,
    dimension: dimension === 'overall' ? undefined : dimension,
    limit: 100
  });

  // Filter by search query (client-side)
  const filteredLeaderboard = leaderboard?.filter(entry =>
    (entry.displayName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.jobTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex items-center gap-2">
          <Trophy className="h-6 w-6 text-yellow-500" />
          <span className="text-2xl font-bold text-yellow-600">#{rank}</span>
        </div>
      );
    } else if (rank === 2) {
      return (
        <div className="flex items-center gap-2">
          <Medal className="h-6 w-6 text-gray-400" />
          <span className="text-xl font-bold text-gray-600">#{rank}</span>
        </div>
      );
    } else if (rank === 3) {
      return (
        <div className="flex items-center gap-2">
          <Medal className="h-6 w-6 text-amber-600" />
          <span className="text-xl font-bold text-amber-700">#{rank}</span>
        </div>
      );
    } else if (rank <= 10) {
      return <span className="text-lg font-bold text-primary">#{rank}</span>;
    } else {
      return <span className="text-base font-semibold text-muted-foreground">#{rank}</span>;
    }
  };

  const getAchievementBadges = (rank: number, score: number) => {
    const badges: { label: string; variant: "default" | "secondary" | "outline" }[] = [];
    
    if (rank === 1) badges.push({ label: "🏆 Top Performer", variant: "default" });
    else if (rank <= 10) badges.push({ label: "⭐ Top 10", variant: "secondary" });
    else if (rank <= 50) badges.push({ label: "✨ Top 50", variant: "outline" });
    
    if (score >= 4.8) badges.push({ label: "💎 Excellence", variant: "default" });
    else if (score >= 4.5) badges.push({ label: "🌟 Outstanding", variant: "secondary" });
    
    return badges;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-16">
        <div className="container max-w-6xl">
          <div className="flex items-center gap-4 mb-4">
            <Trophy className="h-12 w-12" />
            <h1 className="text-5xl font-bold">Assessment Leaderboard</h1>
          </div>
          <p className="text-xl text-primary-foreground/90 max-w-3xl">
            Celebrating excellence in radiation oncology professional development. 
            Top performers demonstrate exceptional skills across clinical precision, safety culture, and leadership.
          </p>
        </div>
      </div>

      <div className="container max-w-6xl py-12">
        {/* CTA Banner */}
        <Card className="mb-8 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-none shadow-lg">
          <CardContent className="py-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left flex-1">
                <h2 className="text-3xl font-bold mb-2">Take the Assessment to Join the Ranks</h2>
                <p className="text-lg text-primary-foreground/90">
                  Showcase your professional skills and compete with top radiation oncology experts. Complete your assessment today!
                </p>
              </div>
              <div className="flex gap-3 flex-shrink-0">
                <Link href="/careers">
                  <Button size="lg" variant="secondary" className="text-lg px-8">
                    <Award className="h-5 w-5 mr-2" />
                    View Open Positions
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters and Search */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              <CardTitle>Filter Leaderboard</CardTitle>
            </div>
            <CardDescription>Customize the view to see top performers by time period or specific dimension</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Time Period</label>
                <Select value={timePeriod} onValueChange={(value: any) => setTimePeriod(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="month">Past Month</SelectItem>
                    <SelectItem value="week">Past Week</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Dimension</label>
                <Select value={dimension} onValueChange={setDimension}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="overall">Overall Score</SelectItem>
                    <SelectItem value="Clinical Precision">Clinical Precision</SelectItem>
                    <SelectItem value="Safety Culture">Safety Culture</SelectItem>
                    <SelectItem value="Teamwork">Teamwork</SelectItem>
                    <SelectItem value="Stress Management">Stress Management</SelectItem>
                    <SelectItem value="Ethical Decision-Making">Ethical Decision-Making</SelectItem>
                    <SelectItem value="Continuous Learning">Continuous Learning</SelectItem>
                    <SelectItem value="Leadership">Leadership</SelectItem>
                    <SelectItem value="Technical Problem-Solving">Technical Problem-Solving</SelectItem>
                    <SelectItem value="Cultural Sensitivity">Cultural Sensitivity</SelectItem>
                    <SelectItem value="Organizational Commitment">Organizational Commitment</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or position..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard Table */}
        {isLoading ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Loading leaderboard...
            </CardContent>
          </Card>
        ) : !filteredLeaderboard || filteredLeaderboard.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Trophy className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-semibold mb-2">No Results Found</h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery
                  ? "No candidates match your search criteria."
                  : "Be the first to join the leaderboard! Complete an assessment and opt-in to showcase your skills."}
              </p>
              <Link href="/careers">
                <Button>
                  <Award className="h-4 w-4 mr-2" />
                  Take Assessment
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredLeaderboard.map((entry) => {
              const badges = getAchievementBadges(entry.rank, entry.overallScore);
              const displayScore = dimension === 'overall' 
                ? entry.overallScore 
                : entry.dimensionScores[dimension] || 0;

              return (
                <Card key={entry.id} className={entry.rank <= 3 ? "border-primary/50 shadow-md" : ""}>
                  <CardContent className="py-4">
                    <div className="flex items-center gap-6">
                      {/* Rank */}
                      <div className="flex-shrink-0 w-16 text-center">
                        {getRankBadge(entry.rank)}
                      </div>

                      {/* Candidate Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-lg font-semibold truncate">{entry.displayName}</h3>
                          {badges.map((badge, idx) => (
                            <Badge key={idx} variant={badge.variant} className="text-xs">
                              {badge.label}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{entry.jobTitle}</p>
                      </div>

                      {/* Score */}
                      <div className="flex-shrink-0 text-right">
                        <div className="text-3xl font-bold text-primary">
                          {displayScore.toFixed(1)}
                          <span className="text-lg text-muted-foreground">/5.0</span>
                        </div>
                        {dimension === 'overall' && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {entry.compatibilityScore.toFixed(0)}% compatibility
                          </p>
                        )}
                      </div>

                      {/* Completion Info */}
                      <div className="hidden md:flex flex-shrink-0 flex-col items-end text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {entry.timeSpentMinutes} min
                        </div>
                        <div className="text-xs">
                          {entry.completedAt ? new Date(entry.completedAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* CTA Section */}
        <Card className="mt-12 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="py-12 text-center">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-primary" />
            <h2 className="text-3xl font-bold mb-4">Join the Leaderboard</h2>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
              Showcase your professional skills and compete with top radiation oncology professionals. 
              Complete an assessment, opt-in to the leaderboard, and see where you rank!
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/careers">
                <Button size="lg">
                  <Award className="h-5 w-5 mr-2" />
                  View Open Positions
                </Button>
              </Link>
              <Link href="/">
                <Button size="lg" variant="outline">
                  Learn More About PROS
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
