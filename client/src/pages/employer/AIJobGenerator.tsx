import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Sparkles, Plus, X, Copy, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function AIJobGenerator() {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [responsibilities, setResponsibilities] = useState<string[]>([""]);
  const [requiredSkills, setRequiredSkills] = useState<string[]>([""]);
  const [preferredSkills, setPreferredSkills] = useState<string[]>([""]);
  const [education, setEducation] = useState("");
  const [certifications, setCertifications] = useState<string[]>([""]);
  const [salaryRange, setSalaryRange] = useState("");
  const [benefits, setBenefits] = useState<string[]>([""]);
  const [generatedDescription, setGeneratedDescription] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const generateMutation = trpc.employerAI.generateJobDescription.useMutation({
    onSuccess: (data) => {
      setGeneratedDescription(data);
      toast.success("Job description generated successfully!");
    },
    onError: (error) => {
      toast.error("Failed to generate job description: " + error.message);
    },
  });

  const handleGenerate = () => {
    if (!title.trim()) {
      toast.error("Please enter a job title");
      return;
    }

    generateMutation.mutate({
      title,
      department: department || undefined,
      location: location || undefined,
      employmentType: employmentType || undefined,
      experienceLevel: experienceLevel || undefined,
      keyResponsibilities: responsibilities.filter(r => r.trim()),
      requiredSkills: requiredSkills.filter(s => s.trim()),
      preferredSkills: preferredSkills.filter(s => s.trim()),
      educationRequirements: education || undefined,
      certifications: certifications.filter(c => c.trim()),
      salaryRange: salaryRange || undefined,
      benefits: benefits.filter(b => b.trim()),
    });
  };

  const handleCopyDescription = () => {
    if (generatedDescription) {
      navigator.clipboard.writeText(generatedDescription.fullDescription);
      setCopied(true);
      toast.success("Description copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const addArrayItem = (arr: string[], setArr: (arr: string[]) => void) => {
    setArr([...arr, ""]);
  };

  const removeArrayItem = (arr: string[], setArr: (arr: string[]) => void, index: number) => {
    setArr(arr.filter((_, i) => i !== index));
  };

  const updateArrayItem = (arr: string[], setArr: (arr: string[]) => void, index: number, value: string) => {
    const newArr = [...arr];
    newArr[index] = value;
    setArr(newArr);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy-900 mb-2">AI Job Description Generator</h1>
          <p className="text-gray-600">
            Use AI to create compelling, professional job descriptions that attract top talent
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Job Requirements</CardTitle>
                <CardDescription>Fill in the details to generate a professional job description</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Job Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Medical Physicist"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g., Radiation Oncology"
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., Washington, DC"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="employmentType">Employment Type</Label>
                    <Select value={employmentType} onValueChange={setEmploymentType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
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
                    <Label htmlFor="experienceLevel">Experience Level</Label>
                    <Select value={experienceLevel} onValueChange={setExperienceLevel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entry Level</SelectItem>
                        <SelectItem value="mid">Mid Level</SelectItem>
                        <SelectItem value="senior">Senior Level</SelectItem>
                        <SelectItem value="lead">Lead/Principal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Key Responsibilities</Label>
                  {responsibilities.map((resp, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <Input
                        value={resp}
                        onChange={(e) => updateArrayItem(responsibilities, setResponsibilities, index, e.target.value)}
                        placeholder="e.g., Develop treatment plans"
                      />
                      {responsibilities.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeArrayItem(responsibilities, setResponsibilities, index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayItem(responsibilities, setResponsibilities)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Responsibility
                  </Button>
                </div>

                <div>
                  <Label>Required Skills</Label>
                  {requiredSkills.map((skill, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <Input
                        value={skill}
                        onChange={(e) => updateArrayItem(requiredSkills, setRequiredSkills, index, e.target.value)}
                        placeholder="e.g., IMRT planning"
                      />
                      {requiredSkills.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeArrayItem(requiredSkills, setRequiredSkills, index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayItem(requiredSkills, setRequiredSkills)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Skill
                  </Button>
                </div>

                <div>
                  <Label>Preferred Skills</Label>
                  {preferredSkills.map((skill, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <Input
                        value={skill}
                        onChange={(e) => updateArrayItem(preferredSkills, setPreferredSkills, index, e.target.value)}
                        placeholder="e.g., SBRT experience"
                      />
                      {preferredSkills.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeArrayItem(preferredSkills, setPreferredSkills, index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayItem(preferredSkills, setPreferredSkills)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Skill
                  </Button>
                </div>

                <div>
                  <Label htmlFor="education">Education Requirements</Label>
                  <Textarea
                    id="education"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="e.g., Master's in Medical Physics"
                    rows={2}
                  />
                </div>

                <div>
                  <Label>Certifications</Label>
                  {certifications.map((cert, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <Input
                        value={cert}
                        onChange={(e) => updateArrayItem(certifications, setCertifications, index, e.target.value)}
                        placeholder="e.g., ABR Board Certified"
                      />
                      {certifications.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeArrayItem(certifications, setCertifications, index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayItem(certifications, setCertifications)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Certification
                  </Button>
                </div>

                <div>
                  <Label htmlFor="salaryRange">Salary Range</Label>
                  <Input
                    id="salaryRange"
                    value={salaryRange}
                    onChange={(e) => setSalaryRange(e.target.value)}
                    placeholder="e.g., $150,000 - $200,000"
                  />
                </div>

                <div>
                  <Label>Benefits</Label>
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <Input
                        value={benefit}
                        onChange={(e) => updateArrayItem(benefits, setBenefits, index, e.target.value)}
                        placeholder="e.g., Health insurance"
                      />
                      {benefits.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeArrayItem(benefits, setBenefits, index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayItem(benefits, setBenefits)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Benefit
                  </Button>
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={generateMutation.isPending}
                  className="w-full"
                  size="lg"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Generate Job Description
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Generated Output */}
          <div>
            {generatedDescription ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Generated Job Description</CardTitle>
                      <Button variant="outline" size="sm" onClick={handleCopyDescription}>
                        {copied ? (
                          <>
                            <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy Full Description
                          </>
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{generatedDescription.title}</h3>
                      <p className="text-gray-700">{generatedDescription.summary}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Key Responsibilities</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {generatedDescription.responsibilities.map((resp: string, index: number) => (
                          <li key={index} className="text-gray-700">{resp}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Required Qualifications</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {generatedDescription.requirements.map((req: string, index: number) => (
                          <li key={index} className="text-gray-700">{req}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Preferred Qualifications</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {generatedDescription.preferredQualifications.map((qual: string, index: number) => (
                          <li key={index} className="text-gray-700">{qual}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Benefits</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {generatedDescription.benefits.map((benefit: string, index: number) => (
                          <li key={index} className="text-gray-700">{benefit}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t">
                      <h4 className="font-semibold mb-2">Full Description</h4>
                      <p className="text-gray-700 whitespace-pre-wrap">{generatedDescription.fullDescription}</p>
                    </div>
                  </CardContent>
                </Card>

                <Button onClick={() => setGeneratedDescription(null)} variant="outline" className="w-full">
                  Generate Another
                </Button>
              </div>
            ) : (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <Sparkles className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    AI-Generated Description Will Appear Here
                  </h3>
                  <p className="text-gray-500">
                    Fill in the job requirements and click "Generate" to create a professional job description
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
