import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Building2, Upload, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function CompanyProfile() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    industry: "",
    website: "",
    address: "",
    phone: "",
    email: "",
  });

  const { data: company, isLoading, refetch } = trpc.employer.getCompany.useQuery();

  const updateCompany = trpc.employer.updateCompany.useMutation({
    onSuccess: () => {
      toast.success("Company profile updated successfully!");
      setIsEditing(false);
      refetch();
    },
    onError: (error: any) => {
      toast.error(`Update failed: ${error.message}`);
    },
  });

  const uploadLogo = trpc.employer.uploadLogo.useMutation({
    onSuccess: () => {
      toast.success("Logo uploaded successfully!");
      setLogoFile(null);
      refetch();
    },
    onError: (error: any) => {
      toast.error(`Upload failed: ${error.message}`);
    },
  });

  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name || "",
        description: company.description || "",
        industry: company.industry || "",
        website: company.website || "",
        address: company.address || "",
        phone: company.phone || "",
        email: company.email || "",
      });
    }
  }, [company]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompany.mutate(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error("Please upload an image file");
        return;
      }
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error("File size must be less than 2MB");
        return;
      }
      setLogoFile(file);
    }
  };

  const handleLogoUpload = () => {
    if (!logoFile) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      uploadLogo.mutate({
        fileName: logoFile.name,
        fileData: base64,
        fileType: logoFile.type,
      });
    };
    reader.readAsDataURL(logoFile);
  };

  if (authLoading || isLoading) {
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
            <CardTitle>No Company Found</CardTitle>
            <CardDescription>
              Please complete your company registration first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/employer/register")} className="w-full">
              Register Company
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
          <h1 className="text-3xl font-bold">Company Profile</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your company information and branding
          </p>
        </div>

        <div className="grid gap-6">
          {/* Company Logo */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company Logo
              </CardTitle>
              <CardDescription>
                Upload your company logo (max 2MB, image files only)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <div className="h-24 w-24 rounded-lg bg-gray-200 flex items-center justify-center overflow-hidden border-2 border-border">
                  {company.logoUrl ? (
                    <img src={company.logoUrl} alt="Company Logo" className="h-full w-full object-cover" />
                  ) : (
                    <Building2 className="h-12 w-12 text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  {logoFile ? (
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-medium">{logoFile.name}</span>
                      <Button
                        onClick={handleLogoUpload}
                        disabled={uploadLogo.isPending}
                        size="sm"
                      >
                        {uploadLogo.isPending ? "Uploading..." : "Upload"}
                      </Button>
                      <Button
                        onClick={() => setLogoFile(null)}
                        variant="outline"
                        size="sm"
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="logo" className="cursor-pointer">
                        <div className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-border rounded-lg hover:border-primary transition-colors w-fit">
                          <Upload className="h-4 w-4" />
                          <span className="text-sm">Choose Logo</span>
                        </div>
                      </label>
                      <input
                        id="logo"
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleLogoChange}
                      />
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Company Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Company Information</CardTitle>
                  <CardDescription>
                    {isEditing ? "Edit your company details" : "View your company details"}
                  </CardDescription>
                </div>
                {!isEditing && (
                  <Button onClick={() => setIsEditing(true)} variant="outline">
                    Edit
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Company Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="industry">Industry</Label>
                      <Input
                        id="industry"
                        value={formData.industry}
                        onChange={(e) => handleChange('industry', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        type="url"
                        value={formData.website}
                        onChange={(e) => handleChange('website', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleChange('address', e.target.value)}
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Contact Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        // Reset form to original values
                        if (company) {
                          setFormData({
                            name: company.name || "",
                            description: company.description || "",
                            industry: company.industry || "",
                            website: company.website || "",
                            address: company.address || "",
                            phone: company.phone || "",
                            email: company.email || "",
                          });
                        }
                      }}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={updateCompany.isPending}
                      className="flex-1"
                    >
                      {updateCompany.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label className="text-muted-foreground">Company Name</Label>
                    <p className="text-lg font-medium">{company.name}</p>
                  </div>

                  {company.description && (
                    <div>
                      <Label className="text-muted-foreground">Description</Label>
                      <p className="whitespace-pre-line">{company.description}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    {company.industry && (
                      <div>
                        <Label className="text-muted-foreground">Industry</Label>
                        <p>{company.industry}</p>
                      </div>
                    )}
                    {company.website && (
                      <div>
                        <Label className="text-muted-foreground">Website</Label>
                        <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          {company.website}
                        </a>
                      </div>
                    )}
                  </div>

                  {company.address && (
                    <div>
                      <Label className="text-muted-foreground">Address</Label>
                      <p className="whitespace-pre-line">{company.address}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    {company.phone && (
                      <div>
                        <Label className="text-muted-foreground">Phone</Label>
                        <p>{company.phone}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-muted-foreground">Contact Email</Label>
                      <p>{company.email}</p>
                    </div>
                  </div>

                  <div>
                    <Label className="text-muted-foreground">Verification Status</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {company.isVerified ? (
                        <>
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                          <span className="text-green-600 font-medium">Verified</span>
                        </>
                      ) : (
                        <>
                          <div className="h-5 w-5 rounded-full border-2 border-yellow-500" />
                          <span className="text-yellow-600 font-medium">Pending Verification</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
