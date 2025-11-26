import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2, Copy, Star, TrendingUp, Share2, Globe } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface Criterion {
  name: string;
  weight: number;
  description?: string;
}

export default function ComparisonTemplates() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [publishCategory, setPublishCategory] = useState("");
  const [publishIndustry, setPublishIndustry] = useState("");
  
  const [templateName, setTemplateName] = useState("");
  const [templateDescription, setTemplateDescription] = useState("");
  const [criteria, setCriteria] = useState<Criterion[]>([
    { name: "Experience Match", weight: 30, description: "Years of experience and role relevance" },
    { name: "Skills Alignment", weight: 30, description: "Technical and soft skills match" },
    { name: "Culture Fit", weight: 25, description: "Values and work style compatibility" },
    { name: "Growth Potential", weight: 15, description: "Learning ability and career trajectory" },
  ]);
  const [isDefault, setIsDefault] = useState(false);

  const { data: templates, refetch } = trpc.employer.getTemplates.useQuery();
  const createTemplate = trpc.employer.createTemplate.useMutation();
  const updateTemplate = trpc.employer.updateTemplate.useMutation();
  const deleteTemplate = trpc.employer.deleteTemplate.useMutation();
  const duplicateTemplate = trpc.employer.duplicateTemplate.useMutation();
  const publishTemplate = trpc.marketplace.publishTemplate.useMutation();

  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);
  const isWeightValid = totalWeight === 100;

  const handleCreateTemplate = async () => {
    if (!templateName.trim()) {
      toast.error("Please enter a template name");
      return;
    }

    if (!isWeightValid) {
      toast.error("Total weight must equal 100%");
      return;
    }

    try {
      await createTemplate.mutateAsync({
        name: templateName,
        description: templateDescription,
        criteria,
        isDefault,
      });

      toast.success("Template created successfully");
      setCreateDialogOpen(false);
      resetForm();
      refetch();
    } catch (error) {
      toast.error("Failed to create template");
    }
  };

  const handleUpdateTemplate = async () => {
    if (!selectedTemplate) return;

    if (!templateName.trim()) {
      toast.error("Please enter a template name");
      return;
    }

    if (!isWeightValid) {
      toast.error("Total weight must equal 100%");
      return;
    }

    try {
      await updateTemplate.mutateAsync({
        id: selectedTemplate.id,
        name: templateName,
        description: templateDescription,
        criteria,
        isDefault,
      });

      toast.success("Template updated successfully");
      setEditDialogOpen(false);
      resetForm();
      refetch();
    } catch (error) {
      toast.error("Failed to update template");
    }
  };

  const handleDeleteTemplate = async (id: number) => {
    if (!confirm("Are you sure you want to delete this template?")) return;

    try {
      await deleteTemplate.mutateAsync({ id });
      toast.success("Template deleted successfully");
      refetch();
    } catch (error) {
      toast.error("Failed to delete template");
    }
  };

  const handleDuplicateTemplate = async (id: number) => {
    try {
      await duplicateTemplate.mutateAsync({ id });
      toast.success("Template duplicated successfully");
      refetch();
    } catch (error) {
      toast.error("Failed to duplicate template");
    }
  };

  const openPublishDialog = (template: any) => {
    setSelectedTemplate(template);
    setPublishCategory("");
    setPublishIndustry("");
    setPublishDialogOpen(true);
  };

  const handlePublishTemplate = async () => {
    if (!publishCategory) {
      toast.error("Please select a category");
      return;
    }

    try {
      await publishTemplate.mutateAsync({
        templateId: selectedTemplate.id,
        category: publishCategory,
        industry: publishIndustry || undefined,
      });
      toast.success("Template published to marketplace!");
      setPublishDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to publish template");
    }
  };

  const openEditDialog = (template: any) => {
    setSelectedTemplate(template);
    setTemplateName(template.name);
    setTemplateDescription(template.description || "");
    setCriteria(template.criteria);
    setIsDefault(template.isDefault === 1);
    setEditDialogOpen(true);
  };

  const resetForm = () => {
    setTemplateName("");
    setTemplateDescription("");
    setCriteria([
      { name: "Experience Match", weight: 30, description: "Years of experience and role relevance" },
      { name: "Skills Alignment", weight: 30, description: "Technical and soft skills match" },
      { name: "Culture Fit", weight: 25, description: "Values and work style compatibility" },
      { name: "Growth Potential", weight: 15, description: "Learning ability and career trajectory" },
    ]);
    setIsDefault(false);
    setSelectedTemplate(null);
  };

  const addCriterion = () => {
    setCriteria([...criteria, { name: "", weight: 0, description: "" }]);
  };

  const removeCriterion = (index: number) => {
    setCriteria(criteria.filter((_, i) => i !== index));
  };

  const updateCriterion = (index: number, field: keyof Criterion, value: any) => {
    const updated = [...criteria];
    updated[index] = { ...updated[index], [field]: value };
    setCriteria(updated);
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Comparison Templates</h1>
          <p className="text-muted-foreground mt-2">
            Create reusable evaluation criteria with weighted scoring for consistent candidate comparisons
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Template
        </Button>
      </div>

      {templates && templates.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Templates Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first comparison template to standardize candidate evaluations
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {templates?.map((template) => (
            <Card key={template.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {template.name}
                      {template.isDefault === 1 && (
                        <Badge variant="secondary" className="ml-2">
                          <Star className="h-3 w-3 mr-1" />
                          Default
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {template.description || "No description"}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-4">
                  {template.criteria.map((criterion: Criterion, idx: number) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <div>
                        <span className="font-medium">{criterion.name}</span>
                        {criterion.description && (
                          <p className="text-xs text-muted-foreground">{criterion.description}</p>
                        )}
                      </div>
                      <Badge variant="outline">{criterion.weight}%</Badge>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                  <span>Used {template.usageCount || 0} times</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openPublishDialog(template)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Share2 className="h-3 w-3 mr-1" />
                    Publish
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(template)}
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDuplicateTemplate(template.id)}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Duplicate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteTemplate(template.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Template Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Comparison Template</DialogTitle>
            <DialogDescription>
              Define evaluation criteria with weighted scoring for consistent candidate comparisons
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Template Name</Label>
              <Input
                id="name"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g., Senior Engineer Evaluation"
              />
            </div>

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                placeholder="Describe when to use this template..."
                rows={2}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Evaluation Criteria</Label>
                <Button variant="outline" size="sm" onClick={addCriterion}>
                  <Plus className="h-3 w-3 mr-1" />
                  Add Criterion
                </Button>
              </div>

              <div className="space-y-4">
                {criteria.map((criterion, index) => (
                  <Card key={index}>
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <Label className="text-xs">Criterion Name</Label>
                            <Input
                              value={criterion.name}
                              onChange={(e) => updateCriterion(index, "name", e.target.value)}
                              placeholder="e.g., Technical Skills"
                            />
                          </div>
                          {criteria.length > 1 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeCriterion(index)}
                              className="mt-5"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        <div>
                          <Label className="text-xs">Description (Optional)</Label>
                          <Input
                            value={criterion.description || ""}
                            onChange={(e) => updateCriterion(index, "description", e.target.value)}
                            placeholder="What does this criterion evaluate?"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <Label className="text-xs">Weight</Label>
                            <span className="text-sm font-medium">{criterion.weight}%</span>
                          </div>
                          <Slider
                            value={[criterion.weight]}
                            onValueChange={(value) => updateCriterion(index, "weight", value[0])}
                            max={100}
                            step={5}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4 p-3 bg-muted rounded-md">
                <span className="text-sm font-medium">Total Weight:</span>
                <span className={`text-sm font-bold ${isWeightValid ? "text-green-600" : "text-destructive"}`}>
                  {totalWeight}% {isWeightValid ? "✓" : `(must be 100%)`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="isDefault" className="cursor-pointer">
                Set as default template
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setCreateDialogOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleCreateTemplate} disabled={!isWeightValid || createTemplate.isPending}>
              {createTemplate.isPending ? "Creating..." : "Create Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Template Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Comparison Template</DialogTitle>
            <DialogDescription>
              Update evaluation criteria and weights
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Template Name</Label>
              <Input
                id="edit-name"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="edit-description">Description (Optional)</Label>
              <Textarea
                id="edit-description"
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                rows={2}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Evaluation Criteria</Label>
                <Button variant="outline" size="sm" onClick={addCriterion}>
                  <Plus className="h-3 w-3 mr-1" />
                  Add Criterion
                </Button>
              </div>

              <div className="space-y-4">
                {criteria.map((criterion, index) => (
                  <Card key={index}>
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <Label className="text-xs">Criterion Name</Label>
                            <Input
                              value={criterion.name}
                              onChange={(e) => updateCriterion(index, "name", e.target.value)}
                            />
                          </div>
                          {criteria.length > 1 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeCriterion(index)}
                              className="mt-5"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        <div>
                          <Label className="text-xs">Description (Optional)</Label>
                          <Input
                            value={criterion.description || ""}
                            onChange={(e) => updateCriterion(index, "description", e.target.value)}
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <Label className="text-xs">Weight</Label>
                            <span className="text-sm font-medium">{criterion.weight}%</span>
                          </div>
                          <Slider
                            value={[criterion.weight]}
                            onValueChange={(value) => updateCriterion(index, "weight", value[0])}
                            max={100}
                            step={5}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4 p-3 bg-muted rounded-md">
                <span className="text-sm font-medium">Total Weight:</span>
                <span className={`text-sm font-bold ${isWeightValid ? "text-green-600" : "text-destructive"}`}>
                  {totalWeight}% {isWeightValid ? "✓" : `(must be 100%)`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="edit-isDefault"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="edit-isDefault" className="cursor-pointer">
                Set as default template
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditDialogOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleUpdateTemplate} disabled={!isWeightValid || updateTemplate.isPending}>
              {updateTemplate.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Publish Dialog */}
      <Dialog open={publishDialogOpen} onOpenChange={setPublishDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Publish to Marketplace
            </DialogTitle>
            <DialogDescription>
              Share this template with the community. Your company information will be anonymized.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="publish-category">Category *</Label>
              <select
                id="publish-category"
                value={publishCategory}
                onChange={(e) => setPublishCategory(e.target.value)}
                className="w-full px-3 py-2 border rounded-md mt-1"
              >
                <option value="">Select a category</option>
                <option value="Engineering">Engineering</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Sales">Sales</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
                <option value="Customer Service">Customer Service</option>
                <option value="Technology">Technology</option>
              </select>
            </div>

            <div>
              <Label htmlFor="publish-industry">Industry (Optional)</Label>
              <select
                id="publish-industry"
                value={publishIndustry}
                onChange={(e) => setPublishIndustry(e.target.value)}
                className="w-full px-3 py-2 border rounded-md mt-1"
              >
                <option value="">Select an industry</option>
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Finance">Finance</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Retail">Retail</option>
                <option value="Education">Education</option>
                <option value="Government">Government</option>
              </select>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Once published, other employers can discover and import your template.
                Your company name will not be visible to maintain privacy.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setPublishDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePublishTemplate} disabled={publishTemplate.isPending}>
              {publishTemplate.isPending ? "Publishing..." : "Publish Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
