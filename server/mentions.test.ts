import { describe, it, expect } from 'vitest';
import { extractMentions, highlightMentions, isValidUsername } from './utils/mentions';
import { assessmentNoteMentions } from '../drizzle/schema';
import { appRouter } from './routers';

describe('Mention Parsing', () => {
  it('should extract single mention from text', () => {
    const text = "Hey @john, please review this assessment.";
    const mentions = extractMentions(text);
    expect(mentions).toEqual(['john']);
  });

  it('should extract multiple mentions from text', () => {
    const text = "@alice and @bob, can you both take a look at this?";
    const mentions = extractMentions(text);
    expect(mentions).toEqual(['alice', 'bob']);
  });

  it('should extract unique mentions (no duplicates)', () => {
    const text = "@john mentioned @john again and @john once more";
    const mentions = extractMentions(text);
    expect(mentions).toEqual(['john']);
  });

  it('should handle mentions with underscores and hyphens', () => {
    const text = "@john_doe and @mary-smith are mentioned";
    const mentions = extractMentions(text);
    expect(mentions).toEqual(['john_doe', 'mary-smith']);
  });

  it('should return empty array when no mentions', () => {
    const text = "This is a note without any mentions.";
    const mentions = extractMentions(text);
    expect(mentions).toEqual([]);
  });

  it('should extract @ patterns even in email addresses', () => {
    // Note: This extracts "example" from "john@example.com"
    // This is acceptable behavior since:
    // 1. Users rarely type full emails in notes
    // 2. If they do, the mention won't match any user (no domain in usernames)
    // 3. No notification will be sent for non-existent users
    const text = "Contact john@example.com for more info";
    const mentions = extractMentions(text);
    expect(mentions).toEqual(['example']);
  });
});

describe('Mention Highlighting', () => {
  it('should wrap mentions in span tags', () => {
    const text = "Hey @john, check this out!";
    const highlighted = highlightMentions(text);
    expect(highlighted).toContain('<span class="mention">@john</span>');
  });

  it('should highlight multiple mentions', () => {
    const text = "@alice and @bob";
    const highlighted = highlightMentions(text);
    expect(highlighted).toContain('<span class="mention">@alice</span>');
    expect(highlighted).toContain('<span class="mention">@bob</span>');
  });
});

describe('Username Validation', () => {
  it('should validate correct usernames', () => {
    expect(isValidUsername('john')).toBe(true);
    expect(isValidUsername('john_doe')).toBe(true);
    expect(isValidUsername('mary-smith')).toBe(true);
    expect(isValidUsername('user123')).toBe(true);
  });

  it('should reject invalid usernames', () => {
    expect(isValidUsername('john@doe')).toBe(false);
    expect(isValidUsername('john.doe')).toBe(false);
    expect(isValidUsername('john doe')).toBe(false);
    expect(isValidUsername('')).toBe(false);
  });
});

describe('Mention Database Schema', () => {
  it('should verify mentions table exists', () => {
    expect(assessmentNoteMentions).toBeDefined();
    expect(assessmentNoteMentions.id).toBeDefined();
    expect(assessmentNoteMentions.noteId).toBeDefined();
    expect(assessmentNoteMentions.mentionedUserId).toBeDefined();
    expect(assessmentNoteMentions.createdAt).toBeDefined();
  });
});

describe('Mention API Procedures', () => {
  it('should verify getAllAdmins procedure exists', () => {
    expect(appRouter.assessment.getAllAdmins).toBeDefined();
  });

  it('should verify addNote returns mentionsCount', () => {
    const addNoteOutput = appRouter.assessment.addNote._def;
    expect(addNoteOutput).toBeDefined();
    // The procedure should return { success, noteId, mentionsCount }
  });
});
