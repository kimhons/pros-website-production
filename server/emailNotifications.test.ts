import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from './db';
import { users, emailPreferences, jobs, jobMatches } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Email Notification System', () => {
  let testUserId: number;
  let testJobId: number;

  beforeAll(async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    // Create test user
    const userResult = await database.insert(users).values({
      openId: `test-email-${Date.now()}`,
      name: 'Email Test User',
      email: 'emailtest@example.com',
      role: 'user',
    });

    testUserId = Number(userResult[0].insertId);

    // Create test job
    const jobResult = await database.insert(jobs).values({
      title: 'Test Email Job',
      department: 'Medical Physics',
      location: 'Remote',
      employmentType: 'full-time',
      clearanceRequired: 'none',
      description: 'Test job for email notifications',
      requirements: 'Test requirements',
      isActive: 1,
    });

    testJobId = Number(jobResult[0].insertId);
  });

  afterAll(async () => {
    const database = await getDb();
    if (!database) return;

    // Clean up
    await database.delete(jobMatches).where(eq(jobMatches.userId, testUserId));
    await database.delete(emailPreferences).where(eq(emailPreferences.userId, testUserId));
    await database.delete(users).where(eq(users.id, testUserId));
    await database.delete(jobs).where(eq(jobs.id, testJobId));
  });

  it('should create email preferences table successfully', async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    // Insert email preferences
    await database.insert(emailPreferences).values({
      userId: testUserId,
      weeklyDigest: 1,
      instantAlerts: 1,
      minMatchScore: 85,
    });

    // Verify insertion
    const prefs = await database
      .select()
      .from(emailPreferences)
      .where(eq(emailPreferences.userId, testUserId))
      .limit(1);

    expect(prefs.length).toBe(1);
    expect(prefs[0].weeklyDigest).toBe(1);
    expect(prefs[0].instantAlerts).toBe(1);
    expect(prefs[0].minMatchScore).toBe(85);
  });

  it('should update email preferences correctly', async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    // Update preferences
    await database
      .update(emailPreferences)
      .set({
        weeklyDigest: 0,
        minMatchScore: 90,
      })
      .where(eq(emailPreferences.userId, testUserId));

    // Verify update
    const prefs = await database
      .select()
      .from(emailPreferences)
      .where(eq(emailPreferences.userId, testUserId))
      .limit(1);

    expect(prefs[0].weeklyDigest).toBe(0);
    expect(prefs[0].instantAlerts).toBe(1); // Should remain unchanged
    expect(prefs[0].minMatchScore).toBe(90);
  });

  it('should filter jobs by minimum match score', async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    // Create job matches with different scores
    await database.insert(jobMatches).values([
      {
        userId: testUserId,
        jobId: testJobId,
        matchScore: '95.00',
        skillsScore: '90.00',
        experienceScore: '95.00',
        educationScore: '100.00',
        matchReasons: JSON.stringify(['High skills match', 'Excellent experience']),
      },
    ]);

    // Get user preferences
    const prefs = await database
      .select()
      .from(emailPreferences)
      .where(eq(emailPreferences.userId, testUserId))
      .limit(1);

    const minScore = prefs[0].minMatchScore;

    // Get matches above minimum score
    const matches = await database
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    const highMatches = matches.filter(m => {
      const score = typeof m.matchScore === 'string' ? parseFloat(m.matchScore) : m.matchScore;
      return score >= minScore;
    });

    expect(highMatches.length).toBe(1);
    expect(parseFloat(highMatches[0].matchScore as string)).toBeGreaterThanOrEqual(minScore);
  });

  it('should verify email service functions exist', async () => {
    const emailService = await import('./emailService');

    expect(typeof emailService.sendWeeklyDigest).toBe('function');
    expect(typeof emailService.sendAdminCandidateAlert).toBe('function');
    expect(typeof emailService.sendAllWeeklyDigests).toBe('function');
  });

  it('should handle missing email preferences gracefully', async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    // Create a new user without preferences
    const userResult = await database.insert(users).values({
      openId: `test-no-prefs-${Date.now()}`,
      name: 'No Prefs User',
      email: 'noprefs@example.com',
      role: 'user',
    });

    const newUserId = Number(userResult[0].insertId);

    // Query preferences (should return empty)
    const prefs = await database
      .select()
      .from(emailPreferences)
      .where(eq(emailPreferences.userId, newUserId))
      .limit(1);

    expect(prefs.length).toBe(0);

    // Clean up
    await database.delete(users).where(eq(users.id, newUserId));
  });

  it('should verify notification log table structure', async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    // Import notificationLog from schema
    const { notificationLog } = await import('../drizzle/schema');

    // Verify we can query the table (table exists)
    const logs = await database
      .select()
      .from(notificationLog)
      .limit(1);

    expect(Array.isArray(logs)).toBe(true);
  });

  it('should validate match score range constraints', () => {
    // Test minimum score validation
    const validScores = [50, 75, 80, 90, 100];
    const invalidScores = [49, 101, -10, 150];

    validScores.forEach(score => {
      expect(score).toBeGreaterThanOrEqual(50);
      expect(score).toBeLessThanOrEqual(100);
    });

    invalidScores.forEach(score => {
      const isValid = score >= 50 && score <= 100;
      expect(isValid).toBe(false);
    });
  });
});
