import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Edit2, Trash2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface NotesSectionProps {
  assessmentId: number;
  currentUserId: number;
}

export function NotesSection({ assessmentId, currentUserId }: NotesSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  const { data: notes, isLoading, refetch } = trpc.assessment.getNotes.useQuery({
    assessmentId
  });

  const addNoteMutation = trpc.assessment.addNote.useMutation({
    onSuccess: () => {
      toast.success("Note added successfully");
      setNewNote("");
      setIsAdding(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to add note: ${error.message}`);
    }
  });

  const updateNoteMutation = trpc.assessment.updateNote.useMutation({
    onSuccess: () => {
      toast.success("Note updated successfully");
      setEditingNoteId(null);
      setEditingText("");
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to update note: ${error.message}`);
    }
  });

  const deleteNoteMutation = trpc.assessment.deleteNote.useMutation({
    onSuccess: () => {
      toast.success("Note deleted successfully");
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to delete note: ${error.message}`);
    }
  });

  const handleAddNote = () => {
    if (!newNote.trim()) {
      toast.error("Please enter a note");
      return;
    }

    addNoteMutation.mutate({
      assessmentId,
      note: newNote
    });
  };

  const handleUpdateNote = (noteId: number) => {
    if (!editingText.trim()) {
      toast.error("Note cannot be empty");
      return;
    }

    updateNoteMutation.mutate({
      noteId,
      note: editingText
    });
  };

  const handleDeleteNote = (noteId: number) => {
    if (confirm("Are you sure you want to delete this note?")) {
      deleteNoteMutation.mutate({ noteId });
    }
  };

  const startEditing = (noteId: number, currentText: string) => {
    setEditingNoteId(noteId);
    setEditingText(currentText);
  };

  const cancelEditing = () => {
    setEditingNoteId(null);
    setEditingText("");
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Admin Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Admin Notes</CardTitle>
            <CardDescription>
              Internal notes about this candidate's assessment. Use @username to mention other admins.
            </CardDescription>
          </div>
          {!isAdding && (
            <Button onClick={() => setIsAdding(true)} size="sm">
              <Plus className="h-4 w-4 mr-1" />
              Add Note
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add new note form */}
        {isAdding && (
          <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5">
            <Textarea
              placeholder="Write your note here..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              rows={4}
              className="mb-3"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleAddNote}
                disabled={addNoteMutation.isPending}
                size="sm"
              >
                {addNoteMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-1" />
                    Save Note
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAdding(false);
                  setNewNote("");
                }}
                size="sm"
              >
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Notes list */}
        {notes && notes.length > 0 ? (
          <div className="space-y-3">
            {notes.map((note) => (
              <div
                key={note.id}
                className="p-4 border rounded-lg bg-gray-50"
              >
                {editingNoteId === note.id ? (
                  // Edit mode
                  <div>
                    <Textarea
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      rows={4}
                      className="mb-3"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleUpdateNote(note.id)}
                        disabled={updateNoteMutation.isPending}
                        size="sm"
                      >
                        {updateNoteMutation.isPending ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin mr-1" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="h-4 w-4 mr-1" />
                            Save
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={cancelEditing}
                        size="sm"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  // View mode
                  <>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-navy">
                          {note.adminName || "Unknown Admin"}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {format(new Date(note.createdAt), "MMM d, yyyy 'at' h:mm a")}
                        </Badge>
                        {note.updatedAt && new Date(note.updatedAt).getTime() !== new Date(note.createdAt).getTime() && (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            Edited
                          </Badge>
                        )}
                      </div>
                      {note.adminId === currentUserId && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => startEditing(note.id, note.note)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteNote(note.id)}
                            disabled={deleteNoteMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      )}
                    </div>
                    <p 
                      className="text-sm text-gray-700 whitespace-pre-wrap"
                      dangerouslySetInnerHTML={{
                        __html: note.note.replace(
                          /@([a-zA-Z0-9_-]+)/g,
                          '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">@$1</span>'
                        )
                      }}
                    />
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No notes yet. Add the first note about this candidate.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
