import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Briefcase, Calendar, FileText, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";

const statusColors: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  reviewing: "bg-yellow-100 text-yellow-800",
  interview: "bg-purple-100 text-purple-800",
  offer: "bg-green-100 text-green-800",
  rejected: "bg-gray-100 text-gray-800",
  hired: "bg-emerald-100 text-emerald-800",
};

const statusLabels: Record<string, string> = {
  new: "New",
  reviewing: "Under Review",
  interview: "Interview",
  offer: "Offer Extended",
  rejected: "Not Selected",
  hired: "Hired",
};

export default function MyApplications() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: applications, isLoading } = trpc.applications.getMyApplications.useQuery(undefined, {
    enabled: !!user,
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-white py-12">
        <div className="container">
          <h1 className="text-4xl font-bold">My Applications</h1>
          <p className="text-white/80 mt-2">Track the status of your job applications</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        {applications && applications.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Briefcase className="w-16 h-16 text-muted-foreground mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No Applications Yet</h2>
              <p className="text-muted-foreground mb-6 text-center max-w-md">
                You haven't applied to any positions yet. Browse our open positions and start your journey with PROS.
              </p>
              <Button onClick={() => setLocation("/careers")}>
                Browse Open Positions
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {applications?.map((application: any) => (
              <Card key={application.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{application.jobTitle}</CardTitle>
                      <CardDescription className="flex items-center gap-4 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          Applied {new Date(application.submittedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                        {application.resumeFileName && (
                          <span className="flex items-center gap-1">
                            <FileText className="w-4 h-4" />
                            {application.resumeFileName}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    <Badge className={statusColors[application.status] || statusColors.new}>
                      {statusLabels[application.status] || application.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${
                        application.status === 'offer' || application.status === 'hired' 
                          ? 'bg-green-500' 
                          : application.status === 'rejected'
                          ? 'bg-gray-400'
                          : application.status === 'interview'
                          ? 'bg-purple-500'
                          : 'bg-blue-500'
                      }`} />
                      <span className="text-sm text-muted-foreground">
                        {application.status === 'new' && 'Your application has been received'}
                        {application.status === 'reviewing' && 'Our team is reviewing your application'}
                        {application.status === 'interview' && 'You\'ve been invited for an interview'}
                        {application.status === 'offer' && 'Congratulations! An offer has been extended'}
                        {application.status === 'rejected' && 'Thank you for your interest'}
                        {application.status === 'hired' && 'Welcome to the PROS team!'}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation(`/careers/${application.jobId}`)}
                    >
                      View Job
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {applications && applications.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>What's Next?</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
              <Button variant="outline" onClick={() => setLocation("/careers")}>
                <Briefcase className="w-4 h-4 mr-2" />
                Browse More Positions
              </Button>
              <Button variant="outline" onClick={() => setLocation("/candidate-profile")}>
                <FileText className="w-4 h-4 mr-2" />
                Update My Profile
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
