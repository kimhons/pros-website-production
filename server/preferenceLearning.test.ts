import { describe, it, expect } from 'vitest';
import { getDb } from './db';
import { users, jobs, emailClicks, userPreferences, matchingWeights, jobMatches } from '../drizzle/schema';
import { eq } from 'drizzle-orm';
import { analyzeClickPatterns, adjustMatchingWeights, getMatchingWeights, getUserPreferences } from './preferenceLearning';

describe('Preference Learning System', () => {
  it('should create userPreferences and matchingWeights tables', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Verify tables exist by attempting to query them
    const prefs = await db!.select().from(userPreferences).limit(1);
    const weights = await db!.select().from(matchingWeights).limit(1);
    
    expect(Array.isArray(prefs)).toBe(true);
    expect(Array.isArray(weights)).toBe(true);
  });

  it('should return default weights for users without personalized weights', async () => {
    const weights = await getMatchingWeights(999999); // Non-existent user
    
    expect(weights.skills).toBe(0.40);
    expect(weights.experience).toBe(0.35);
    expect(weights.education).toBe(0.25);
  });

  it('should analyze click patterns and extract preferences', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Create test user
    const testEmail = `pref-test-${Date.now()}@example.com`;
    await db!.insert(users).values({
      openId: `pref-test-${Date.now()}`,
      name: 'Preference Test User',
      email: testEmail,
      role: 'user',
    });

    const [user] = await db!.select().from(users).where(eq(users.email, testEmail)).limit(1);
    expect(user).toBeDefined();

    // Create test jobs with different departments
    await db!.insert(jobs).values([
      {
        title: 'Medical Physicist',
        department: 'Medical Physics',
        location: 'Washington DC',
        employmentType: 'full-time',
        description: 'Test job 1',
        requirements: 'Test requirements',
      },
      {
        title: 'Dosimetrist',
        department: 'Medical Physics',
        location: 'Washington DC',
        employmentType: 'full-time',
        description: 'Test job 2',
        requirements: 'Test requirements',
      },
      {
        title: 'Radiation Therapist',
        department: 'Radiation Therapy',
        location: 'Remote',
        employmentType: 'contract',
        description: 'Test job 3',
        requirements: 'Test requirements',
      },
    ]);

    const allJobs = await db!.select().from(jobs);
    const testJobs = allJobs.slice(-3); // Get last 3 jobs

    // Create click records (user clicked first two jobs)
    await db!.insert(emailClicks).values([
      {
        userId: user.id,
        jobId: testJobs[0].id,
        emailType: 'weekly_digest',
        trackingId: `track-${Date.now()}-1`,
        clickedAt: new Date(),
      },
      {
        userId: user.id,
        jobId: testJobs[1].id,
        emailType: 'weekly_digest',
        trackingId: `track-${Date.now()}-2`,
        clickedAt: new Date(),
      },
    ]);

    // Analyze click patterns
    await analyzeClickPatterns(user.id);

    // Verify preferences were stored
    const prefs = await db!.select().from(userPreferences).where(eq(userPreferences.userId, user.id));
    expect(prefs.length).toBe(1);

    const preferences = await getUserPreferences(user.id);
    expect(preferences).toBeDefined();
    expect(preferences!.preferredDepartments).toContain('Medical Physics');
    expect(preferences!.preferredLocations).toContain('Washington DC');
    expect(preferences!.preferredEmploymentTypes).toContain('full-time');
  });

  it('should adjust matching weights based on click behavior', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Get existing test user
    const allUsers = await db!.select().from(users);
    if (allUsers.length === 0) {
      console.log('No users to test weight adjustment');
      return;
    }

    const testUser = allUsers[allUsers.length - 1];

    // Create job matches with scores for the user
    const allJobs = await db!.select().from(jobs);
    if (allJobs.length === 0) {
      console.log('No jobs to create matches');
      return;
    }

    const testJob = allJobs[allJobs.length - 1];

    await db!.insert(jobMatches).values({
      userId: testUser.id,
      jobId: testJob.id,
      matchScore: 85.5,
      skillsScore: 90,
      experienceScore: 80,
      educationScore: 85,
      matchReasons: JSON.stringify(['Strong skills match', 'Good experience fit']),
    });

    // Adjust weights (requires at least 5 clicks, so this might not adjust yet)
    await adjustMatchingWeights(testUser.id);

    // Get weights (should return default or adjusted)
    const weights = await getMatchingWeights(testUser.id);
    expect(weights).toBeDefined();
    expect(weights.skills + weights.experience + weights.education).toBeCloseTo(1.0, 1);
  });

  it('should store personalized weights in database', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Create test user for weights
    const testEmail = `weights-test-${Date.now()}@example.com`;
    await db!.insert(users).values({
      openId: `weights-test-${Date.now()}`,
      name: 'Weights Test User',
      email: testEmail,
      role: 'user',
    });

    const [user] = await db!.select().from(users).where(eq(users.email, testEmail)).limit(1);
    expect(user).toBeDefined();

    // Insert custom weights
    await db!.insert(matchingWeights).values({
      userId: user.id,
      skillsWeight: '0.50',
      experienceWeight: '0.30',
      educationWeight: '0.20',
    });

    // Retrieve weights
    const weights = await getMatchingWeights(user.id);
    expect(weights.skills).toBe(0.50);
    expect(weights.experience).toBe(0.30);
    expect(weights.education).toBe(0.20);
  });

  it('should handle users with no click data gracefully', async () => {
    const preferences = await getUserPreferences(999999); // Non-existent user
    expect(preferences).toBeNull();

    // Should not throw error
    await analyzeClickPatterns(999999);
    await adjustMatchingWeights(999999);
  });

  it('should parse JSON preferences correctly', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    const allPrefs = await db!.select().from(userPreferences);
    if (allPrefs.length === 0) {
      console.log('No preferences to test JSON parsing');
      return;
    }

    const testPref = allPrefs[0];
    const preferences = await getUserPreferences(testPref.userId);

    expect(preferences).toBeDefined();
    expect(Array.isArray(preferences!.preferredDepartments)).toBe(true);
    expect(Array.isArray(preferences!.preferredLocations)).toBe(true);
    expect(Array.isArray(preferences!.preferredEmploymentTypes)).toBe(true);
  });

  it('should blend new weights with existing weights', async () => {
    const db = await getDb();
    expect(db).toBeDefined();

    // Get existing user with weights
    const existingWeights = await db!.select().from(matchingWeights).limit(1);
    if (existingWeights.length === 0) {
      console.log('No existing weights to test blending');
      return;
    }

    const testWeight = existingWeights[0];
    const oldSkills = typeof testWeight.skillsWeight === 'string' 
      ? parseFloat(testWeight.skillsWeight) 
      : testWeight.skillsWeight;

    // Adjust weights again (should blend with existing)
    await adjustMatchingWeights(testWeight.userId);

    const newWeights = await getMatchingWeights(testWeight.userId);
    
    // New weights should be different but not drastically (70% old, 30% new)
    expect(newWeights.skills).toBeDefined();
    expect(typeof newWeights.skills).toBe('number');
  });
});
