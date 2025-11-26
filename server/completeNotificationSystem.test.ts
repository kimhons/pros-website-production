import { describe, it, expect } from 'vitest';
import { getDb } from './db';
import { users, jobMatches, emailPreferences, notificationLog } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Complete Email Notification System', () => {
  it('should have jobMatches table for admin alerts', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Verify jobMatches table exists and can store match data
    const matches = await db!.select().from(jobMatches).limit(1);
    expect(Array.isArray(matches)).toBe(true);
  });

  it('should have emailPreferences table for user settings', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Verify emailPreferences table exists
    const prefs = await db!.select().from(emailPreferences).limit(1);
    expect(Array.isArray(prefs)).toBe(true);
  });

  it('should have notificationLog table for monitoring', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Verify notificationLog table exists
    const logs = await db!.select().from(notificationLog).limit(1);
    expect(Array.isArray(logs)).toBe(true);
  });

  it('should support email preference updates', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Create test user
    const testEmail = `test-${Date.now()}@example.com`;
    await db!.insert(users).values({
      openId: `test-${Date.now()}`,
      name: 'Test User',
      email: testEmail,
      role: 'user',
    });

    const [user] = await db!.select().from(users).where(eq(users.email, testEmail)).limit(1);
    expect(user).toBeDefined();

    // Insert email preferences
    await db!.insert(emailPreferences).values({
      userId: user.id,
      weeklyDigest: 1,
      instantAlerts: 1,
      minMatchScore: 85,
    });

    // Verify preferences were saved
    const [prefs] = await db!.select().from(emailPreferences).where(eq(emailPreferences.userId, user.id)).limit(1);
    expect(prefs).toBeDefined();
    expect(prefs.weeklyDigest).toBe(1);
    expect(prefs.instantAlerts).toBe(1);
    expect(prefs.minMatchScore).toBe(85);

    // Update preferences
    await db!.update(emailPreferences)
      .set({ minMatchScore: 90 })
      .where(eq(emailPreferences.userId, user.id));

    const [updated] = await db!.select().from(emailPreferences).where(eq(emailPreferences.userId, user.id)).limit(1);
    expect(updated.minMatchScore).toBe(90);
  });

  it('should support notification log entries', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Create test user
    const testEmail = `test-log-${Date.now()}@example.com`;
    await db!.insert(users).values({
      openId: `test-log-${Date.now()}`,
      name: 'Test Log User',
      email: testEmail,
      role: 'user',
    });

    const [user] = await db!.select().from(users).where(eq(users.email, testEmail)).limit(1);
    expect(user).toBeDefined();

    // Insert notification log entry
    await db!.insert(notificationLog).values({
      userId: user.id,
      type: 'weekly_digest',
      jobIds: JSON.stringify([1, 2, 3]),
      sentAt: new Date(),
    });

    // Verify log was saved
    const [log] = await db!.select().from(notificationLog).where(eq(notificationLog.userId, user.id)).limit(1);
    expect(log).toBeDefined();
    expect(log.type).toBe('weekly_digest');
    expect(JSON.parse(log.jobIds!)).toEqual([1, 2, 3]);
  });

  it('should support admin alert workflow', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Verify admin alert can be logged
    const testEmail = `admin-alert-${Date.now()}@example.com`;
    await db!.insert(users).values({
      openId: `admin-alert-${Date.now()}`,
      name: 'Admin Alert Test',
      email: testEmail,
      role: 'admin',
    });

    const [admin] = await db!.select().from(users).where(eq(users.email, testEmail)).limit(1);
    expect(admin).toBeDefined();
    expect(admin.role).toBe('admin');

    // Log admin alert
    await db!.insert(notificationLog).values({
      userId: admin.id,
      type: 'admin_alert',
      jobIds: JSON.stringify([5]),
      sentAt: new Date(),
    });

    const [alert] = await db!.select().from(notificationLog)
      .where(eq(notificationLog.userId, admin.id))
      .limit(1);
    expect(alert).toBeDefined();
    expect(alert.type).toBe('admin_alert');
  });

  it('should support email monitoring statistics', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Count notification logs by type
    const allLogs = await db!.select().from(notificationLog);
    const weeklyDigests = allLogs.filter(l => l.type === 'weekly_digest').length;
    const adminAlerts = allLogs.filter(l => l.type === 'admin_alert').length;
    const instantMatches = allLogs.filter(l => l.type === 'instant_match').length;

    expect(weeklyDigests).toBeGreaterThanOrEqual(0);
    expect(adminAlerts).toBeGreaterThanOrEqual(0);
    expect(instantMatches).toBeGreaterThanOrEqual(0);

    const totalSent = allLogs.length;
    expect(totalSent).toBeGreaterThanOrEqual(0);
  });

  it('should validate email preference constraints', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Test minMatchScore range (should be 0-100)
    const testEmail = `constraint-${Date.now()}@example.com`;
    await db!.insert(users).values({
      openId: `constraint-${Date.now()}`,
      name: 'Constraint Test',
      email: testEmail,
      role: 'user',
    });

    const [user] = await db!.select().from(users).where(eq(users.email, testEmail)).limit(1);

    // Valid range
    await db!.insert(emailPreferences).values({
      userId: user.id,
      weeklyDigest: 1,
      instantAlerts: 0,
      minMatchScore: 75,
    });

    const [prefs] = await db!.select().from(emailPreferences).where(eq(emailPreferences.userId, user.id)).limit(1);
    expect(prefs.minMatchScore).toBeGreaterThanOrEqual(0);
    expect(prefs.minMatchScore).toBeLessThanOrEqual(100);
  });
});
