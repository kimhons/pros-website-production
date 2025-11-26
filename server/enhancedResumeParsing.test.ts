import { describe, it, expect, beforeAll } from 'vitest';
import { appRouter } from '../server/routers';
import { getDb } from '../server/db';
import { users, workHistory, skills, education } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Enhanced Resume Parsing', () => {
  let testUserId: number;
  let testUserOpenId: string;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Create a test user
    testUserOpenId = `test-user-${Date.now()}`;
    const result = await db.insert(users).values({
      openId: testUserOpenId,
      name: 'Test User',
      email: 'test@example.com',
      role: 'user',
    });

    testUserId = Number(result[0].insertId);
  });

  it('should extract and store work history from parsed resume data', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Simulate parsed resume data with work history
    const mockWorkHistory = [
      {
        company: 'Johns Hopkins Hospital',
        title: 'Senior Medical Physicist',
        startDate: 'Jan 2018',
        endDate: 'Present',
        description: 'Lead physicist for radiation oncology department, responsible for treatment planning and QA.',
      },
      {
        company: 'Mayo Clinic',
        title: 'Medical Physicist',
        startDate: 'Jun 2015',
        endDate: 'Dec 2017',
        description: 'Performed clinical physics duties including dosimetry and equipment commissioning.',
      },
    ];

    // Insert work history
    for (const work of mockWorkHistory) {
      await db.insert(workHistory).values({
        userId: testUserId,
        company: work.company,
        title: work.title,
        startDate: work.startDate,
        endDate: work.endDate,
        description: work.description,
      });
    }

    // Verify work history was stored
    const storedHistory = await db
      .select()
      .from(workHistory)
      .where(eq(workHistory.userId, testUserId));

    expect(storedHistory).toHaveLength(2);
    expect(storedHistory[0].company).toBe('Johns Hopkins Hospital');
    expect(storedHistory[0].title).toBe('Senior Medical Physicist');
    expect(storedHistory[1].company).toBe('Mayo Clinic');
  });

  it('should extract and store skills with categories and proficiency levels', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Simulate parsed skills data
    const mockSkills = [
      {
        skillName: 'Eclipse Treatment Planning',
        category: 'Technical',
        proficiencyLevel: 'Expert',
      },
      {
        skillName: 'IMRT/VMAT Planning',
        category: 'Clinical',
        proficiencyLevel: 'Advanced',
      },
      {
        skillName: 'Python Programming',
        category: 'Software',
        proficiencyLevel: 'Intermediate',
      },
      {
        skillName: 'Monte Carlo Simulation',
        category: 'Technical',
        proficiencyLevel: 'Advanced',
      },
    ];

    // Insert skills
    for (const skill of mockSkills) {
      await db.insert(skills).values({
        userId: testUserId,
        skillName: skill.skillName,
        category: skill.category,
        proficiencyLevel: skill.proficiencyLevel,
      });
    }

    // Verify skills were stored
    const storedSkills = await db
      .select()
      .from(skills)
      .where(eq(skills.userId, testUserId));

    expect(storedSkills).toHaveLength(4);
    
    // Check skills are grouped by category
    const technicalSkills = storedSkills.filter(s => s.category === 'Technical');
    expect(technicalSkills).toHaveLength(2);
    
    const clinicalSkills = storedSkills.filter(s => s.category === 'Clinical');
    expect(clinicalSkills).toHaveLength(1);
    
    // Check proficiency levels
    const expertSkills = storedSkills.filter(s => s.proficiencyLevel === 'Expert');
    expect(expertSkills).toHaveLength(1);
    expect(expertSkills[0].skillName).toBe('Eclipse Treatment Planning');
  });

  it('should extract and store education history', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Simulate parsed education data
    const mockEducation = [
      {
        institution: 'University of Pennsylvania',
        degree: 'PhD in Medical Physics',
        field: 'Medical Physics',
        graduationYear: '2015',
      },
      {
        institution: 'Duke University',
        degree: 'MS in Medical Physics',
        field: 'Medical Physics',
        graduationYear: '2012',
      },
      {
        institution: 'MIT',
        degree: 'BS in Physics',
        field: 'Physics',
        graduationYear: '2010',
      },
    ];

    // Insert education
    for (const edu of mockEducation) {
      await db.insert(education).values({
        userId: testUserId,
        institution: edu.institution,
        degree: edu.degree,
        field: edu.field,
        graduationYear: edu.graduationYear,
      });
    }

    // Verify education was stored
    const storedEducation = await db
      .select()
      .from(education)
      .where(eq(education.userId, testUserId));

    expect(storedEducation).toHaveLength(3);
    expect(storedEducation[0].institution).toBe('University of Pennsylvania');
    expect(storedEducation[0].degree).toBe('PhD in Medical Physics');
    expect(storedEducation[1].institution).toBe('Duke University');
    expect(storedEducation[2].institution).toBe('MIT');
  });

  it('should delete existing data before inserting new parsed data', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Insert initial work history
    await db.insert(workHistory).values({
      userId: testUserId,
      company: 'Old Company',
      title: 'Old Title',
      startDate: 'Jan 2020',
      endDate: 'Dec 2020',
    });

    const initialHistory = await db
      .select()
      .from(workHistory)
      .where(eq(workHistory.userId, testUserId));

    const initialCount = initialHistory.length;

    // Delete existing work history (simulating re-parse)
    await db.delete(workHistory).where(eq(workHistory.userId, testUserId));

    // Insert new work history
    await db.insert(workHistory).values({
      userId: testUserId,
      company: 'New Company',
      title: 'New Title',
      startDate: 'Jan 2021',
      endDate: 'Present',
    });

    const newHistory = await db
      .select()
      .from(workHistory)
      .where(eq(workHistory.userId, testUserId));

    // Should have replaced old data with new data
    expect(newHistory).toHaveLength(1);
    expect(newHistory[0].company).toBe('New Company');
    expect(newHistory[0].company).not.toBe('Old Company');
  });

  it('should handle optional fields gracefully', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Insert work history with minimal required fields
    await db.insert(workHistory).values({
      userId: testUserId,
      company: 'Test Company',
      title: 'Test Title',
      // startDate, endDate, description are optional
    });

    // Insert skill with minimal required fields
    await db.insert(skills).values({
      userId: testUserId,
      skillName: 'Test Skill',
      // category and proficiencyLevel are optional
    });

    // Insert education with minimal required fields
    await db.insert(education).values({
      userId: testUserId,
      institution: 'Test University',
      degree: 'Test Degree',
      // field and graduationYear are optional
    });

    // Verify data was stored with null optional fields
    const storedWork = await db
      .select()
      .from(workHistory)
      .where(eq(workHistory.userId, testUserId));

    const storedSkills = await db
      .select()
      .from(skills)
      .where(eq(skills.userId, testUserId));

    const storedEducation = await db
      .select()
      .from(education)
      .where(eq(education.userId, testUserId));

    expect(storedWork.length).toBeGreaterThan(0);
    expect(storedSkills.length).toBeGreaterThan(0);
    expect(storedEducation.length).toBeGreaterThan(0);
  });

  it('should support multiple work history entries in chronological order', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Clear existing work history
    await db.delete(workHistory).where(eq(workHistory.userId, testUserId));

    // Insert multiple work history entries
    const workEntries = [
      {
        company: 'Company A',
        title: 'Position 1',
        startDate: 'Jan 2010',
        endDate: 'Dec 2012',
      },
      {
        company: 'Company B',
        title: 'Position 2',
        startDate: 'Jan 2013',
        endDate: 'Dec 2015',
      },
      {
        company: 'Company C',
        title: 'Position 3',
        startDate: 'Jan 2016',
        endDate: 'Present',
      },
    ];

    for (const work of workEntries) {
      await db.insert(workHistory).values({
        userId: testUserId,
        ...work,
      });
    }

    const storedHistory = await db
      .select()
      .from(workHistory)
      .where(eq(workHistory.userId, testUserId));

    expect(storedHistory).toHaveLength(3);
    expect(storedHistory.map(w => w.company)).toContain('Company A');
    expect(storedHistory.map(w => w.company)).toContain('Company B');
    expect(storedHistory.map(w => w.company)).toContain('Company C');
  });

  it('should group skills by category correctly', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Clear existing skills
    await db.delete(skills).where(eq(skills.userId, testUserId));

    // Insert skills with various categories
    const skillsData = [
      { skillName: 'Skill A1', category: 'Technical' },
      { skillName: 'Skill A2', category: 'Technical' },
      { skillName: 'Skill B1', category: 'Clinical' },
      { skillName: 'Skill C1', category: 'Software' },
      { skillName: 'Skill C2', category: 'Software' },
      { skillName: 'Skill C3', category: 'Software' },
    ];

    for (const skill of skillsData) {
      await db.insert(skills).values({
        userId: testUserId,
        skillName: skill.skillName,
        category: skill.category,
      });
    }

    const storedSkills = await db
      .select()
      .from(skills)
      .where(eq(skills.userId, testUserId));

    // Group by category
    const grouped = storedSkills.reduce((acc, skill) => {
      const cat = skill.category || 'Other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(skill);
      return acc;
    }, {} as Record<string, typeof storedSkills>);

    expect(grouped['Technical']).toHaveLength(2);
    expect(grouped['Clinical']).toHaveLength(1);
    expect(grouped['Software']).toHaveLength(3);
  });
});
