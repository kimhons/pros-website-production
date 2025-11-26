import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, Trash2, Download, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export function ResumeUpload() {
  const [uploading, setUploading] = useState(false);
  const utils = trpc.useUtils();

  // Get current resume
  const { data: resumeData, isLoading } = trpc.profile.getMyResume.useQuery();

  // Upload mutation
  const uploadMutation = trpc.profile.uploadResume.useMutation({
    onSuccess: () => {
      toast.success('Resume uploaded successfully!');
      utils.profile.getMyResume.invalidate();
      setUploading(false);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to upload resume');
      setUploading(false);
    },
  });

  // Delete mutation
  const deleteMutation = trpc.profile.deleteResume.useMutation({
    onSuccess: () => {
      toast.success('Resume deleted successfully');
      utils.profile.getMyResume.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete resume');
    },
  });

  // Parse resume mutation
  const parseMutation = trpc.profile.parseResume.useMutation({
    onSuccess: (data) => {
      toast.success('Resume parsed successfully! Your profile has been updated.');
      // Optionally show what was extracted
      if (data.data) {
        console.log('Extracted data:', data.data);
      }
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to parse resume');
    },
  });

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type. Only PDF, DOC, and DOCX files are allowed.');
      return;
    }

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      toast.error('File size exceeds 10MB limit.');
      return;
    }

    setUploading(true);

    // Convert to base64
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;
      const base64Content = base64Data.split(',')[1]; // Remove data:mime;base64, prefix

      uploadMutation.mutate({
        fileData: base64Content,
        fileName: file.name,
        fileType: file.type,
      });
    };
    reader.onerror = () => {
      toast.error('Failed to read file');
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete your resume?')) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Resume</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          <CardTitle>Resume</CardTitle>
        </div>
        <CardDescription>
          Upload your resume to make it easier to apply for positions. Accepted formats: PDF, DOC, DOCX (max 10MB)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {resumeData?.resumeUrl ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">{resumeData.resumeFileName}</p>
                  {resumeData.resumeUploadedAt && (
                    <p className="text-sm text-muted-foreground">
                      Uploaded {new Date(resumeData.resumeUploadedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <a href={resumeData.resumeUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </a>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => parseMutation.mutate({ resumeUrl: resumeData.resumeUrl! })}
                  disabled={parseMutation.isPending}
                >
                  {parseMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Parse
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="text-center">
              <label htmlFor="resume-replace" className="cursor-pointer">
                <Button variant="secondary" disabled={uploading} asChild>
                  <span>
                    {uploading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Replace Resume
                      </>
                    )}
                  </span>
                </Button>
                <input
                  id="resume-replace"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">No resume uploaded yet</p>
            <label htmlFor="resume-upload" className="cursor-pointer">
              <Button disabled={uploading} asChild>
                <span>
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Resume
                    </>
                  )}
                </span>
              </Button>
              <input
                id="resume-upload"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
