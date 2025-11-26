import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getDb } from './db';
import { users, jobs, workHistory, skills, education, jobMatches } from '../drizzle/schema';
import { eq } from 'drizzle-orm';
import * as matchingService from './matchingService';

describe('AI-Powered Job Matching System', () => {
  let testUserId: number;
  let testJobId: number;
  let testUserOpenId: string;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Create a test user
    testUserOpenId = `test-match-user-${Date.now()}`;
    const userResult = await db.insert(users).values({
      openId: testUserOpenId,
      name: 'Test Medical Physicist',
      email: 'physicist@test.com',
      role: 'user',
      jobTitle: 'Senior Medical Physicist',
      organization: 'Test Hospital',
      yearsExperience: 8,
      credentials: 'PhD, DABR',
      specialty: 'Radiation Oncology',
      bio: 'Experienced medical physicist specializing in IMRT and VMAT planning',
      resumeUrl: 'https://example.com/resume.pdf',
    });

    testUserId = Number(userResult[0].insertId);

    // Add work history
    await db.insert(workHistory).values([
      {
        userId: testUserId,
        company: 'Johns Hopkins Hospital',
        title: 'Senior Medical Physicist',
        startDate: 'Jan 2018',
        endDate: 'Present',
        description: 'Lead physicist for radiation oncology department',
      },
      {
        userId: testUserId,
        company: 'Mayo Clinic',
        title: 'Medical Physicist',
        startDate: 'Jun 2015',
        endDate: 'Dec 2017',
        description: 'Clinical physics duties including dosimetry',
      },
    ]);

    // Add skills
    await db.insert(skills).values([
      {
        userId: testUserId,
        skillName: 'Eclipse Treatment Planning',
        category: 'Technical',
        proficiencyLevel: 'Expert',
      },
      {
        userId: testUserId,
        skillName: 'IMRT/VMAT Planning',
        category: 'Clinical',
        proficiencyLevel: 'Advanced',
      },
      {
        userId: testUserId,
        skillName: 'Python Programming',
        category: 'Software',
        proficiencyLevel: 'Intermediate',
      },
    ]);

    // Add education
    await db.insert(education).values([
      {
        userId: testUserId,
        institution: 'University of Pennsylvania',
        degree: 'PhD in Medical Physics',
        field: 'Medical Physics',
        graduationYear: '2015',
      },
    ]);

    // Create a test job
    const jobResult = await db.insert(jobs).values({
      title: 'Senior Medical Physicist',
      department: 'Radiation Oncology',
      location: 'Washington, DC',
      employmentType: 'full-time',
      clearanceRequired: 'secret',
      description: 'Seeking experienced medical physicist for VA hospital',
      requirements: 'PhD in Medical Physics, DABR certification, 5+ years experience, Eclipse proficiency required',
      salaryRange: '$150,000 - $180,000',
      isActive: 1,
    });

    testJobId = Number(jobResult[0].insertId);
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;

    // Clean up test data
    await db.delete(jobMatches).where(eq(jobMatches.userId, testUserId));
    await db.delete(workHistory).where(eq(workHistory.userId, testUserId));
    await db.delete(skills).where(eq(skills.userId, testUserId));
    await db.delete(education).where(eq(education.userId, testUserId));
    await db.delete(users).where(eq(users.id, testUserId));
    await db.delete(jobs).where(eq(jobs.id, testJobId));
  });

  it('should calculate match score between candidate and job', async () => {
    const matchResult = await matchingService.calculateJobMatch(testUserId, testJobId);

    expect(matchResult).not.toBeNull();
    if (!matchResult) return;

    // Match score should be between 0 and 100
    expect(matchResult.matchScore).toBeGreaterThanOrEqual(0);
    expect(matchResult.matchScore).toBeLessThanOrEqual(100);

    // Component scores should exist
    expect(matchResult.skillsScore).toBeGreaterThanOrEqual(0);
    expect(matchResult.experienceScore).toBeGreaterThanOrEqual(0);
    expect(matchResult.educationScore).toBeGreaterThanOrEqual(0);

    // Should have match reasons
    expect(matchResult.matchReasons).toBeDefined();
    expect(matchResult.matchReasons.length).toBeGreaterThan(0);

    console.log('Match Result:', {
      matchScore: matchResult.matchScore,
      skillsScore: matchResult.skillsScore,
      experienceScore: matchResult.experienceScore,
      educationScore: matchResult.educationScore,
      matchReasons: matchResult.matchReasons,
    });
  }, 60000); // 60 second timeout for AI processing

  it('should store match results in database', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Calculate and store match
    const matchCount = await matchingService.calculateMatchesForCandidate(testUserId);

    expect(matchCount).toBeGreaterThan(0);

    // Verify match was stored
    const storedMatches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    expect(storedMatches.length).toBeGreaterThan(0);

    const match = storedMatches[0];
    expect(match.jobId).toBe(testJobId);
    expect(match.userId).toBe(testUserId);
    expect(parseFloat(match.matchScore)).toBeGreaterThanOrEqual(0);
    expect(parseFloat(match.matchScore)).toBeLessThanOrEqual(100);
  }, 60000);

  it('should retrieve matched candidates for a job', async () => {
    // Ensure match exists
    await matchingService.calculateMatchesForJob(testJobId);

    const matches = await matchingService.getMatchedCandidatesForJob(testJobId, 10);

    expect(matches.length).toBeGreaterThan(0);

    const match = matches.find(m => m.candidate.id === testUserId);
    expect(match).toBeDefined();

    if (match) {
      expect(match.candidate.name).toBe('Test Medical Physicist');
      expect(match.matchReasons).toBeDefined();
      expect(Array.isArray(match.matchReasons)).toBe(true);
    }
  }, 60000);

  it('should retrieve recommended jobs for a candidate', async () => {
    // Ensure match exists
    await matchingService.calculateMatchesForCandidate(testUserId);

    const recommendations = await matchingService.getRecommendedJobsForCandidate(testUserId, 10);

    expect(recommendations.length).toBeGreaterThan(0);

    const recommendation = recommendations.find(r => r.job.id === testJobId);
    expect(recommendation).toBeDefined();

    if (recommendation) {
      expect(recommendation.job.title).toBe('Senior Medical Physicist');
      expect(recommendation.matchReasons).toBeDefined();
      expect(Array.isArray(recommendation.matchReasons)).toBe(true);
    }
  }, 60000);

  it('should update existing matches when recalculated', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Calculate initial match
    await matchingService.calculateMatchesForCandidate(testUserId);

    const initialMatches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    const initialCount = initialMatches.length;
    const initialScore = parseFloat(initialMatches[0].matchScore);

    // Recalculate matches
    await matchingService.calculateMatchesForCandidate(testUserId);

    const updatedMatches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    // Should not create duplicates
    expect(updatedMatches.length).toBe(initialCount);

    // Match should be updated (timestamp changed)
    expect(updatedMatches[0].updatedAt.getTime()).toBeGreaterThanOrEqual(
      initialMatches[0].updatedAt.getTime()
    );
  }, 90000);

  it('should handle candidates with no resume gracefully', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Create user without resume
    const noResumeUser = await db.insert(users).values({
      openId: `no-resume-${Date.now()}`,
      name: 'No Resume User',
      email: 'noresume@test.com',
      role: 'user',
      resumeUrl: null, // No resume
    });

    const noResumeUserId = Number(noResumeUser[0].insertId);

    // Calculate matches for job - should skip this user
    const matchCount = await matchingService.calculateMatchesForJob(testJobId);

    const matches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, noResumeUserId));

    // Should not create match for user without resume
    expect(matches.length).toBe(0);

    // Clean up
    await db.delete(users).where(eq(users.id, noResumeUserId));
  }, 60000);

  it('should calculate matches for all active jobs', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Create another active job
    const job2Result = await db.insert(jobs).values({
      title: 'Medical Physicist',
      department: 'Radiation Oncology',
      location: 'Baltimore, MD',
      employmentType: 'full-time',
      clearanceRequired: 'none',
      description: 'Medical physicist position',
      requirements: 'MS in Medical Physics required',
      isActive: 1,
    });

    const job2Id = Number(job2Result[0].insertId);

    // Calculate matches for candidate
    const matchCount = await matchingService.calculateMatchesForCandidate(testUserId);

    expect(matchCount).toBeGreaterThanOrEqual(2);

    const matches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, testUserId));

    expect(matches.length).toBeGreaterThanOrEqual(2);

    // Clean up
    await db.delete(jobMatches).where(eq(jobMatches.jobId, job2Id));
    await db.delete(jobs).where(eq(jobs.id, job2Id));
  }, 90000);

  it('should weight scores correctly (40% skills, 35% experience, 25% education)', async () => {
    const matchResult = await matchingService.calculateJobMatch(testUserId, testJobId);

    if (!matchResult) {
      throw new Error('Match result is null');
    }

    // Calculate expected weighted score
    const expectedScore =
      matchResult.skillsScore * 0.4 +
      matchResult.experienceScore * 0.35 +
      matchResult.educationScore * 0.25;

    // Allow small rounding difference
    expect(Math.abs(matchResult.matchScore - expectedScore)).toBeLessThan(0.5);
  }, 60000);
});
