import { describe, it, expect } from 'vitest';
import { getDb } from './db';

describe('Feedback Mechanism', () => {
  it('should create matchFeedback table successfully', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const { matchFeedback } = await import('../drizzle/schema');
    
    // Insert test feedback
    const testFeedback = {
      userId: 1,
      jobId: 1,
      matchId: 1,
      rating: 'thumbs_up' as const,
      createdAt: new Date(),
    };

    const result = await db!.insert(matchFeedback).values(testFeedback);
    expect(result).toBeDefined();
  });

  it('should store feedback reasons as JSON', async () => {
    const db = await getDb();
    const { matchFeedback } = await import('../drizzle/schema');
    
    const testFeedback = {
      userId: 2,
      jobId: 2,
      matchId: 2,
      rating: 'thumbs_down' as const,
      feedbackReasons: JSON.stringify(['Salary too low', 'Wrong location']),
      feedbackText: 'Not interested in this position',
      createdAt: new Date(),
    };

    await db!.insert(matchFeedback).values(testFeedback);
    
    const { eq } = await import('drizzle-orm');
    const result = await db!.select().from(matchFeedback).where(eq(matchFeedback.userId, 2));
    
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].feedbackReasons).toBeTruthy();
    const reasons = JSON.parse(result[0].feedbackReasons!);
    expect(reasons).toContain('Salary too low');
    expect(reasons).toContain('Wrong location');
  });

  it('should handle both thumbs up and thumbs down ratings', async () => {
    const db = await getDb();
    const { matchFeedback } = await import('../drizzle/schema');
    
    await db!.insert(matchFeedback).values({
      userId: 3,
      jobId: 3,
      matchId: 3,
      rating: 'thumbs_up',
      createdAt: new Date(),
    });

    await db!.insert(matchFeedback).values({
      userId: 4,
      jobId: 4,
      matchId: 4,
      rating: 'thumbs_down',
      createdAt: new Date(),
    });

    const { eq } = await import('drizzle-orm');
    const upFeedback = await db!.select().from(matchFeedback).where(eq(matchFeedback.userId, 3));
    const downFeedback = await db!.select().from(matchFeedback).where(eq(matchFeedback.userId, 4));

    expect(upFeedback[0].rating).toBe('thumbs_up');
    expect(downFeedback[0].rating).toBe('thumbs_down');
  });

  it('should allow optional feedback text', async () => {
    const db = await getDb();
    const { matchFeedback } = await import('../drizzle/schema');
    
    // Without feedback text
    await db!.insert(matchFeedback).values({
      userId: 5,
      jobId: 5,
      matchId: 5,
      rating: 'thumbs_down',
      createdAt: new Date(),
    });

    // With feedback text
    await db!.insert(matchFeedback).values({
      userId: 6,
      jobId: 6,
      matchId: 6,
      rating: 'thumbs_down',
      feedbackText: 'This is detailed feedback',
      createdAt: new Date(),
    });

    const { eq } = await import('drizzle-orm');
    const withoutText = await db!.select().from(matchFeedback).where(eq(matchFeedback.userId, 5));
    const withText = await db!.select().from(matchFeedback).where(eq(matchFeedback.userId, 6));

    expect(withoutText[0].feedbackText).toBeNull();
    expect(withText[0].feedbackText).toBe('This is detailed feedback');
  });

  it('should track feedback timestamps', async () => {
    const db = await getDb();
    const { matchFeedback } = await import('../drizzle/schema');
    
    await db!.insert(matchFeedback).values({
      userId: 7,
      jobId: 7,
      matchId: 7,
      rating: 'thumbs_up',
      createdAt: new Date(),
    });

    const { eq } = await import('drizzle-orm');
    const result = await db!.select().from(matchFeedback).where(eq(matchFeedback.userId, 7));

    // Verify timestamp exists and is a valid date
    expect(result[0].createdAt).toBeDefined();
    const createdAt = new Date(result[0].createdAt);
    expect(createdAt.getTime()).toBeGreaterThan(0);
  });
});
