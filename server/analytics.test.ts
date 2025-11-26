import { describe, it, expect } from 'vitest';
import { appRouter } from './routers';
import type { Context } from './_core/context';

describe('Assessment Analytics Dashboard', () => {
  // Mock admin context
  const adminContext: Context = {
    user: {
      id: 1,
      openId: 'admin-open-id',
      name: 'Admin User',
      email: 'admin@example.com',
      loginMethod: 'oauth',
      role: 'admin',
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

  // Mock regular user context
  const userContext: Context = {
    ...adminContext,
    user: {
      ...adminContext.user!,
      id: 2,
      openId: 'user-open-id',
      role: 'user'
    }
  };

  const adminCaller = appRouter.createCaller(adminContext);
  const userCaller = appRouter.createCaller(userContext);

  describe('getAllCompleted endpoint', () => {
    it('should return completed assessments with red flags for admin', async () => {
      const result = await adminCaller.assessment.getAllCompleted();

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);

      // Check that red flags are included
      if (result.length > 0) {
        const assessment = result[0];
        expect(assessment).toHaveProperty('redFlags');
        expect(Array.isArray(assessment.redFlags)).toBe(true);
      }
    });

    it('should reject non-admin access', async () => {
      await expect(
        userCaller.assessment.getAllCompleted()
      ).rejects.toThrow('Unauthorized');
    });

    it('should calculate red flags correctly', async () => {
      const result = await adminCaller.assessment.getAllCompleted();

      // Find assessments with low scores
      const lowScoreAssessments = result.filter(a => 
        Number(a.overallScore) < 3
      );

      // These should have red flags
      lowScoreAssessments.forEach(assessment => {
        // Low overall score should correlate with at least some red flags
        if (Number(assessment.overallScore) < 2.5) {
          expect(assessment.redFlags.length).toBeGreaterThan(0);
        }
      });
    });
  });

  describe('getDimensionAnalytics endpoint', () => {
    it('should provide analytics for valid dimension', async () => {
      const result = await adminCaller.assessment.getDimensionAnalytics({
        dimension: 'Clinical Precision'
      });

      expect(result).toBeDefined();
      expect(result.dimension).toBe('Clinical Precision');
      expect(result.average).toBeDefined();
      expect(result.min).toBeDefined();
      expect(result.max).toBeDefined();
      expect(result.distribution).toBeDefined();
      expect(Array.isArray(result.distribution)).toBe(true);
    });

    it('should reject invalid dimension', async () => {
      await expect(
        adminCaller.assessment.getDimensionAnalytics({
          dimension: 'Invalid Dimension'
        })
      ).rejects.toThrow('Invalid dimension');
    });

    it('should reject non-admin access', async () => {
      await expect(
        userCaller.assessment.getDimensionAnalytics({
          dimension: 'Clinical Precision'
        })
      ).rejects.toThrow();
    });
  });

  describe('Assessment filtering and sorting', () => {
    it('should return assessments in correct order', async () => {
      const result = await adminCaller.assessment.getAllCompleted();

      if (result.length > 1) {
        // Should be sorted by completedAt descending (newest first)
        for (let i = 0; i < result.length - 1; i++) {
          const current = new Date(result[i].completedAt!).getTime();
          const next = new Date(result[i + 1].completedAt!).getTime();
          expect(current).toBeGreaterThanOrEqual(next);
        }
      }
    });

    it('should include all required fields for dashboard', async () => {
      const result = await adminCaller.assessment.getAllCompleted();

      if (result.length > 0) {
        const assessment = result[0];
        
        // Check required fields
        expect(assessment.id).toBeDefined();
        expect(assessment.applicationId).toBeDefined();
        expect(assessment.jobId).toBeDefined();
        expect(assessment.overallScore).toBeDefined();
        expect(assessment.compatibilityScore).toBeDefined();
        expect(assessment.status).toBe('completed');
        expect(assessment.completedAt).toBeDefined();
        expect(assessment.redFlags).toBeDefined();
      }
    });
  });

  describe('Red flag analysis', () => {
    it('should identify red flags for dimensions below threshold', async () => {
      // Create test assessment with low scores
      const testAppId = 800000 + Math.floor(Math.random() * 1000);
      const assessment = await userCaller.assessment.startAssessment({
        applicationId: testAppId,
        jobId: 1
      });

      // Answer all questions with lowest score option
      for (let i = 1; i <= 50; i++) {
        await userCaller.assessment.saveResponse({
          assessmentId: assessment.id,
          questionNumber: i,
          selectedOption: 'A'
        });
      }

      // Complete assessment
      const completed = await userCaller.assessment.completeAssessment({
        assessmentId: assessment.id
      });

      // Should have red flags
      expect(completed.redFlags.length).toBeGreaterThan(0);

      // Verify red flags match low dimension scores
      const result = await adminCaller.assessment.getAllCompleted();
      const ourAssessment = result.find(a => a.id === assessment.id);
      
      expect(ourAssessment).toBeDefined();
      expect(ourAssessment!.redFlags.length).toBeGreaterThan(0);
    });

    it('should have fewer red flags with better scores', async () => {
      // Create test assessment with middle-range scores
      const testAppId = 900000 + Math.floor(Math.random() * 1000);
      const assessment = await userCaller.assessment.startAssessment({
        applicationId: testAppId,
        jobId: 1
      });

      // Answer all questions with middle option (C)
      for (let i = 1; i <= 50; i++) {
        await userCaller.assessment.saveResponse({
          assessmentId: assessment.id,
          questionNumber: i,
          selectedOption: 'C'
        });
      }

      // Complete assessment
      const completed = await userCaller.assessment.completeAssessment({
        assessmentId: assessment.id
      });

      // Middle scores should have fewer red flags than lowest scores
      // (comparing to the previous test which used option A)
      expect(completed.redFlags.length).toBeLessThan(10);
      expect(completed.overallScore).toBeGreaterThan(2);

      // Verify in getAllCompleted
      const result = await adminCaller.assessment.getAllCompleted();
      const ourAssessment = result.find(a => a.id === assessment.id);
      
      expect(ourAssessment).toBeDefined();
      expect(Number(ourAssessment!.overallScore)).toBeGreaterThan(2);
    });
  });
});
