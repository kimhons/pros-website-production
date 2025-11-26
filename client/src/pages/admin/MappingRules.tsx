import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2, TestTube } from "lucide-react";

export default function MappingRules() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    ruleType: "title" as "title" | "department" | "location" | "clearance",
    pattern: "",
    replacement: "",
    priority: 0,
  });

  const [testData, setTestData] = useState({
    pattern: "",
    replacement: "",
    testInput: "",
  });
  const [testResult, setTestResult] = useState<string | null>(null);

  const { data: rules, isLoading, refetch } = trpc.jobImport.getMappingRules.useQuery();
  const createMutation = trpc.jobImport.createMappingRule.useMutation();
  const updateMutation = trpc.jobImport.updateMappingRule.useMutation();
  const deleteMutation = trpc.jobImport.deleteMappingRule.useMutation();
  const testMutation = trpc.jobImport.testMappingRule.useMutation();

  const handleCreate = async () => {
    try {
      await createMutation.mutateAsync(formData);
      toast.success("Mapping rule created successfully");
      setCreateDialogOpen(false);
      setFormData({
        name: "",
        ruleType: "title",
        pattern: "",
        replacement: "",
        priority: 0,
      });
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to create mapping rule");
    }
  };

  const handleEdit = (rule: any) => {
    setSelectedRule(rule);
    setFormData({
      name: rule.name,
      ruleType: rule.ruleType,
      pattern: rule.pattern,
      replacement: rule.replacement,
      priority: rule.priority,
    });
    setEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!selectedRule) return;
    
    try {
      await updateMutation.mutateAsync({
        id: selectedRule.id,
        ...formData,
      });
      toast.success("Mapping rule updated successfully");
      setEditDialogOpen(false);
      setSelectedRule(null);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to update mapping rule");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this mapping rule?")) return;
    
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Mapping rule deleted successfully");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete mapping rule");
    }
  };

  const handleTest = async () => {
    try {
      const result = await testMutation.mutateAsync(testData);
      setTestResult(result.result);
      toast.success("Test completed");
    } catch (error: any) {
      toast.error(error.message || "Test failed");
    }
  };

  const getRuleTypeColor = (type: string) => {
    switch (type) {
      case "title": return "bg-blue-100 text-blue-800";
      case "department": return "bg-green-100 text-green-800";
      case "location": return "bg-purple-100 text-purple-800";
      case "clearance": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Field Mapping Rules</h1>
          <p className="text-muted-foreground mt-2">
            Define transformation rules for imported job data
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setTestDialogOpen(true)}>
            <TestTube className="w-4 h-4 mr-2" />
            Test Rule
          </Button>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Rule
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        {rules?.map((rule: any) => (
          <Card key={rule.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {rule.name}
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getRuleTypeColor(rule.ruleType)}`}>
                      {rule.ruleType}
                    </span>
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Priority: {rule.priority} | Status: {rule.isActive ? "Active" : "Inactive"}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(rule)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(rule.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Pattern</Label>
                  <code className="block mt-1 p-2 bg-muted rounded text-sm">{rule.pattern}</code>
                </div>
                <div>
                  <Label className="text-sm font-medium">Replacement</Label>
                  <code className="block mt-1 p-2 bg-muted rounded text-sm">{rule.replacement}</code>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {rules?.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No mapping rules configured yet</p>
              <Button className="mt-4" onClick={() => setCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Rule
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Mapping Rule</DialogTitle>
            <DialogDescription>
              Define a transformation rule for imported job data
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Rule Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Normalize Senior Physicist Title"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ruleType">Field Type</Label>
              <Select value={formData.ruleType} onValueChange={(value: any) => setFormData({ ...formData, ruleType: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="location">Location</SelectItem>
                  <SelectItem value="clearance">Clearance Level</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pattern">Pattern (Regex or Exact Match)</Label>
              <Textarea
                id="pattern"
                value={formData.pattern}
                onChange={(e) => setFormData({ ...formData, pattern: e.target.value })}
                placeholder="e.g., Senior.*Physicist or exact:Senior Physicist"
                rows={2}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="replacement">Replacement Value</Label>
              <Input
                id="replacement"
                value={formData.replacement}
                onChange={(e) => setFormData({ ...formData, replacement: e.target.value })}
                placeholder="e.g., Medical Physicist III"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="priority">Priority (higher = applied first)</Label>
              <Input
                id="priority"
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Mapping Rule</DialogTitle>
            <DialogDescription>
              Update the transformation rule
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Rule Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-pattern">Pattern</Label>
              <Textarea
                id="edit-pattern"
                value={formData.pattern}
                onChange={(e) => setFormData({ ...formData, pattern: e.target.value })}
                rows={2}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-replacement">Replacement</Label>
              <Input
                id="edit-replacement"
                value={formData.replacement}
                onChange={(e) => setFormData({ ...formData, replacement: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-priority">Priority</Label>
              <Input
                id="edit-priority"
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Update Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Test Dialog */}
      <Dialog open={testDialogOpen} onOpenChange={setTestDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Test Mapping Rule</DialogTitle>
            <DialogDescription>
              Test a transformation pattern before creating the rule
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="test-pattern">Pattern</Label>
              <Textarea
                id="test-pattern"
                value={testData.pattern}
                onChange={(e) => setTestData({ ...testData, pattern: e.target.value })}
                placeholder="e.g., Senior.*Physicist"
                rows={2}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="test-replacement">Replacement</Label>
              <Input
                id="test-replacement"
                value={testData.replacement}
                onChange={(e) => setTestData({ ...testData, replacement: e.target.value })}
                placeholder="e.g., Medical Physicist III"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="test-input">Test Input</Label>
              <Input
                id="test-input"
                value={testData.testInput}
                onChange={(e) => setTestData({ ...testData, testInput: e.target.value })}
                placeholder="e.g., Senior Medical Physicist"
              />
            </div>
            {testResult !== null && (
              <div className="grid gap-2">
                <Label>Result</Label>
                <div className="p-3 bg-muted rounded">
                  <code className="text-sm">{testResult}</code>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTestDialogOpen(false)}>Close</Button>
            <Button onClick={handleTest} disabled={testMutation.isPending}>
              {testMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Test Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
