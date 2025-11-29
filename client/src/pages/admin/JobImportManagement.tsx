import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, RefreshCw, Trash2, Edit, Play, Pause, Clock, CheckCircle, XCircle, TrendingUp, Eye } from "lucide-react";
import { ImportPreviewModal } from "@/components/ImportPreviewModal";

export default function JobImportManagement() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [logsDialogOpen, setLogsDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: "",
    source: "indeed" as "indeed" | "linkedin" | "custom",
    apiKey: "",
    apiSecret: "",
    config: "{}",
    syncFrequency: 24,
  });

  const utils = trpc.useUtils();
  const { data: sources, isLoading } = trpc.jobImport.getSources.useQuery();
  const { data: logs } = trpc.jobImport.getLogs.useQuery({
    sourceId: selectedSource?.id,
    limit: 50,
  }, { enabled: !!selectedSource });
  const { data: stats } = trpc.jobImport.getStats.useQuery({
    sourceId: selectedSource?.id,
  }, { enabled: !!selectedSource });

  const createMutation = trpc.jobImport.createSource.useMutation({
    onSuccess: () => {
      toast.success("Import source created successfully");
      setCreateDialogOpen(false);
      resetForm();
      utils.jobImport.getSources.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to create source: ${error.message}`);
    },
  });

  const updateMutation = trpc.jobImport.updateSource.useMutation({
    onSuccess: () => {
      toast.success("Import source updated successfully");
      setEditDialogOpen(false);
      utils.jobImport.getSources.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to update source: ${error.message}`);
    },
  });

  const deleteMutation = trpc.jobImport.deleteSource.useMutation({
    onSuccess: () => {
      toast.success("Import source deleted successfully");
      utils.jobImport.getSources.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to delete source: ${error.message}`);
    },
  });

  const syncMutation = trpc.jobImport.syncSource.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success(`Sync completed: ${result.jobsImported} imported, ${result.jobsUpdated} updated, ${result.jobsSkipped} skipped`);
      } else {
        toast.error(`Sync failed: ${result.error}`);
      }
      utils.jobImport.getSources.invalidate();
      utils.jobImport.getLogs.invalidate();
      utils.jobImport.getStats.invalidate();
    },
    onError: (error) => {
      toast.error(`Sync error: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      source: "indeed",
      apiKey: "",
      apiSecret: "",
      config: "{}",
      syncFrequency: 24,
    });
  };

  const handleCreate = () => {
    createMutation.mutate(formData);
  };

  const handleEdit = (source: any) => {
    setSelectedSource(source);
    setFormData({
      name: source.name,
      source: source.source,
      apiKey: source.apiKey || "",
      apiSecret: source.apiSecret || "",
      config: source.config || "{}",
      syncFrequency: source.syncFrequency,
    });
    setEditDialogOpen(true);
  };

  const handleUpdate = () => {
    if (!selectedSource) return;
    updateMutation.mutate({
      id: selectedSource.id,
      ...formData,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this import source?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleToggleActive = (source: any) => {
    updateMutation.mutate({
      id: source.id,
      isActive: source.isActive ? 0 : 1,
    });
  };

  const handleSync = (id: number) => {
    syncMutation.mutate({ id });
  };

  const handleViewLogs = (source: any) => {
    setSelectedSource(source);
    setLogsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Job Import Management</h1>
          <p className="text-muted-foreground mt-2">
            Configure and manage automated job imports from external sources
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Import Source
        </Button>
      </div>

      {sources && sources.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Import Sources</h3>
            <p className="text-muted-foreground text-center mb-4">
              Get started by adding your first job import source
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Import Source
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {sources?.map((source) => (
            <Card key={source.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CardTitle>{source.name}</CardTitle>
                    <Badge variant={source.isActive ? "default" : "secondary"}>
                      {source.isActive ? "Active" : "Paused"}
                    </Badge>
                    <Badge variant="outline">{source.source}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleActive(source)}
                    >
                      {source.isActive ? (
                        <>
                          <Pause className="h-4 w-4 mr-2" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-2" />
                          Activate
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedSource(source);
                        setPreviewDialogOpen(true);
                      }}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSync(source.id)}
                      disabled={syncMutation.isPending}
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${syncMutation.isPending ? "animate-spin" : ""}`} />
                      Sync Now
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(source)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(source.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <CardDescription>
                  Syncs every {source.syncFrequency} hours
                  {source.lastSyncAt && (
                    <> · Last synced: {new Date(source.lastSyncAt).toLocaleString()}</>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="link"
                  onClick={() => handleViewLogs(source)}
                  className="p-0 h-auto"
                >
                  View Sync History →
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Import Source</DialogTitle>
            <DialogDescription>
              Configure a new job import source from external job boards
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Source Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Indeed Radiation Oncology Jobs"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="source">Source Type</Label>
              <Select
                value={formData.source}
                onValueChange={(value: any) => setFormData({ ...formData, source: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="indeed">Indeed API</SelectItem>
                  <SelectItem value="linkedin">LinkedIn Jobs API</SelectItem>
                  <SelectItem value="custom">Custom RSS/Scraper</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="apiKey">API Key</Label>
              <Input
                id="apiKey"
                type="password"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                placeholder="Enter API key"
              />
            </div>
            {formData.source === "linkedin" && (
              <div className="grid gap-2">
                <Label htmlFor="apiSecret">API Secret</Label>
                <Input
                  id="apiSecret"
                  type="password"
                  value={formData.apiSecret}
                  onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                  placeholder="Enter API secret"
                />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="config">Configuration (JSON)</Label>
              <Textarea
                id="config"
                value={formData.config}
                onChange={(e) => setFormData({ ...formData, config: e.target.value })}
                placeholder='{"query": "radiation oncology", "location": "United States"}'
                rows={4}
              />
              <p className="text-sm text-muted-foreground">
                Source-specific configuration in JSON format
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="syncFrequency">Sync Frequency (hours)</Label>
              <Input
                id="syncFrequency"
                type="number"
                value={formData.syncFrequency}
                onChange={(e) => setFormData({ ...formData, syncFrequency: parseInt(e.target.value) })}
                min={1}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating..." : "Create Source"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Import Source</DialogTitle>
            <DialogDescription>
              Update configuration for {selectedSource?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Source Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-apiKey">API Key</Label>
              <Input
                id="edit-apiKey"
                type="password"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                placeholder="Leave blank to keep current"
              />
            </div>
            {formData.source === "linkedin" && (
              <div className="grid gap-2">
                <Label htmlFor="edit-apiSecret">API Secret</Label>
                <Input
                  id="edit-apiSecret"
                  type="password"
                  value={formData.apiSecret}
                  onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                  placeholder="Leave blank to keep current"
                />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="edit-config">Configuration (JSON)</Label>
              <Textarea
                id="edit-config"
                value={formData.config}
                onChange={(e) => setFormData({ ...formData, config: e.target.value })}
                rows={4}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-syncFrequency">Sync Frequency (hours)</Label>
              <Input
                id="edit-syncFrequency"
                type="number"
                value={formData.syncFrequency}
                onChange={(e) => setFormData({ ...formData, syncFrequency: parseInt(e.target.value) })}
                min={1}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Updating..." : "Update Source"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Logs Dialog */}
      <Dialog open={logsDialogOpen} onOpenChange={setLogsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sync History - {selectedSource?.name}</DialogTitle>
            <DialogDescription>
              View sync logs and statistics
            </DialogDescription>
          </DialogHeader>

          {stats && (
            <div className="grid grid-cols-5 gap-4 py-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Syncs</CardDescription>
                  <CardTitle className="text-2xl">{stats.totalSyncs}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Successful</CardDescription>
                  <CardTitle className="text-2xl text-green-600">{stats.successfulSyncs}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Failed</CardDescription>
                  <CardTitle className="text-2xl text-red-600">{stats.failedSyncs}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Jobs Imported</CardDescription>
                  <CardTitle className="text-2xl">{stats.totalJobsImported}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Jobs Updated</CardDescription>
                  <CardTitle className="text-2xl">{stats.totalJobsUpdated}</CardTitle>
                </CardHeader>
              </Card>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-semibold">Recent Sync Logs</h3>
            {logs && logs.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No sync logs yet</p>
            ) : (
              <div className="space-y-2">
                {logs?.map((log) => (
                  <Card key={log.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {log.status === "success" ? (
                            <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                          ) : log.status === "failed" ? (
                            <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                          ) : (
                            <Clock className="h-5 w-5 text-yellow-600 mt-0.5" />
                          )}
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={
                                log.status === "success" ? "default" :
                                log.status === "failed" ? "destructive" : "secondary"
                              }>
                                {log.status}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {new Date(log.syncStartedAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm">
                              Found: {log.jobsFound} | Imported: {log.jobsImported} | Updated: {log.jobsUpdated} | Skipped: {log.jobsSkipped}
                            </p>
                            {log.errorMessage && (
                              <p className="text-sm text-red-600 mt-1">{log.errorMessage}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      {selectedSource && (
        <ImportPreviewModal
          open={previewDialogOpen}
          onOpenChange={setPreviewDialogOpen}
          sourceId={selectedSource.id}
          sourceName={selectedSource.name}
          onApply={() => handleSync(selectedSource.id)}
        />
      )}
    </div>
  );
}
