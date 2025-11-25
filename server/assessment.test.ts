import { describe, it, expect } from 'vitest';
import { appRouter } from './routers';
import type { Context } from './_core/context';

describe('Assessment System', () => {
  // Mock context for authenticated user
  const mockContext: Context = {
    user: {
      id: 1,
      openId: 'test-open-id',
      name: 'Test User',
      email: 'test@example.com',
      loginMethod: 'oauth',
      role: 'user',
      organization: null,
      jobTitle: null,
      credentials: null,
      specialty: null,
      yearsExperience: null,
      resumeUrl: null,
      profilePhotoUrl: null,
      bio: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date()
    },
    req: {} as any,
    res: {} as any
  };

  const caller = appRouter.createCaller(mockContext);
  const testApplicationId = 999000 + Math.floor(Math.random() * 1000);
  const testJobId = 1;

  it('should complete full assessment workflow', async () => {
    // Step 1: Start assessment
    const assessment = await caller.assessment.startAssessment({
      applicationId: testApplicationId,
      jobId: testJobId
    });

    expect(assessment).toBeDefined();
    expect(assessment.id).toBeDefined();
    expect(assessment.applicationId).toBe(testApplicationId);
    expect(assessment.jobId).toBe(testJobId);
    expect(assessment.status).toBe('in_progress');

    const assessmentId = assessment.id;

    // Step 2: Save responses to all 50 questions
    for (let i = 1; i <= 50; i++) {
      const result = await caller.assessment.saveResponse({
        assessmentId,
        questionNumber: i,
        selectedOption: 'C' // Middle option
      });
      expect(result.success).toBe(true);
    }

    // Step 3: Retrieve assessment
    const retrieved = await caller.assessment.getAssessment({
      assessmentId
    });

    expect(retrieved.assessment.id).toBe(assessmentId);
    expect(retrieved.responses.length).toBe(50);

    // Step 4: Complete assessment
    const completed = await caller.assessment.completeAssessment({
      assessmentId
    });

    expect(completed.dimensionScores).toBeDefined();
    expect(completed.overallScore).toBeGreaterThanOrEqual(1);
    expect(completed.overallScore).toBeLessThanOrEqual(5);
    expect(completed.compatibilityScore).toBeGreaterThanOrEqual(0);
    expect(completed.compatibilityScore).toBeLessThanOrEqual(100);
    expect(Object.keys(completed.dimensionScores).length).toBe(10);

    // Step 5: Verify completion
    const final = await caller.assessment.getAssessment({
      assessmentId
    });
    expect(final.assessment.status).toBe('completed');
  });

  it('should return existing assessment for same application', async () => {
    const first = await caller.assessment.startAssessment({
      applicationId: testApplicationId,
      jobId: testJobId
    });

    const second = await caller.assessment.startAssessment({
      applicationId: testApplicationId,
      jobId: testJobId
    });

    expect(first.id).toBe(second.id);
  });

  it('should retrieve assessment by application ID', async () => {
    const result = await caller.assessment.getByApplicationId({
      applicationId: testApplicationId
    });

    expect(result).toBeDefined();
    expect(result?.assessment.applicationId).toBe(testApplicationId);
  });

  it('should reject completion with incomplete responses', async () => {
    const newAppId = testApplicationId + 1000;
    const assessment = await caller.assessment.startAssessment({
      applicationId: newAppId,
      jobId: testJobId
    });

    // Only answer 10 questions
    for (let i = 1; i <= 10; i++) {
      await caller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'C'
      });
    }

    await expect(
      caller.assessment.completeAssessment({
        assessmentId: assessment.id
      })
    ).rejects.toThrow();
  });

  it('should identify red flags for low scores', async () => {
    const lowAppId = testApplicationId + 2000;
    const assessment = await caller.assessment.startAssessment({
      applicationId: lowAppId,
      jobId: testJobId
    });

    // Answer all questions with option A (typically lowest score)
    for (let i = 1; i <= 50; i++) {
      await caller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'A'
      });
    }

    const result = await caller.assessment.completeAssessment({
      assessmentId: assessment.id
    });

    // Should have red flags for dimensions with low scores
    expect(result.redFlags.length).toBeGreaterThan(0);
  });

  describe('Admin operations', () => {
    const adminContext: Context = {
      ...mockContext,
      user: {
        ...mockContext.user!,
        role: 'admin'
      }
    };

    const adminCaller = appRouter.createCaller(adminContext);

    it('should allow admin to get all completed assessments', async () => {
      const result = await adminCaller.assessment.getAllCompleted();

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should reject non-admin access', async () => {
      await expect(
        caller.assessment.getAllCompleted()
      ).rejects.toThrow();
    });

    it('should provide dimension analytics', async () => {
      const result = await adminCaller.assessment.getDimensionAnalytics({
        dimension: 'Clinical Precision'
      });

      expect(result).toBeDefined();
      expect(result.dimension).toBe('Clinical Precision');
      expect(result.average).toBeDefined();
      expect(result.distribution).toBeDefined();
      expect(result.distribution.length).toBe(4);
    });
  });
});
