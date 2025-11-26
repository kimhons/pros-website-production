import { describe, it, expect } from 'vitest';
import { getDb } from './db';
import { jobMatches, jobs, users } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Preference Match Badges', () => {
  it('should store preferenceMatches in database', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Insert test match with preference matches
    const testMatch = {
      userId: 1,
      jobId: 1,
      matchScore: '85.50',
      skillsScore: '80.00',
      experienceScore: '85.00',
      educationScore: '90.00',
      matchReasons: JSON.stringify(['Great skills match', 'Relevant experience']),
      preferenceMatches: JSON.stringify({
        department: true,
        location: true,
        employmentType: false
      })
    };

    await db.insert(jobMatches).values(testMatch);

    // Retrieve and verify
    const result = await db.select().from(jobMatches)
      .where(eq(jobMatches.userId, testMatch.userId))
      .limit(1);

    expect(result.length).toBeGreaterThan(0);
    expect(result[0].preferenceMatches).toBeTruthy();
    
    const parsed = JSON.parse(result[0].preferenceMatches!);
    expect(parsed.department).toBe(true);
    expect(parsed.location).toBe(true);
    expect(parsed.employmentType).toBe(false);
  });

  it('should handle missing preferenceMatches gracefully', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Insert match without preferenceMatches
    const testMatch = {
      userId: 2,
      jobId: 2,
      matchScore: '75.00',
      skillsScore: '70.00',
      experienceScore: '75.00',
      educationScore: '80.00',
      matchReasons: JSON.stringify(['Good match'])
    };

    await db.insert(jobMatches).values(testMatch);

    // Retrieve and verify default handling
    const result = await db.select().from(jobMatches)
      .where(eq(jobMatches.userId, testMatch.userId))
      .limit(1);

    expect(result.length).toBeGreaterThan(0);
    
    // Should handle null/undefined preferenceMatches
    const parsed = result[0].preferenceMatches 
      ? JSON.parse(result[0].preferenceMatches) 
      : { department: false, location: false, employmentType: false };
    
    expect(parsed.department).toBe(false);
    expect(parsed.location).toBe(false);
    expect(parsed.employmentType).toBe(false);
  });

  it('should store all preference match flags correctly', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Test all combinations
    const testCases = [
      { department: true, location: false, employmentType: false },
      { department: false, location: true, employmentType: false },
      { department: false, location: false, employmentType: true },
      { department: true, location: true, employmentType: true },
    ];

    for (let i = 0; i < testCases.length; i++) {
      const testMatch = {
        userId: 100 + i,
        jobId: 100 + i,
        matchScore: '80.00',
        skillsScore: '80.00',
        experienceScore: '80.00',
        educationScore: '80.00',
        matchReasons: JSON.stringify(['Test']),
        preferenceMatches: JSON.stringify(testCases[i])
      };

      await db.insert(jobMatches).values(testMatch);

      const result = await db.select().from(jobMatches)
        .where(eq(jobMatches.userId, testMatch.userId))
        .limit(1);

      const parsed = JSON.parse(result[0].preferenceMatches!);
      expect(parsed).toEqual(testCases[i]);
    }
  });
});
