import { describe, it, expect } from 'vitest';
import { appRouter } from './routers';
import type { Context } from './_core/context';

describe('Social Sharing Feature', () => {
  // Mock context for regular user (candidate)
  const candidateContext: Context = {
    user: {
      id: 1,
      openId: 'candidate-share-test',
      name: 'Test Candidate',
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

  // Mock context for different user
  const otherUserContext: Context = {
    user: {
      id: 2,
      openId: 'other-user-share-test',
      name: 'Other User',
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
  const testApplicationId = 777000 + Math.floor(Math.random() * 1000);
  const testJobId = 1;

  it('should generate share link for completed assessment', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId,
      jobId: testJobId
    });

    const assessmentId = assessment.id;

    // Save responses
    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId,
        questionNumber: i,
        selectedOption: 'B'
      });
    }

    // Complete assessment
    await candidateCaller.assessment.completeAssessment({
      assessmentId
    });

    // Generate share link
    const shareLink = await candidateCaller.assessment.generateShareLink({
      assessmentId
    });

    expect(shareLink).toBeDefined();
    expect(shareLink.shareToken).toBeDefined();
    expect(shareLink.shareToken.length).toBeGreaterThan(0);
    expect(shareLink.shareUrl).toContain('/share/');
    expect(shareLink.shareUrl).toContain(shareLink.shareToken);
  });

  it('should prevent generating share link for incomplete assessment', async () => {
    // Create assessment but don't complete it
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 1,
      jobId: testJobId
    });

    // Try to generate share link
    await expect(
      candidateCaller.assessment.generateShareLink({
        assessmentId: assessment.id
      })
    ).rejects.toThrow('Only completed assessments can be shared');
  });

  it('should prevent user from generating share link for another user\'s assessment', async () => {
    // Create and complete assessment as candidate
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 2,
      jobId: testJobId
    });

    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'C'
      });
    }

    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment.id
    });

    // Try to generate share link as different user
    await expect(
      otherUserCaller.assessment.generateShareLink({
        assessmentId: assessment.id
      })
    ).rejects.toThrow('You can only share your own assessments');
  });

  it('should allow public access to shared assessment', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 3,
      jobId: testJobId
    });

    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'A'
      });
    }

    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment.id
    });

    // Generate share link
    const shareLink = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    // Access public assessment without authentication
    const publicCaller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any
    });

    const publicAssessment = await publicCaller.assessment.getPublicAssessment({
      shareToken: shareLink.shareToken
    });

    expect(publicAssessment).toBeDefined();
    expect(publicAssessment.overallScore).toBeDefined();
    expect(publicAssessment.dimensionScores).toBeDefined();
    expect(Object.keys(publicAssessment.dimensionScores).length).toBe(10);
    expect(publicAssessment.shareViewCount).toBeGreaterThan(0);
  });

  it('should revoke share link successfully', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 4,
      jobId: testJobId
    });

    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'B'
      });
    }

    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment.id
    });

    // Generate share link
    const shareLink = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    // Revoke share link
    const result = await candidateCaller.assessment.revokeShareLink({
      assessmentId: assessment.id
    });

    expect(result.success).toBe(true);

    // Try to access revoked link
    const publicCaller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any
    });

    await expect(
      publicCaller.assessment.getPublicAssessment({
        shareToken: shareLink.shareToken
      })
    ).rejects.toThrow('Shared assessment not found or no longer public');
  });

  it('should prevent user from revoking another user\'s share link', async () => {
    // Create and complete assessment as candidate
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 5,
      jobId: testJobId
    });

    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'C'
      });
    }

    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment.id
    });

    await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    // Try to revoke as different user
    await expect(
      otherUserCaller.assessment.revokeShareLink({
        assessmentId: assessment.id
      })
    ).rejects.toThrow('You can only revoke your own share links');
  });

  it('should track view count for shared assessments', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 6,
      jobId: testJobId
    });

    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'A'
      });
    }

    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment.id
    });

    // Generate share link
    const shareLink = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    // Access public assessment multiple times
    const publicCaller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any
    });

    const view1 = await publicCaller.assessment.getPublicAssessment({
      shareToken: shareLink.shareToken
    });

    const view2 = await publicCaller.assessment.getPublicAssessment({
      shareToken: shareLink.shareToken
    });

    const view3 = await publicCaller.assessment.getPublicAssessment({
      shareToken: shareLink.shareToken
    });

    // View count should increment
    expect(view1.shareViewCount).toBe(1);
    expect(view2.shareViewCount).toBe(2);
    expect(view3.shareViewCount).toBe(3);
  });

  it('should reuse existing share token when generating link multiple times', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 7,
      jobId: testJobId
    });

    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'B'
      });
    }

    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment.id
    });

    // Generate share link first time
    const shareLink1 = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    // Generate share link second time
    const shareLink2 = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    // Should reuse the same token
    expect(shareLink1.shareToken).toBe(shareLink2.shareToken);
    expect(shareLink1.shareUrl).toBe(shareLink2.shareUrl);
  });
});
