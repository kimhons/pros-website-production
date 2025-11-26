import { getDb } from './db';
import { emailClicks, jobMatches, jobs, userPreferences, matchingWeights } from '../drizzle/schema';
import { eq, and, isNotNull, inArray } from 'drizzle-orm';

/**
 * Analyze click patterns and update user preferences
 * Called periodically or after significant click events
 */
export async function analyzeClickPatterns(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn('[PreferenceLearning] Database not available');
    return;
  }

  try {
    // Get all clicked jobs from email tracking
    const clickedRecords = await db
      .select()
      .from(emailClicks)
      .where(and(
        eq(emailClicks.userId, userId),
        isNotNull(emailClicks.clickedAt)
      ));

    if (clickedRecords.length === 0) {
      console.log(`[PreferenceLearning] No click data for user ${userId}`);
      return;
    }

    const clickedJobIds = clickedRecords.map(r => r.jobId);

    // Get job details for clicked jobs
    const clickedJobs = await db
      .select()
      .from(jobs)
      .where(inArray(jobs.id, clickedJobIds));

    // Extract preferences
    const departmentCounts = new Map<string, number>();
    const locationCounts = new Map<string, number>();
    const employmentTypeCounts = new Map<string, number>();

    clickedJobs.forEach(job => {
      // Count departments
      if (job.department) {
        departmentCounts.set(job.department, (departmentCounts.get(job.department) || 0) + 1);
      }
      // Count locations
      if (job.location) {
        locationCounts.set(job.location, (locationCounts.get(job.location) || 0) + 1);
      }
      // Count employment types
      if (job.employmentType) {
        employmentTypeCounts.set(job.employmentType, (employmentTypeCounts.get(job.employmentType) || 0) + 1);
      }
    });

    // Get top preferences (sorted by frequency)
    const preferredDepartments = Array.from(departmentCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([dept]) => dept);

    const preferredLocations = Array.from(locationCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([loc]) => loc);

    const preferredEmploymentTypes = Array.from(employmentTypeCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([type]) => type);

    // Get jobs that were shown but not clicked (skipped)
    const allMatchesForUser = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, userId));

    const shownJobIds = allMatchesForUser.map(m => m.jobId);
    const skippedJobIds = shownJobIds.filter(id => !clickedJobIds.includes(id));

    // Upsert user preferences
    const existingPrefs = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId))
      .limit(1);

    const prefsData = {
      userId,
      preferredDepartments: JSON.stringify(preferredDepartments),
      preferredLocations: JSON.stringify(preferredLocations),
      preferredEmploymentTypes: JSON.stringify(preferredEmploymentTypes),
      clickedJobIds: JSON.stringify(clickedJobIds),
      skippedJobIds: JSON.stringify(skippedJobIds),
    };

    if (existingPrefs.length > 0) {
      await db
        .update(userPreferences)
        .set(prefsData)
        .where(eq(userPreferences.userId, userId));
    } else {
      await db.insert(userPreferences).values(prefsData);
    }

    console.log(`[PreferenceLearning] Updated preferences for user ${userId}: ${preferredDepartments.length} departments, ${preferredLocations.length} locations`);
  } catch (error) {
    console.error(`[PreferenceLearning] Error analyzing click patterns for user ${userId}:`, error);
  }
}

/**
 * Adjust matching weights based on click behavior
 * If users consistently click lower-scored jobs, adjust weights
 */
