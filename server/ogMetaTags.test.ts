import { describe, it, expect } from 'vitest';
import { appRouter } from './routers';
import type { Context } from './_core/context';
import { generateOGImage } from './_core/ogImageGenerator';

describe('Open Graph Meta Tags & Image Generation', () => {
  // Mock context for candidate
  const candidateContext: Context = {
    user: {
      id: 1,
      openId: 'og-test-candidate',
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

  const candidateCaller = appRouter.createCaller(candidateContext);
  const testApplicationId = 888000 + Math.floor(Math.random() * 1000);
  const testJobId = 1;

  it('should generate OG image for shared assessment', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId,
      jobId: testJobId
    });

    // Save responses
    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment.id,
        questionNumber: i,
        selectedOption: 'A'
      });
    }

    // Complete assessment
    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment.id
    });

    // Generate share link
    const shareLink = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    // Generate OG image
    const imageBuffer = await generateOGImage(shareLink.shareToken);

    expect(imageBuffer).toBeDefined();
    expect(imageBuffer).toBeInstanceOf(Buffer);
    expect(imageBuffer!.length).toBeGreaterThan(0);
    
    // Verify it's a valid PNG image (starts with PNG signature)
    const pngSignature = Buffer.from([0x89, 0x50, 0x4E, 0x47]);
    expect(imageBuffer!.subarray(0, 4).equals(pngSignature)).toBe(true);
  }, 15000);

  it('should return null for non-existent share token', async () => {
    const imageBuffer = await generateOGImage('nonexistent-token-12345');
    expect(imageBuffer).toBeNull();
  });

  it('should return null for revoked share link', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 1,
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

    // Generate and then revoke share link
    const shareLink = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    await candidateCaller.assessment.revokeShareLink({
      assessmentId: assessment.id
    });

    // Try to generate OG image for revoked link
    const imageBuffer = await generateOGImage(shareLink.shareToken);
    expect(imageBuffer).toBeNull();
  }, 15000);

  it('should include assessment scores in public data for meta tags', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 2,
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

    // Get public assessment data (used for meta tags)
    const publicCaller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any
    });

    const publicAssessment = await publicCaller.assessment.getPublicAssessment({
      shareToken: shareLink.shareToken
    });

    // Verify data needed for meta tags is present
    expect(publicAssessment.overallScore).toBeDefined();
    expect(publicAssessment.compatibilityScore).toBeDefined();
    expect(publicAssessment.jobTitle).toBeDefined();
    expect(publicAssessment.dimensionScores).toBeDefined();
    expect(Object.keys(publicAssessment.dimensionScores).length).toBe(10);
  }, 15000);

  it('should generate different images for different assessments', async () => {
    // Create first assessment
    const assessment1 = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 3,
      jobId: testJobId
    });

    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment1.id,
        questionNumber: i,
        selectedOption: 'A'
      });
    }

    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment1.id
    });

    const shareLink1 = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment1.id
    });

    // Create second assessment with different scores
    const assessment2 = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 4,
      jobId: testJobId
    });

    for (let i = 1; i <= 60; i++) {
      await candidateCaller.assessment.saveResponse({
        assessmentId: assessment2.id,
        questionNumber: i,
        selectedOption: 'C' // Different option for different scores
      });
    }

    await candidateCaller.assessment.completeAssessment({
      assessmentId: assessment2.id
    });

    const shareLink2 = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment2.id
    });

    // Generate images
    const image1 = await generateOGImage(shareLink1.shareToken);
    const image2 = await generateOGImage(shareLink2.shareToken);

    expect(image1).toBeDefined();
    expect(image2).toBeDefined();
    
    // Images should be different (different content)
    expect(image1!.equals(image2!)).toBe(false);
  }, 20000);

  it('should have correct OG image dimensions (1200x630)', async () => {
    // Create and complete assessment
    const assessment = await candidateCaller.assessment.startAssessment({
      applicationId: testApplicationId + 5,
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

    const shareLink = await candidateCaller.assessment.generateShareLink({
      assessmentId: assessment.id
    });

    const imageBuffer = await generateOGImage(shareLink.shareToken);

    expect(imageBuffer).toBeDefined();
    
    // PNG images contain dimensions in IHDR chunk (bytes 16-23)
    // Width is at bytes 16-19, height at bytes 20-23
    const width = imageBuffer!.readUInt32BE(16);
    const height = imageBuffer!.readUInt32BE(20);
    
    expect(width).toBe(1200);
    expect(height).toBe(630);
  }, 15000);
});
