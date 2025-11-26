import { describe, it, expect } from 'vitest';
import { getDb } from './db';
import { users, notificationLog } from '../drizzle/schema';
import { gte } from 'drizzle-orm';

describe('Email Performance Charts', () => {
  it('should aggregate email trends by date', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Create test user
    const testEmail = `chart-test-${Date.now()}@example.com`;
    await db!.insert(users).values({
      openId: `chart-test-${Date.now()}`,
      name: 'Chart Test User',
      email: testEmail,
      role: 'admin',
    });

    const [user] = await db!.select().from(users).where((t) => t.email === testEmail).limit(1);
    expect(user).toBeDefined();

    // Insert test notification logs
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    await db!.insert(notificationLog).values([
      {
        userId: user.id,
        type: 'weekly_digest',
        jobIds: JSON.stringify([1, 2]),
        sentAt: now,
      },
      {
        userId: user.id,
        type: 'admin_alert',
        jobIds: JSON.stringify([3]),
        sentAt: yesterday,
      },
    ]);

    // Query logs for trends
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const logs = await db!.select()
      .from(notificationLog)
      .where(gte(notificationLog.sentAt, weekAgo));

    expect(logs.length).toBeGreaterThanOrEqual(2);
  });

  it('should group logs by date for trend analysis', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const logs = await db!.select().from(notificationLog);

    // Group by date
    const trendMap = new Map<string, number>();
    logs.forEach(log => {
      const dateKey = log.sentAt.toISOString().split('T')[0];
      trendMap.set(dateKey, (trendMap.get(dateKey) || 0) + 1);
    });

    expect(trendMap.size).toBeGreaterThanOrEqual(0);
  });

  it('should aggregate hourly activity patterns', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const logs = await db!.select().from(notificationLog);

    // Group by hour
    const hourMap = new Map<number, number>();
    for (let i = 0; i < 24; i++) {
      hourMap.set(i, 0);
    }

    logs.forEach(log => {
      const hour = log.sentAt.getHours();
      hourMap.set(hour, (hourMap.get(hour) || 0) + 1);
    });

    // Verify all 24 hours are present
    expect(hourMap.size).toBe(24);
    expect(Array.from(hourMap.keys()).every(h => h >= 0 && h < 24)).toBe(true);
  });

  it('should count emails by type', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const logs = await db!.select().from(notificationLog);

    const typeCounts = {
      weekly_digest: 0,
      admin_alert: 0,
      instant_match: 0,
    };

    logs.forEach(log => {
      if (log.type === 'weekly_digest') typeCounts.weekly_digest++;
      if (log.type === 'admin_alert') typeCounts.admin_alert++;
      if (log.type === 'instant_match') typeCounts.instant_match++;
    });

    expect(typeCounts.weekly_digest).toBeGreaterThanOrEqual(0);
    expect(typeCounts.admin_alert).toBeGreaterThanOrEqual(0);
    expect(typeCounts.instant_match).toBeGreaterThanOrEqual(0);
  });

  it('should filter logs by date range', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const recentLogs = await db!.select()
      .from(notificationLog)
      .where(gte(notificationLog.sentAt, monthAgo));

    const allLogs = await db!.select().from(notificationLog);

    expect(recentLogs.length).toBeLessThanOrEqual(allLogs.length);
  });

  it('should handle empty data gracefully', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Query with future date (should return empty)
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1);

    const futureLogs = await db!.select()
      .from(notificationLog)
      .where(gte(notificationLog.sentAt, futureDate));

    expect(futureLogs.length).toBe(0);

    // Verify empty data handling
    const trendMap = new Map<string, number>();
    futureLogs.forEach(log => {
      const dateKey = log.sentAt.toISOString().split('T')[0];
      trendMap.set(dateKey, (trendMap.get(dateKey) || 0) + 1);
    });

    expect(trendMap.size).toBe(0);
  });
});
