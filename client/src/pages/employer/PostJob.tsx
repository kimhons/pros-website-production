import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Briefcase } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function PostJob() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const jobId = params.id ? parseInt(params.id) : null;
  const { user, loading: authLoading } = useAuth();
  
  const [formData, setFormData] = useState({
    title: "",
    department: "",
    location: "",
    employmentType: "full-time" as "full-time" | "part-time" | "contract" | "locum-tenens",
    clearanceRequired: "none" as "none" | "public-trust" | "secret" | "top-secret",
    description: "",
    requirements: "",
    benefits: "",
    salaryRange: "",
  });

  const { data: company } = trpc.employer.getCompany.useQuery();
  const { data: existingJob, isLoading: jobLoading } = trpc.employer.getJob.useQuery(
    { jobId: jobId! },
    { enabled: !!jobId }
  );

  const createJob = trpc.employer.createJob.useMutation({
    onSuccess: () => {
      toast.success("Job posted successfully!");
      setLocation("/employer/jobs");
    },
    onError: (error: any) => {
      toast.error(`Failed to post job: ${error.message}`);
    },
  });

  const updateJob = trpc.employer.updateJob.useMutation({
    onSuccess: () => {
      toast.success("Job updated successfully!");
      setLocation("/employer/jobs");
    },
    onError: (error: any) => {
      toast.error(`Failed to update job: ${error.message}`);
    },
  });

  useEffect(() => {
    if (existingJob) {
      setFormData({
        title: existingJob.title,
        department: existingJob.department,
        location: existingJob.location,
        employmentType: existingJob.employmentType,
        clearanceRequired: existingJob.clearanceRequired,
        description: existingJob.description,
        requirements: existingJob.requirements,
        benefits: existingJob.benefits || "",
        salaryRange: existingJob.salaryRange || "",
      });
    }
  }, [existingJob]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.department || !formData.location || !formData.description || !formData.requirements) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (jobId) {
      updateJob.mutate({ jobId, ...formData });
    } else {
      createJob.mutate(formData);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (authLoading || (jobId && jobLoading)) {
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
              You must be registered as an employer to post jobs.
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
              Please complete your company profile before posting jobs.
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

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Briefcase className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">
              {jobId ? "Edit Job Posting" : "Post a New Job"}
            </h1>
          </div>
          <p className="text-muted-foreground">
            {jobId ? "Update your job posting details" : "Fill in the details to create a new job posting"}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Job Details</CardTitle>
            <CardDescription>
              All fields marked with * are required
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Medical Physicist - Radiation Oncology"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="department">Department *</Label>
                  <Input
                    id="department"
                    placeholder="e.g., Medical Physics"
                    value={formData.department}
                    onChange={(e) => handleChange('department', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    placeholder="e.g., Washington, DC"
                    value={formData.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="employmentType">Employment Type *</Label>
                  <Select
                    value={formData.employmentType}
                    onValueChange={(value) => handleChange('employmentType', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">Full-time</SelectItem>
                      <SelectItem value="part-time">Part-time</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="locum-tenens">Locum Tenens</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="clearanceRequired">Security Clearance</Label>
                  <Select
                    value={formData.clearanceRequired}
                    onValueChange={(value) => handleChange('clearanceRequired', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None Required</SelectItem>
                      <SelectItem value="public-trust">Public Trust</SelectItem>
                      <SelectItem value="secret">Secret</SelectItem>
                      <SelectItem value="top-secret">Top Secret</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="salaryRange">Salary Range</Label>
                <Input
                  id="salaryRange"
                  placeholder="e.g., $120,000 - $180,000"
                  value={formData.salaryRange}
                  onChange={(e) => handleChange('salaryRange', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="description">Job Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Provide a detailed description of the position, responsibilities, and what makes this opportunity unique..."
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={6}
                  required
                />
              </div>

              <div>
                <Label htmlFor="requirements">Requirements *</Label>
                <Textarea
                  id="requirements"
                  placeholder="List the required qualifications, certifications, experience, and skills..."
                  value={formData.requirements}
                  onChange={(e) => handleChange('requirements', e.target.value)}
                  rows={6}
                  required
                />
              </div>

              <div>
                <Label htmlFor="benefits">Benefits</Label>
                <Textarea
                  id="benefits"
                  placeholder="Describe the benefits package, perks, and what makes your company a great place to work..."
                  value={formData.benefits}
                  onChange={(e) => handleChange('benefits', e.target.value)}
                  rows={4}
                />
              </div>

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/employer/jobs")}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createJob.isPending || updateJob.isPending}
                  className="flex-1"
                >
                  {createJob.isPending || updateJob.isPending
                    ? "Saving..."
                    : jobId
                    ? "Update Job"
                    : "Post Job"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
