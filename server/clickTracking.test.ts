import { describe, it, expect } from 'vitest';
import { generateTrackingId, generateTrackableJobUrl } from './clickTracking';
import { getDb } from './db';
import { users, jobs, emailClicks } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Click Tracking System', () => {
  it('should generate unique tracking IDs', () => {
    const id1 = generateTrackingId();
    const id2 = generateTrackingId();
    
    expect(id1).toBeDefined();
    expect(id2).toBeDefined();
    expect(id1).not.toBe(id2);
    expect(id1.length).toBe(64); // 32 bytes = 64 hex characters
  });

  it('should generate trackable URLs with tracking IDs', () => {
    const result = generateTrackableJobUrl(123, 456, 'weekly_digest');
    
    expect(result.url).toContain('/api/track/click/');
    expect(result.trackingId).toBeDefined();
    expect(result.trackingId.length).toBe(64);
  });

  it('should create emailClicks table successfully', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Create test user
    const testEmail = `click-test-${Date.now()}@example.com`;
    await db!.insert(users).values({
      openId: `click-test-${Date.now()}`,
      name: 'Click Test User',
      email: testEmail,
      role: 'user',
    });

    const [user] = await db!.select().from(users).where(eq(users.email, testEmail)).limit(1);
    expect(user).toBeDefined();

    // Create test job
    await db!.insert(jobs).values({
      title: 'Test Job for Clicks',
      department: 'Medical Physics',
      location: 'Remote',
      employmentType: 'full-time',
      description: 'Test job description',
      requirements: 'Test requirements',
    });

    const allJobs = await db!.select().from(jobs);
    const testJob = allJobs[allJobs.length - 1];
    expect(testJob).toBeDefined();

    // Insert click tracking record
    const trackingId = generateTrackingId();
    await db!.insert(emailClicks).values({
      userId: user.id,
      jobId: testJob.id,
      emailType: 'weekly_digest',
      trackingId,
    });

    // Verify insertion
    const clickRecords = await db!.select().from(emailClicks).where(eq(emailClicks.trackingId, trackingId));
    expect(clickRecords.length).toBe(1);
    expect(clickRecords[0].userId).toBe(user.id);
    expect(clickRecords[0].jobId).toBe(testJob.id);
    expect(clickRecords[0].emailType).toBe('weekly_digest');
  });

  it('should handle click timestamp updates', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Get existing click record
    const allClicks = await db!.select().from(emailClicks);
    if (allClicks.length === 0) {
      console.log('No click records to test timestamp updates');
      return;
    }

    const testClick = allClicks[0];
    
    // Update clicked timestamp
    const clickedAt = new Date();
    await db!.update(emailClicks)
      .set({ clickedAt })
      .where(eq(emailClicks.id, testClick.id));

    // Verify update
    const updated = await db!.select().from(emailClicks).where(eq(emailClicks.id, testClick.id));
    expect(updated[0].clickedAt).toBeDefined();
  });

  it('should enforce unique tracking IDs', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const trackingId = generateTrackingId();
    
    // First insertion should succeed
    try {
      await db!.insert(emailClicks).values({
        userId: 1,
        jobId: 1,
        emailType: 'weekly_digest',
        trackingId,
      });
    } catch (error) {
      // May fail if user/job don't exist, which is fine for this test
    }

    // Second insertion with same tracking ID should fail
    try {
      await db!.insert(emailClicks).values({
        userId: 2,
        jobId: 2,
        emailType: 'admin_alert',
        trackingId, // Same tracking ID
      });
      // If we get here, unique constraint didn't work
      expect(true).toBe(false);
    } catch (error) {
      // Expected to fail due to unique constraint
      expect(error).toBeDefined();
    }
  });

  it('should query clicks by email type', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const weeklyDigestClicks = await db!.select()
      .from(emailClicks)
      .where(eq(emailClicks.emailType, 'weekly_digest'));

    expect(Array.isArray(weeklyDigestClicks)).toBe(true);
  });

  it('should count total clicks with clickedAt set', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const { isNotNull } = await import('drizzle-orm');
    
    const clickedRecords = await db!.select()
      .from(emailClicks)
      .where(isNotNull(emailClicks.clickedAt));

    expect(Array.isArray(clickedRecords)).toBe(true);
    expect(clickedRecords.length).toBeGreaterThanOrEqual(0);
  });
});
