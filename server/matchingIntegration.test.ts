import { describe, it, expect, beforeAll } from 'vitest';
import { getDb } from './db';
import { users, jobs, jobMatches } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Job Matching Integration Tests', () => {
  let testUserId: number;
  let testJobId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Create test user
    const userResult = await db.insert(users).values({
      openId: `test-integration-${Date.now()}`,
      name: 'Integration Test User',
      email: 'integration@test.com',
      role: 'user',
      resumeUrl: 'https://example.com/resume.pdf',
    });

    testUserId = Number(userResult[0].insertId);

    // Create test job
    const jobResult = await db.insert(jobs).values({
      title: 'Test Position',
      department: 'Test Department',
      location: 'Test Location',
      employmentType: 'full-time',
      clearanceRequired: 'none',
      description: 'Test job description',
      requirements: 'Test requirements',
      isActive: 1,
    });

    testJobId = Number(jobResult[0].insertId);
  });

  it('should have jobMatches table created', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Try to query the table (will throw if table doesn't exist)
    const matches = await db.select().from(jobMatches).limit(1);
    expect(Array.isArray(matches)).toBe(true);
  });

  it('should allow inserting match data', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Insert a test match
    await db.insert(jobMatches).values({
      userId: testUserId,
      jobId: testJobId,
      matchScore: '85.5',
      skillsScore: '90.0',
      experienceScore: '80.0',
      educationScore: '87.0',
      matchReasons: JSON.stringify(['Test reason 1', 'Test reason 2']),
    });

    // Verify insertion
    const matches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    expect(matches.length).toBe(1);
    expect(matches[0].userId).toBe(testUserId);
    expect(matches[0].jobId).toBe(testJobId);
    expect(parseFloat(matches[0].matchScore)).toBe(85.5);
  });

  it('should allow updating existing matches', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Delete existing match
    await db.delete(jobMatches).where(
      eq(jobMatches.userId, testUserId)
    );

    // Insert new match with different score
    await db.insert(jobMatches).values({
      userId: testUserId,
      jobId: testJobId,
      matchScore: '92.0',
      skillsScore: '95.0',
      experienceScore: '88.0',
      educationScore: '93.0',
      matchReasons: JSON.stringify(['Updated reason']),
    });

    const matches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    expect(matches.length).toBe(1);
    expect(parseFloat(matches[0].matchScore)).toBe(92.0);
  });

  it('should store and retrieve match reasons as JSON', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const testReasons = [
      'Strong skills match in Eclipse',
      'Excellent experience level',
      'PhD meets requirements',
    ];

    await db.delete(jobMatches).where(eq(jobMatches.userId, testUserId));

    await db.insert(jobMatches).values({
      userId: testUserId,
      jobId: testJobId,
      matchScore: '88.0',
      matchReasons: JSON.stringify(testReasons),
    });

    const matches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    expect(matches.length).toBe(1);
    
    const storedReasons = JSON.parse(matches[0].matchReasons || '[]');
    expect(storedReasons).toEqual(testReasons);
  });

  it('should handle decimal scores correctly', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    await db.delete(jobMatches).where(eq(jobMatches.userId, testUserId));

    await db.insert(jobMatches).values({
      userId: testUserId,
      jobId: testJobId,
      matchScore: '73.45',
      skillsScore: '68.92',
      experienceScore: '75.33',
      educationScore: '80.11',
    });

    const matches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    expect(parseFloat(matches[0].matchScore)).toBe(73.45);
    expect(parseFloat(matches[0].skillsScore || '0')).toBe(68.92);
    expect(parseFloat(matches[0].experienceScore || '0')).toBe(75.33);
    expect(parseFloat(matches[0].educationScore || '0')).toBe(80.11);
  });
});