export async function adjustMatchingWeights(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn('[PreferenceLearning] Database not available');
    return;
  }

  try {
    // Get clicked jobs with their match scores
    const clickedRecords = await db
      .select({
        jobId: emailClicks.jobId,
        clickedAt: emailClicks.clickedAt,
      })
      .from(emailClicks)
      .where(and(
        eq(emailClicks.userId, userId),
        isNotNull(emailClicks.clickedAt)
      ));

    if (clickedRecords.length < 5) {
      console.log(`[PreferenceLearning] Not enough click data (${clickedRecords.length}) to adjust weights for user ${userId}`);
      return;
    }

    const clickedJobIds = clickedRecords.map(r => r.jobId);

    // Get match scores for clicked jobs
    const matchScores = await db
      .select()
      .from(jobMatches)
      .where(and(
        eq(jobMatches.userId, userId),
        inArray(jobMatches.jobId, clickedJobIds)
      ));

    if (matchScores.length === 0) {
      console.log(`[PreferenceLearning] No match scores found for clicked jobs`);
      return;
    }

    // Calculate average match score of clicked jobs
    const avgClickedScore = matchScores.reduce((sum, m) => {
      const score = typeof m.matchScore === 'string' ? parseFloat(m.matchScore) : m.matchScore;
      return sum + score;
    }, 0) / matchScores.length;

    // Get all match scores for comparison
    const allMatches = await db
      .select()
      .from(jobMatches)
      .where(eq(jobMatches.userId, userId));

    const avgAllScores = allMatches.reduce((sum, m) => {
      const score = typeof m.matchScore === 'string' ? parseFloat(m.matchScore) : m.matchScore;
      return sum + score;
    }, 0) / allMatches.length;

    console.log(`[PreferenceLearning] User ${userId} - Avg clicked: ${avgClickedScore.toFixed(2)}, Avg all: ${avgAllScores.toFixed(2)}`);

    // If users consistently click lower-scored jobs, it suggests current weights are off
    // Analyze component scores to see which factors matter more
    const skillsScores: number[] = [];
    const experienceScores: number[] = [];
    const educationScores: number[] = [];

    matchScores.forEach(m => {
      const score = typeof m.skillsScore === 'string' ? parseFloat(m.skillsScore) : m.skillsScore;
      const expScore = typeof m.experienceScore === 'string' ? parseFloat(m.experienceScore) : m.experienceScore;
      const eduScore = typeof m.educationScore === 'string' ? parseFloat(m.educationScore) : m.educationScore;
      
      if (score) skillsScores.push(score);
      if (expScore) experienceScores.push(expScore);
      if (eduScore) educationScores.push(eduScore);
    });

    const avgSkills = skillsScores.length > 0 ? skillsScores.reduce((a, b) => a + b, 0) / skillsScores.length : 0;
    const avgExperience = experienceScores.length > 0 ? experienceScores.reduce((a, b) => a + b, 0) / experienceScores.length : 0;
    const avgEducation = educationScores.length > 0 ? educationScores.reduce((a, b) => a + b, 0) / educationScores.length : 0;

    // Normalize weights based on which factors are strongest in clicked jobs
    const total = avgSkills + avgExperience + avgEducation;
    if (total === 0) {
      console.log(`[PreferenceLearning] Cannot calculate weights - all scores are zero`);
      return;
    }

    const newSkillsWeight = avgSkills / total;
    const newExperienceWeight = avgExperience / total;
    const newEducationWeight = avgEducation / total;

    // Blend with existing weights (70% old, 30% new) to avoid drastic changes
    const existingWeights = await db
      .select()
      .from(matchingWeights)
      .where(eq(matchingWeights.userId, userId))
      .limit(1);

    let finalSkillsWeight, finalExperienceWeight, finalEducationWeight;

    if (existingWeights.length > 0) {
      const old = existingWeights[0];
      const oldSkills = typeof old.skillsWeight === 'string' ? parseFloat(old.skillsWeight) : old.skillsWeight;
      const oldExp = typeof old.experienceWeight === 'string' ? parseFloat(old.experienceWeight) : old.experienceWeight;
      const oldEdu = typeof old.educationWeight === 'string' ? parseFloat(old.educationWeight) : old.educationWeight;

      finalSkillsWeight = (oldSkills * 0.7 + newSkillsWeight * 0.3).toFixed(2);
      finalExperienceWeight = (oldExp * 0.7 + newExperienceWeight * 0.3).toFixed(2);
      finalEducationWeight = (oldEdu * 0.7 + newEducationWeight * 0.3).toFixed(2);

      await db
        .update(matchingWeights)
        .set({
          skillsWeight: finalSkillsWeight,
          experienceWeight: finalExperienceWeight,
          educationWeight: finalEducationWeight,
        })
        .where(eq(matchingWeights.userId, userId));
    } else {
      finalSkillsWeight = newSkillsWeight.toFixed(2);
      finalExperienceWeight = newExperienceWeight.toFixed(2);
      finalEducationWeight = newEducationWeight.toFixed(2);

      await db.insert(matchingWeights).values({
        userId,
        skillsWeight: finalSkillsWeight,
        experienceWeight: finalExperienceWeight,
        educationWeight: finalEducationWeight,
      });
    }

    console.log(`[PreferenceLearning] Adjusted weights for user ${userId}: Skills=${finalSkillsWeight}, Experience=${finalExperienceWeight}, Education=${finalEducationWeight}`);
  } catch (error) {
    console.error(`[PreferenceLearning] Error adjusting weights for user ${userId}:`, error);
  }
}

/**
 * Get personalized matching weights for a user
 * Returns default weights if no personalized weights exist
 */
export async function getMatchingWeights(userId: number): Promise<{ skills: number; experience: number; education: number }> {
  const db = await getDb();
  if (!db) {
    return { skills: 0.40, experience: 0.35, education: 0.25 }; // Default weights
  }

  try {
    const weights = await db
      .select()
      .from(matchingWeights)
      .where(eq(matchingWeights.userId, userId))
      .limit(1);

    if (weights.length === 0) {
      return { skills: 0.40, experience: 0.35, education: 0.25 }; // Default weights
    }

    const w = weights[0];
    return {
      skills: typeof w.skillsWeight === 'string' ? parseFloat(w.skillsWeight) : w.skillsWeight,
      experience: typeof w.experienceWeight === 'string' ? parseFloat(w.experienceWeight) : w.experienceWeight,
      education: typeof w.educationWeight === 'string' ? parseFloat(w.educationWeight) : w.educationWeight,
    };
  } catch (error) {
    console.error(`[PreferenceLearning] Error getting weights for user ${userId}:`, error);
    return { skills: 0.40, experience: 0.35, education: 0.25 }; // Default weights
  }
}

/**
 * Get user preferences
 */
export async function getUserPreferences(userId: number): Promise<{
  preferredDepartments: string[];
  preferredLocations: string[];
  preferredEmploymentTypes: string[];
} | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const prefs = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId))
      .limit(1);

    if (prefs.length === 0) return null;

    const p = prefs[0];
    return {
      preferredDepartments: p.preferredDepartments ? JSON.parse(p.preferredDepartments) : [],
      preferredLocations: p.preferredLocations ? JSON.parse(p.preferredLocations) : [],
      preferredEmploymentTypes: p.preferredEmploymentTypes ? JSON.parse(p.preferredEmploymentTypes) : [],
    };
  } catch (error) {
    console.error(`[PreferenceLearning] Error getting preferences for user ${userId}:`, error);
    return null;
  }
}
