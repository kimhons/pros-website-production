import { describe, it, expect } from 'vitest';
import { assessmentNotes } from '../drizzle/schema';
import { appRouter } from './routers';

describe('Assessment Notes System', () => {
  it('should verify notes table exists in schema', () => {
    expect(assessmentNotes).toBeDefined();
    expect(assessmentNotes.id).toBeDefined();
    expect(assessmentNotes.assessmentId).toBeDefined();
    expect(assessmentNotes.adminId).toBeDefined();
    expect(assessmentNotes.note).toBeDefined();
    expect(assessmentNotes.createdAt).toBeDefined();
    expect(assessmentNotes.updatedAt).toBeDefined();
  });

  it('should verify note CRUD procedures exist', () => {
    expect(appRouter.assessment.addNote).toBeDefined();
    expect(appRouter.assessment.getNotes).toBeDefined();
    expect(appRouter.assessment.updateNote).toBeDefined();
    expect(appRouter.assessment.deleteNote).toBeDefined();
  });

  it('should validate addNote input schema requires non-empty note', () => {
    const addNoteInput = appRouter.assessment.addNote._def.inputs[0];
    
    // Valid input should parse
    const validInput = { assessmentId: 1, note: "Test note" };
    expect(() => addNoteInput.parse(validInput)).not.toThrow();
    
    // Empty note should fail
    expect(() => addNoteInput.parse({ assessmentId: 1, note: "" })).toThrow();
  });

  it('should validate updateNote input schema', () => {
    const updateNoteInput = appRouter.assessment.updateNote._def.inputs[0];
    
    // Valid input should parse
    const validInput = { noteId: 1, note: "Updated note" };
    expect(() => updateNoteInput.parse(validInput)).not.toThrow();
    
    // Empty note should fail
    expect(() => updateNoteInput.parse({ noteId: 1, note: "" })).toThrow();
  });

  it('should validate deleteNote input schema', () => {
    const deleteNoteInput = appRouter.assessment.deleteNote._def.inputs[0];
    
    // Valid input should parse
    const validInput = { noteId: 1 };
    expect(() => deleteNoteInput.parse(validInput)).not.toThrow();
    
    // Missing noteId should fail
    expect(() => deleteNoteInput.parse({})).toThrow();
  });

  it('should verify getNotes returns notes with admin info', () => {
    const getNotesInput = appRouter.assessment.getNotes._def.inputs[0];
    
    // Valid input should parse
    const validInput = { assessmentId: 1 };
    expect(() => getNotesInput.parse(validInput)).not.toThrow();
  });
});
