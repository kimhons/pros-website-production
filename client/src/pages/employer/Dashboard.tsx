import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Briefcase, Users, FileText, TrendingUp, Plus, Eye, Building2, Sparkles, FileQuestion, UserCheck, Folder, BarChart3, Store } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import AICandidateWidget from "@/components/AICandidateWidget";

export default function EmployerDashboard() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading } = useAuth();

  const { data: company, isLoading: companyLoading } = trpc.employer.getCompany.useQuery();
  const { data: jobs, isLoading: jobsLoading } = trpc.employer.getJobs.useQuery();
  const { data: applications, isLoading: applicationsLoading } = trpc.employer.getApplications.useQuery();

  if (authLoading || companyLoading || jobsLoading || applicationsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || user.role !== 'employer') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              You must be registered as an employer to access this page.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/employer/register")} className="w-full">
              Register as Employer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Complete Registration</CardTitle>
            <CardDescription>
              Please complete your company profile to access the dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/employer/profile")} className="w-full">
              Complete Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeJobs = jobs?.filter(j => j.isActive).length || 0;
  const totalApplications = applications?.length || 0;
  const newApplications = applications?.filter(a => a.application.status === 'new').length || 0;
  const recentApplications = applications?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            {company.logoUrl ? (
              <img src={company.logoUrl} alt={company.name} className="h-16 w-16 rounded-lg object-cover border-2 border-border" />
            ) : (
              <div className="h-16 w-16 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold">{company.name}</h1>
              <p className="text-muted-foreground">Employer Dashboard</p>
            </div>
          </div>
          {!company.isVerified && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Pending Verification:</strong> Your company is under review. You can post jobs, but they will be marked as pending until your company is verified.
              </p>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeJobs}</div>
              <p className="text-xs text-muted-foreground">
                {jobs?.length || 0} total postings
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalApplications}</div>
              <p className="text-xs text-muted-foreground">
                Across all jobs
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">New Applications</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{newApplications}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting review
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg per Job</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {activeJobs > 0 ? Math.round(totalApplications / activeJobs) : 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Applications per posting
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/employer/jobs/new")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Post New Job
              </CardTitle>
              <CardDescription>
                Create a new job posting to attract qualified candidates
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/employer/jobs")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Manage Jobs
              </CardTitle>
              <CardDescription>
                View and edit your active and inactive job postings
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation("/employer/profile")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company Profile
              </CardTitle>
              <CardDescription>
                Update your company information and branding
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* AI-Powered Candidate Recommendations */}
        <div className="mb-8">
          <AICandidateWidget />
        </div>

        {/* AI-Powered Tools */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-blue-600" />
            AI-Powered Recruitment Tools
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-blue-200 bg-gradient-to-br from-blue-50 to-white" onClick={() => setLocation("/employer/ai/job-generator")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <FileText className="h-5 w-5 text-blue-600" />
                  AI Job Description Generator
                </CardTitle>
                <CardDescription>
                  Create compelling, professional job descriptions in seconds using AI
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-purple-200 bg-gradient-to-br from-purple-50 to-white" onClick={() => setLocation("/employer/ai/interview-questions")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-900">
                  <FileQuestion className="h-5 w-5 text-purple-600" />
                  Interview Question Generator
                </CardTitle>
                <CardDescription>
                  Generate tailored interview questions for any role with AI assistance
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-green-200 bg-gradient-to-br from-green-50 to-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-900">
                  <UserCheck className="h-5 w-5 text-green-600" />
                  AI Candidate Screening
                </CardTitle>
                <CardDescription>
                  Intelligent resume analysis and candidate ranking (coming soon)
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-orange-200 bg-gradient-to-br from-orange-50 to-white" onClick={() => setLocation("/employer/saved-comparisons")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-900">
                  <Folder className="h-5 w-5 text-orange-600" />
                  Saved Comparisons
                </CardTitle>
                <CardDescription>
                  View and manage your saved candidate comparison evaluations
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-purple-200 bg-gradient-to-br from-purple-50 to-white" onClick={() => setLocation("/employer/comparison-analytics")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-900">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  Comparison Analytics
                </CardTitle>
                <CardDescription>
                  Insights into your hiring patterns and candidate evaluation trends
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-teal-200 bg-gradient-to-br from-teal-50 to-white" onClick={() => setLocation("/employer/comparison-templates")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-teal-900">
                  <TrendingUp className="h-5 w-5 text-teal-600" />
                  Comparison Templates
                </CardTitle>
                <CardDescription>
                  Create reusable evaluation criteria with weighted scoring
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-indigo-200 bg-gradient-to-br from-indigo-50 to-white" onClick={() => setLocation("/employer/template-marketplace")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-indigo-900">
                  <Store className="h-5 w-5 text-indigo-600" />
                  Template Marketplace
                </CardTitle>
                <CardDescription>
                  Discover and import proven evaluation frameworks from the community
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>

        {/* Recent Applications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Applications</CardTitle>
                <CardDescription>Latest candidates who applied to your jobs</CardDescription>
              </div>
              {totalApplications > 0 && (
                <Button variant="outline" size="sm">
                  <Eye className="mr-2 h-4 w-4" />
                  View All
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {recentApplications.length === 0 ? (
              <div className="text-center py-8">
                <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No applications yet</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Applications will appear here once candidates start applying to your jobs
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentApplications.map((item) => (
                  <div key={item.application.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <p className="font-medium">
                          {item.application.firstName} {item.application.lastName}
                        </p>
                        <Badge variant={
                          item.application.status === 'new' ? 'default' :
                          item.application.status === 'reviewing' ? 'secondary' :
                          item.application.status === 'interview' ? 'default' :
                          item.application.status === 'offer' ? 'default' :
                          item.application.status === 'hired' ? 'default' :
                          'secondary'
                        }>
                          {item.application.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Applied for: {item.job?.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(item.application.submittedAt), { addSuffix: true })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <a href={item.application.resumeUrl} target="_blank" rel="noopener noreferrer">
                          View Resume
                        </a>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
