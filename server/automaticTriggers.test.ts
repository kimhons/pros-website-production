import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from './db';
import { users, jobs, jobMatches } from '../drizzle/schema';
import { eq } from 'drizzle-orm';
import * as db from './db';

describe('Automatic Match Triggers', () => {
  let testUserId: number;
  let testJobId: number;

  beforeAll(async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    // Create test user
    const userResult = await database.insert(users).values({
      openId: `test-trigger-${Date.now()}`,
      name: 'Trigger Test User',
      email: 'trigger@test.com',
      role: 'user',
    });

    testUserId = Number(userResult[0].insertId);
  });

  afterAll(async () => {
    const database = await getDb();
    if (!database) return;

    // Clean up
    if (testJobId) {
      await database.delete(jobMatches).where(eq(jobMatches.jobId, testJobId));
      await database.delete(jobs).where(eq(jobs.id, testJobId));
    }
    await database.delete(jobMatches).where(eq(jobMatches.userId, testUserId));
    await database.delete(users).where(eq(users.id, testUserId));
  });

  it('should have createJob function that returns job ID', async () => {
    // Test that createJob returns a number (job ID)
    const jobId = await db.createJob({
      title: 'Test Trigger Job',
      department: 'Test Department',
      location: 'Test Location',
      employmentType: 'full-time',
      clearanceRequired: 'none',
      description: 'Test job for trigger validation',
      requirements: 'Test requirements',
      isActive: 1,
    });

    expect(typeof jobId).toBe('number');
    expect(jobId).toBeGreaterThan(0);

    testJobId = jobId;
  });

  it('should verify job was created successfully', async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    const job = await database
      .select()
      .from(jobs)
      .where(eq(jobs.id, testJobId))
      .limit(1);

    expect(job.length).toBe(1);
    expect(job[0].title).toBe('Test Trigger Job');
    expect(job[0].isActive).toBe(1);
  });

  it('should verify user can be updated with resume URL', async () => {
    await db.updateUser(testUserId, {
      resumeUrl: 'https://example.com/test-resume.pdf',
      resumeFileName: 'test-resume.pdf',
      resumeUploadedAt: new Date(),
    });

    const database = await getDb();
    if (!database) throw new Error('Database not available');

    const user = await database
      .select()
      .from(users)
      .where(eq(users.id, testUserId))
      .limit(1);

    expect(user.length).toBe(1);
    expect(user[0].resumeUrl).toBe('https://example.com/test-resume.pdf');
    expect(user[0].resumeFileName).toBe('test-resume.pdf');
  });

  it('should verify updateJob function works correctly', async () => {
    // Update job to inactive
    await db.updateJob(testJobId, { isActive: 0 });

    const database = await getDb();
    if (!database) throw new Error('Database not available');

    let job = await database
      .select()
      .from(jobs)
      .where(eq(jobs.id, testJobId))
      .limit(1);

    expect(job[0].isActive).toBe(0);

    // Update job back to active
    await db.updateJob(testJobId, { isActive: 1 });

    job = await database
      .select()
      .from(jobs)
      .where(eq(jobs.id, testJobId))
      .limit(1);

    expect(job[0].isActive).toBe(1);
  });

  it('should confirm automatic triggers are non-blocking', async () => {
    // This test confirms that the trigger pattern (Promise.then().catch())
    // doesn't block the main operation by verifying the functions complete quickly
    const startTime = Date.now();

    // Create a job (which triggers automatic matching in background)
    const jobId = await db.createJob({
      title: 'Non-Blocking Test Job',
      department: 'Test',
      location: 'Test',
      employmentType: 'full-time',
      clearanceRequired: 'none',
      description: 'Test',
      requirements: 'Test',
      isActive: 1,
    });

    const duration = Date.now() - startTime;

    // Job creation should complete quickly (< 1 second)
    // even though matching runs in background
    expect(duration).toBeLessThan(1000);
    expect(jobId).toBeGreaterThan(0);

    // Clean up
    const database = await getDb();
    if (database) {
      await database.delete(jobs).where(eq(jobs.id, jobId));
    }
  });

  it('should verify database schema supports automatic triggers', async () => {
    const database = await getDb();
    if (!database) throw new Error('Database not available');

    // Verify jobMatches table exists and can be queried
    const matches = await database
      .select()
      .from(jobMatches)
      .limit(1);

    expect(Array.isArray(matches)).toBe(true);

    // Verify users table has resume fields
    const user = await database
      .select()
      .from(users)
      .where(eq(users.id, testUserId))
      .limit(1);

    expect(user.length).toBe(1);
    expect('resumeUrl' in user[0]).toBe(true);
    expect('resumeFileName' in user[0]).toBe(true);
  });
});
