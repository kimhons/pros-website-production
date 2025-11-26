import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, Upload, User, FileText, Briefcase, Award, Building2, GraduationCap, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import PreferenceInsights from "@/components/PreferenceInsights";

export default function Profile() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    organization: "",
    jobTitle: "",
    credentials: "",
    specialty: "",
    yearsExperience: 0,
    bio: "",
  });

  // Load user data into form
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        organization: user.organization || "",
        jobTitle: user.jobTitle || "",
        credentials: user.credentials || "",
        specialty: user.specialty || "",
        yearsExperience: user.yearsExperience || 0,
        bio: user.bio || "",
      });
    }
  }, [user]);

  const updateProfileMutation = trpc.profile.update.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully");
      setIsEditing(false);
      // Refetch user data
      window.location.reload();
    },
    onError: (error) => {
      toast.error(`Failed to update profile: ${error.message}`);
    },
  });

  const uploadResumeMutation = trpc.profile.uploadResume.useMutation({
    onSuccess: () => {
      toast.success("Resume uploaded successfully");
      toast.info("Calculating job matches in background...", { duration: 5000 });
      setResumeFile(null);
      window.location.reload();
    },
    onError: (error) => {
      toast.error(`Failed to upload resume: ${error.message}`);
    },
  });

  const uploadPhotoMutation = trpc.profile.uploadPhoto.useMutation({
    onSuccess: () => {
      toast.success("Profile photo updated successfully");
      setPhotoFile(null);
      window.location.reload();
    },
    onError: (error) => {
      toast.error(`Failed to upload photo: ${error.message}`);
    },
  });

  // Fetch work history, skills, and education
  const { data: workHistory = [] } = trpc.profile.getWorkHistory.useQuery();
  const { data: skills = [] } = trpc.profile.getSkills.useQuery();
  const { data: education = [] } = trpc.profile.getEducation.useQuery();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return;

    // Validate file size (5MB limit)
    if (resumeFile.size > 5 * 1024 * 1024) {
      toast.error("Resume file size must be less than 5MB");
      return;
    }

    // Validate file type
    const allowedTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowedTypes.includes(resumeFile.type)) {
      toast.error("Resume must be PDF or Word document");
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      uploadResumeMutation.mutate({
        fileName: resumeFile.name,
        fileData: base64.split(',')[1], // Remove data:mime;base64, prefix
        fileType: resumeFile.type,
      });
    };
    reader.readAsDataURL(resumeFile);
  };

  const handlePhotoUpload = async () => {
    if (!photoFile) return;

    // Validate file size (2MB limit)
    if (photoFile.size > 2 * 1024 * 1024) {
      toast.error("Photo file size must be less than 2MB");
      return;
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(photoFile.type)) {
      toast.error("Photo must be JPEG, PNG, or WebP");
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      uploadPhotoMutation.mutate({
        fileName: photoFile.name,
        fileData: base64.split(',')[1],
        fileType: photoFile.type,
      });
    };
    reader.readAsDataURL(photoFile);
  };

  const calculateProfileCompletion = () => {
    if (!user) return 0;
    const fields = [
      user.name,
      user.email,
      user.organization,
      user.jobTitle,
      user.credentials,
      user.specialty,
      user.yearsExperience,
      user.bio,
      user.resumeUrl,
      user.profilePhotoUrl,
    ];
    const completed = fields.filter(field => field !== null && field !== undefined && field !== "").length;
    return Math.round((completed / fields.length) * 100);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Login Required</CardTitle>
            <CardDescription>Please log in to view your profile</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Log In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const profileCompletion = calculateProfileCompletion();

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your professional information and resume</p>
        </div>

        {/* Profile Completion */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Profile Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
              </div>
              <span className="text-2xl font-bold text-blue-600">{profileCompletion}%</span>
            </div>
            {profileCompletion < 100 && (
              <p className="text-sm text-gray-600 mt-2">
                Complete your profile to increase your chances of being noticed by employers
              </p>
            )}
          </CardContent>
        </Card>

        {/* Profile Photo */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Photo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {user?.profilePhotoUrl ? (
                  <img src={user?.profilePhotoUrl} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-12 w-12 text-gray-400" />
                )}
              </div>
              <div className="flex-1">
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="mb-2"
                />
                <Button
                  onClick={handlePhotoUpload}
                  disabled={!photoFile || uploadPhotoMutation.isPending}
                  size="sm"
                >
                  {uploadPhotoMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Photo
                    </>
                  )}
                </Button>
                <p className="text-xs text-gray-500 mt-1">JPEG, PNG, or WebP. Max 2MB.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resume */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Resume
            </CardTitle>
          </CardHeader>
          <CardContent>
            {user?.resumeUrl ? (
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="font-medium">Current Resume</p>
                    <p className="text-sm text-gray-600">Uploaded on {new Date(user?.updatedAt || Date.now()).toLocaleDateString()}</p>
                  </div>
                </div>
                <Button variant="outline" asChild>
                  <a href={user?.resumeUrl || "#"} target="_blank" rel="noopener noreferrer">
                    View
                  </a>
                </Button>
              </div>
            ) : (
              <p className="text-gray-600 mb-4">No resume uploaded yet</p>
            )}
            <Input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              className="mb-2"
            />
            <Button
              onClick={handleResumeUpload}
              disabled={!resumeFile || uploadResumeMutation.isPending}
            >
              {uploadResumeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Resume
                </>
              )}
            </Button>
            <p className="text-xs text-gray-500 mt-1">PDF or Word document. Max 5MB.</p>
          </CardContent>
        </Card>

        {/* Professional Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Professional Information
              </CardTitle>
              {!isEditing && (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={!isEditing}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="organization">Organization</Label>
                  <Input
                    id="organization"
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    disabled={!isEditing}
                    placeholder="e.g., Johns Hopkins Hospital"
                  />
                </div>
                <div>
                  <Label htmlFor="jobTitle">Job Title</Label>
                  <Input
                    id="jobTitle"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                    disabled={!isEditing}
                    placeholder="e.g., Medical Physicist"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="credentials">Credentials</Label>
                  <Input
                    id="credentials"
                    value={formData.credentials}
                    onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                    disabled={!isEditing}
                    placeholder="e.g., ABR, DABR, MS"
                  />
                </div>
                <div>
                  <Label htmlFor="specialty">Specialty</Label>
                  <Input
                    id="specialty"
                    value={formData.specialty}
                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    disabled={!isEditing}
                    placeholder="e.g., Medical Physics"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="yearsExperience">Years of Experience</Label>
                <Input
                  id="yearsExperience"
                  type="number"
                  min="0"
                  value={formData.yearsExperience}
                  onChange={(e) => setFormData({ ...formData, yearsExperience: parseInt(e.target.value) || 0 })}
                  disabled={!isEditing}
                />
              </div>

              <div>
                <Label htmlFor="bio">Professional Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  disabled={!isEditing}
                  rows={4}
                  placeholder="Brief summary of your professional background and expertise..."
                />
              </div>

              {isEditing && (
                <div className="flex gap-2">
                  <Button type="submit" disabled={updateProfileMutation.isPending}>
                    {updateProfileMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false);
                      // Reset form to user data
                      if (user) {
                        setFormData({
                          name: user.name || "",
                          email: user.email || "",
                          organization: user.organization || "",
                          jobTitle: user.jobTitle || "",
                          credentials: user.credentials || "",
                          specialty: user.specialty || "",
                          yearsExperience: user.yearsExperience || 0,
                          bio: user.bio || "",
                        });
                      }
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Work History */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Work History
            </CardTitle>
            <CardDescription>
              Your employment history extracted from your resume
            </CardDescription>
          </CardHeader>
          <CardContent>
            {workHistory.length === 0 ? (
              <p className="text-gray-500 text-sm">No work history available. Upload a resume to automatically extract your employment history.</p>
            ) : (
              <div className="space-y-6">
                {workHistory.map((work, index) => (
                  <div key={work.id} className="relative pl-6 pb-6 border-l-2 border-blue-200 last:pb-0">
                    <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-blue-600"></div>
                    <div className="space-y-1">
                      <h4 className="font-semibold text-lg">{work.title}</h4>
                      <p className="text-blue-600 font-medium">{work.company}</p>
                      <p className="text-sm text-gray-500">
                        {work.startDate} - {work.endDate || "Present"}
                      </p>
                      {work.description && (
                        <p className="text-gray-700 mt-2">{work.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Skills */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Professional Skills
            </CardTitle>
            <CardDescription>
              Your skills and competencies extracted from your resume
            </CardDescription>
          </CardHeader>
          <CardContent>
            {skills.length === 0 ? (
              <p className="text-gray-500 text-sm">No skills available. Upload a resume to automatically extract your professional skills.</p>
            ) : (
              <div className="space-y-4">
                {/* Group skills by category */}
                {Object.entries(
                  skills.reduce((acc, skill) => {
                    const category = skill.category || "Other";
                    if (!acc[category]) acc[category] = [];
                    acc[category].push(skill);
                    return acc;
                  }, {} as Record<string, typeof skills>)
                ).map(([category, categorySkills]) => (
                  <div key={category}>
                    <h4 className="font-semibold text-sm text-gray-700 mb-2">{category}</h4>
                    <div className="flex flex-wrap gap-2">
                      {categorySkills.map((skill) => (
                        <div
                          key={skill.id}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm border border-blue-200"
                        >
                          <span className="font-medium">{skill.skillName}</span>
                          {skill.proficiencyLevel && (
                            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                              {skill.proficiencyLevel}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Education */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Education
            </CardTitle>
            <CardDescription>
              Your educational background extracted from your resume
            </CardDescription>
          </CardHeader>
          <CardContent>
            {education.length === 0 ? (
              <p className="text-gray-500 text-sm">No education history available. Upload a resume to automatically extract your educational background.</p>
            ) : (
              <div className="space-y-4">
                {education.map((edu) => (
                  <div key={edu.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h4 className="font-semibold text-lg">{edu.degree}</h4>
                    <p className="text-blue-600 font-medium">{edu.institution}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                      {edu.field && <span>{edu.field}</span>}
                      {edu.graduationYear && (
                        <>
                          {edu.field && <span>•</span>}
                          <span>Graduated {edu.graduationYear}</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Email Preferences */}
        <EmailPreferencesCard />

        {/* AI-Learned Preferences */}
        <PreferenceInsights />
      </div>
    </div>
  );
}

/**
 * Preview Email Button Component
 */
function PreviewEmailButton() {
  const sendTestMutation = trpc.profile.sendTestDigest.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Preview email sent! Check your inbox.");
      } else {
        toast.info("No high-match jobs found for preview. Try applying to more jobs or adjusting your match score threshold.");
      }
    },
    onError: (error) => {
      toast.error(`Failed to send preview: ${error.message}`);
    },
  });

  return (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        onClick={() => sendTestMutation.mutate()}
        disabled={sendTestMutation.isPending}
      >
        {sendTestMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="20" height="16" x="2" y="4" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            Preview Email
          </>
        )}
      </Button>
      <p className="text-xs text-gray-500">
        Send yourself a test weekly digest email
      </p>
    </div>
  );
}

/**
 * Email Preferences Card Component
 */
function EmailPreferencesCard() {
  const { data: prefs, isLoading } = trpc.profile.getEmailPreferences.useQuery();
  const updatePrefsMutation = trpc.profile.updateEmailPreferences.useMutation({
    onSuccess: () => {
      toast.success("Email preferences updated");
    },
    onError: (error) => {
      toast.error(`Failed to update preferences: ${error.message}`);
    },
  });

  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [instantAlerts, setInstantAlerts] = useState(true);
  const [minMatchScore, setMinMatchScore] = useState(80);

  // Update local state when data loads
  useEffect(() => {
    if (prefs) {
      setWeeklyDigest(prefs.weeklyDigest === 1);
      setInstantAlerts(prefs.instantAlerts === 1);
      setMinMatchScore(prefs.minMatchScore || 80);
    }
  }, [prefs]);

  const handleSave = () => {
    updatePrefsMutation.mutate({
      weeklyDigest: weeklyDigest ? 1 : 0,
      instantAlerts: instantAlerts ? 1 : 0,
      minMatchScore,
    });
  };

  if (isLoading) {
    return (
      <Card className="mt-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="20" height="16" x="2" y="4" rx="2"/>
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
          </svg>
          Email Preferences
        </CardTitle>
        <CardDescription>
          Control when and how you receive job match notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Weekly Digest Toggle */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex-1">
            <label htmlFor="weekly-digest" className="font-medium text-gray-900 cursor-pointer">
              Weekly Job Digest
            </label>
            <p className="text-sm text-gray-600 mt-1">
              Receive a weekly email with new high-match job opportunities
            </p>
          </div>
          <button
            id="weekly-digest"
            type="button"
            role="switch"
            aria-checked={weeklyDigest}
            onClick={() => setWeeklyDigest(!weeklyDigest)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
              weeklyDigest ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                weeklyDigest ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Instant Alerts Toggle */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex-1">
            <label htmlFor="instant-alerts" className="font-medium text-gray-900 cursor-pointer">
              Instant Match Alerts
            </label>
            <p className="text-sm text-gray-600 mt-1">
              Get notified immediately when a new job matches your profile
            </p>
          </div>
          <button
            id="instant-alerts"
            type="button"
            role="switch"
            aria-checked={instantAlerts}
            onClick={() => setInstantAlerts(!instantAlerts)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
              instantAlerts ? 'bg-blue-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                instantAlerts ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Minimum Match Score Slider */}
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <label htmlFor="min-match-score" className="font-medium text-gray-900">
            Minimum Match Score: {minMatchScore}%
          </label>
          <p className="text-sm text-gray-600 mt-1 mb-4">
            Only notify me about jobs with a match score of at least {minMatchScore}%
          </p>
          <input
            id="min-match-score"
            type="range"
            min="50"
            max="100"
            step="5"
            value={minMatchScore}
            onChange={(e) => setMinMatchScore(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-2">
          <PreviewEmailButton />
          <Button
            onClick={handleSave}
            disabled={updatePrefsMutation.isPending}
            className="min-w-[120px]"
          >
            {updatePrefsMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Preferences'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
