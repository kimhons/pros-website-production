import { describe, it, expect } from 'vitest';
import { appRouter } from './routers';
import type { Context } from './_core/context';

describe('Candidate Self-Assessment Portal', () => {
  // Mock context for regular user (candidate)
  const candidateContext: Context = {
    user: {
      id: 1,
      openId: 'candidate-open-id',
      name: 'Jane Candidate',
      email: 'candidate@example.com',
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

  // Mock context for different user (unauthorized)
  const otherUserContext: Context = {
    user: {
      id: 2,
      openId: 'other-user-open-id',
      name: 'John Other',
      email: 'other@example.com',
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

  const candidateCaller = appRouter.createCaller(candidateContext);
  const otherUserCaller = appRouter.createCaller(otherUserContext);
  const testApplicationId = 888000 + Math.floor(Math.random() * 1000);
  const testJobId = 1;

  it('should allow candidate to view their own completed assessment', async () => {
    // Step 1: Create and complete an assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId,
      jobId: testJobId
    });

    const assessmentId = assessment.id;

    // Save responses to all 60 questions
    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId,
        questionNumber: i,
        selectedOption: 'B' // Good option
      });
    }

    // Complete assessment
    await candidateCaller.assessment.completeAssessment({
      assessmentId
    });

    // Step 2: Retrieve own assessment via getMyAssessment
    const myAssessment = await candidateCaller.assessment.getMyAssessment({
      assessmentId
    });

    expect(myAssessment).toBeDefined();
    expect(myAssessment.id).toBe(assessmentId);
    expect(myAssessment.userId).toBe(candidateContext.user.id);
    expect(myAssessment.status).toBe('completed');
    expect(myAssessment.dimensionScores).toBeDefined();
    expect(Object.keys(myAssessment.dimensionScores).length).toBe(10);
    expect(myAssessment.redFlags).toBeDefined();
    expect(Array.isArray(myAssessment.redFlags)).toBe(true);
    expect(myAssessment.jobTitle).toBeDefined();
    expect(myAssessment.responses).toBeDefined();
    expect(myAssessment.responses.length).toBe(60);
  });

  it('should prevent candidate from viewing another user\'s assessment', async () => {
    // Create assessment as candidate
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 1,
      jobId: testJobId
    });

    const assessmentId = assessment.id;

    // Save responses
    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId,
        questionNumber: i,
        selectedOption: 'C'
      });
    }

    // Complete assessment
    await candidateCaller.assessment.completeAssessment({
      assessmentId
    });

    // Try to access as different user
    await expect(
      otherUserCaller.assessment.getMyAssessment({
        assessmentId
      })
    ).rejects.toThrow('You can only view your own assessments');
  });

  it('should not return incomplete assessments', async () => {
    // Create assessment but don't complete it
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 2,
      jobId: testJobId
    });

    const assessmentId = assessment.id;

    // Save only partial responses
    for (let i = 1; i <= 30; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId,
        questionNumber: i,
        selectedOption: 'B'
      });
    }

    // Try to access incomplete assessment
    await expect(
      candidateCaller.assessment.getMyAssessment({
        assessmentId
      })
    ).rejects.toThrow('Assessment not yet completed');
  });

  it('should return 404 for non-existent assessment', async () => {
    const nonExistentId = 999999999;

    await expect(
      candidateCaller.assessment.getMyAssessment({
        assessmentId: nonExistentId
      })
    ).rejects.toThrow('Assessment not found');
  });

  it('should include all dimension scores in results', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 3,
      jobId: testJobId
    });

    const assessmentId = assessment.id;

    // Save responses
    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId,
        questionNumber: i,
        selectedOption: 'A' // High score
      });
    }

    // Complete assessment
    await candidateCaller.assessment.completeAssessment({
      assessmentId
    });

    // Get results
    const myAssessment = await candidateCaller.assessment.getMyAssessment({
      assessmentId
    });

    // Verify all 10 dimensions are present
    const expectedDimensions = [
      'Clinical Precision',
      'Safety Culture',
      'Teamwork',
      'Stress Management',
      'Ethical Decision-Making',
      'Continuous Learning',
      'Leadership',
      'Technical Problem-Solving',
      'Cultural Sensitivity',
      'Organizational Commitment'
    ];

    expectedDimensions.forEach(dimension => {
      expect(myAssessment.dimensionScores[dimension]).toBeDefined();
      expect(myAssessment.dimensionScores[dimension]).toBeGreaterThanOrEqual(1);
      expect(myAssessment.dimensionScores[dimension]).toBeLessThanOrEqual(5);
    });
  });

  it('should correctly identify red flags in results', async () => {
    // Create and complete assessment with poor scores
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 4,
      jobId: testJobId
    });

    const assessmentId = assessment.id;

    // Save responses with low scores
    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId,
        questionNumber: i,
        selectedOption: 'E' // Low score
      });
    }

    // Complete assessment
    await candidateCaller.assessment.completeAssessment({
      assessmentId
    });

    // Get results
    const myAssessment = await candidateCaller.assessment.getMyAssessment({
      assessmentId
    });

    // Should have red flags for low scores
    expect(myAssessment.redFlags.length).toBeGreaterThan(0);
    
    // Verify red flags match low dimension scores
    myAssessment.redFlags.forEach((dimension: string) => {
      const score = myAssessment.dimensionScores[dimension];
      expect(score).toBeLessThan(3.5); // Below typical red flag thresholds
    });
  });
});
