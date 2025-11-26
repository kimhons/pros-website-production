import { describe, it, expect, beforeAll } from 'vitest';
import { appRouter } from './routers';
import type { Context } from './_core/context';
import { getDb } from './db';
import { assessments, users } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Leaderboard Feature', () => {
  let testUserId: number;
  let testAssessmentId: number;
  let mockContext: Context;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Create test user
    const userResult = await db.insert(users).values({
      openId: 'test-leaderboard-user-' + Date.now(),
      name: 'Test Leaderboard User',
      email: 'leaderboard@test.com',
      role: 'user'
    });
    testUserId = Number(userResult[0].insertId);

    // Create completed assessment
    const assessmentResult = await db.insert(assessments).values({
      userId: testUserId,
      applicationId: 999,
      jobId: 1,
      status: 'completed',
      overallScore: '4.5',
      compatibilityScore: '85',
      completedAt: new Date(),
      timeSpentMinutes: 45,
      clinicalPrecision: '4.8',
      safetyCulture: '4.6',
      teamwork: '4.4',
      stressManagement: '4.3',
      ethicalDecisionMaking: '4.7',
      continuousLearning: '4.5',
      leadership: '4.2',
      technicalProblemSolving: '4.6',
      culturalSensitivity: '4.4',
      organizationalCommitment: '4.5',
      showOnLeaderboard: 0, // Initially not on leaderboard
      leaderboardDisplayName: null
    });
    testAssessmentId = Number(assessmentResult[0].insertId);

    // Mock context
    mockContext = {
      user: {
        id: testUserId,
        openId: 'test-leaderboard-user-' + Date.now(),
        name: 'Test Leaderboard User',
        email: 'leaderboard@test.com',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date()
      },
      req: {} as any,
      res: {} as any
    };
  });

  it('should allow candidate to opt-in to leaderboard', async () => {
    const caller = appRouter.createCaller(mockContext);

    const result = await caller.assessment.updateLeaderboardConsent({
      assessmentId: testAssessmentId,
      showOnLeaderboard: true,
      displayName: 'Top Performer'
    });

    expect(result.success).toBe(true);

    // Verify database update
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    const assessment = await db
      .select()
      .from(assessments)
      .where(eq(assessments.id, testAssessmentId))
      .limit(1);

    expect(assessment[0].showOnLeaderboard).toBe(1);
    expect(assessment[0].leaderboardDisplayName).toBe('Top Performer');
  });

  it('should prevent unauthorized users from updating leaderboard consent', async () => {
    const unauthorizedContext: Context = {
      ...mockContext,
      user: {
        ...mockContext.user!,
        id: testUserId + 999 // Different user
      }
    };

    const caller = appRouter.createCaller(unauthorizedContext);

    await expect(
      caller.assessment.updateLeaderboardConsent({
        assessmentId: testAssessmentId,
        showOnLeaderboard: true
      })
    ).rejects.toThrow('You can only update your own assessments');
  });

  it('should return public leaderboard with opted-in assessments', async () => {
    // Create caller without authentication (public access)
    const publicContext: Context = {
      user: null,
      req: {} as any,
      res: {} as any
    };

    const caller = appRouter.createCaller(publicContext);

    const leaderboard = await caller.assessment.getLeaderboard({
      timePeriod: 'all',
      limit: 100
    });

    expect(Array.isArray(leaderboard)).toBe(true);
    
    // Find our test assessment
    const testEntry = leaderboard.find(entry => entry.id === testAssessmentId);
    
    expect(testEntry).toBeDefined();
    expect(testEntry?.displayName).toBe('Top Performer');
    expect(testEntry?.overallScore).toBe(4.5);
    expect(testEntry?.rank).toBeGreaterThan(0);
  });

  it('should exclude assessments not opted-in from leaderboard', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Create another assessment without leaderboard opt-in
    const privateAssessmentResult = await db.insert(assessments).values({
      userId: testUserId,
      applicationId: 998,
      jobId: 1,
      status: 'completed',
      overallScore: '4.9', // Higher score
      compatibilityScore: '95',
      completedAt: new Date(),
      timeSpentMinutes: 50,
      clinicalPrecision: '4.9',
      safetyCulture: '4.9',
      teamwork: '4.9',
      stressManagement: '4.9',
      ethicalDecisionMaking: '4.9',
      continuousLearning: '4.9',
      leadership: '4.9',
      technicalProblemSolving: '4.9',
      culturalSensitivity: '4.9',
      organizationalCommitment: '4.9',
      showOnLeaderboard: 0, // Not on leaderboard
      leaderboardDisplayName: null
    });
    const privateAssessmentId = Number(privateAssessmentResult[0].insertId);

    const publicContext: Context = {
      user: null,
      req: {} as any,
      res: {} as any
    };

    const caller = appRouter.createCaller(publicContext);

    const leaderboard = await caller.assessment.getLeaderboard({
      timePeriod: 'all',
      limit: 100
    });

    // Private assessment should not appear
    const privateEntry = leaderboard.find(entry => entry.id === privateAssessmentId);
    expect(privateEntry).toBeUndefined();
  });

  it('should filter leaderboard by time period', async () => {
    const publicContext: Context = {
      user: null,
      req: {} as any,
      res: {} as any
    };

    const caller = appRouter.createCaller(publicContext);

    // Get week leaderboard
    const weekLeaderboard = await caller.assessment.getLeaderboard({
      timePeriod: 'week',
      limit: 100
    });

    expect(Array.isArray(weekLeaderboard)).toBe(true);
    
    // All entries should be from the past week
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    weekLeaderboard.forEach(entry => {
      if (entry.completedAt) {
        expect(new Date(entry.completedAt).getTime()).toBeGreaterThanOrEqual(weekAgo.getTime());
      }
    });
  });

  it('should allow candidate to opt-out of leaderboard', async () => {
    const caller = appRouter.createCaller(mockContext);

    const result = await caller.assessment.updateLeaderboardConsent({
      assessmentId: testAssessmentId,
      showOnLeaderboard: false
    });

    expect(result.success).toBe(true);

    // Verify removal from leaderboard
    const publicContext: Context = {
      user: null,
      req: {} as any,
      res: {} as any
    };

    const publicCaller = appRouter.createCaller(publicContext);

    const leaderboard = await publicCaller.assessment.getLeaderboard({
      timePeriod: 'all',
      limit: 100
    });

    const testEntry = leaderboard.find(entry => entry.id === testAssessmentId);
    expect(testEntry).toBeUndefined();
  });

  it('should include dimension scores in leaderboard entries', async () => {
    // Re-enable leaderboard for this test
    const caller = appRouter.createCaller(mockContext);
    await caller.assessment.updateLeaderboardConsent({
      assessmentId: testAssessmentId,
      showOnLeaderboard: true
    });

    const publicContext: Context = {
      user: null,
      req: {} as any,
      res: {} as any
    };

    const publicCaller = appRouter.createCaller(publicContext);

    const leaderboard = await publicCaller.assessment.getLeaderboard({
      timePeriod: 'all',
      limit: 100
    });

    const testEntry = leaderboard.find(entry => entry.id === testAssessmentId);
    
    expect(testEntry).toBeDefined();
    expect(testEntry?.dimensionScores).toBeDefined();
    expect(testEntry?.dimensionScores['Clinical Precision']).toBe(4.8);
    expect(testEntry?.dimensionScores['Safety Culture']).toBe(4.6);
    expect(Object.keys(testEntry?.dimensionScores || {}).length).toBe(10);
  });
});
