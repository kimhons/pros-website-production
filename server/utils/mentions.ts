/**
 * Utility functions for parsing and handling @mentions in notes
 */

/**
 * Extract @mentions from text
 * Matches @username patterns (alphanumeric, underscore, hyphen)
 * Returns array of unique usernames without the @ symbol
 */
export function extractMentions(text: string): string[] {
  const mentionRegex = /@([a-zA-Z0-9_-]+)/g;
  const matches = text.matchAll(mentionRegex);
  const usernames = Array.from(matches, m => m[1]);
  
  // Return unique usernames
  return Array.from(new Set(usernames));
}

/**
 * Highlight @mentions in text for display
 * Wraps @username in span tags for styling
 */
export function highlightMentions(text: string): string {
  return text.replace(
    /@([a-zA-Z0-9_-]+)/g,
    '<span class="mention">@$1</span>'
  );
}

/**
 * Validate username format
 */
export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9_-]+$/.test(username);
}
