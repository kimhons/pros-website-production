import { drizzle } from "drizzle-orm/mysql2";
import { applications, jobMatches, matchFeedback, assessments } from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

console.log("🎯 Generating demo data for AI analytics...\n");

// Generate diverse application data
const demoApplications = [];
const statuses = ["new", "reviewing", "interview", "accepted", "rejected"];
const now = new Date();

// Generate 50 applications over the past 3 months
for (let i = 0; i < 50; i++) {
  const daysAgo = Math.floor(Math.random() * 90);
  const submittedAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  
  demoApplications.push({
    jobId: Math.floor(Math.random() * 5) + 1, // Assuming job IDs 1-5
    firstName: `Demo${i}`,
    lastName: `Candidate${i}`,
    email: `demo${i}@example.com`,
    phone: `555-${String(i).padStart(4, '0')}`,
    resumeUrl: `https://example.com/resumes/demo${i}.pdf`,
    resumeFileName: `demo${i}_resume.pdf`,
    coverLetter: `This is a demo cover letter for candidate ${i}.`,
    yearsExperience: Math.floor(Math.random() * 15) + 1,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    submittedAt,
    updatedAt: submittedAt,
  });
}

console.log(`📝 Creating ${demoApplications.length} demo applications...`);
try {
  for (const app of demoApplications) {
    await db.insert(applications).values(app);
  }
  console.log("✅ Applications created successfully\n");
} catch (error) {
  console.log("ℹ️  Applications may already exist, continuing...\n");
}

// Generate job matches with scores
const demoMatches = [];
for (let i = 0; i < 100; i++) {
  const matchScore = (Math.random() * 40 + 60).toFixed(1); // 60-100 range
  const skillsScore = (Math.random() * 30 + 70).toFixed(1);
  const experienceScore = (Math.random() * 30 + 70).toFixed(1);
  const educationScore = (Math.random() * 30 + 70).toFixed(1);
  
  demoMatches.push({
    jobId: Math.floor(Math.random() * 5) + 1,
    userId: Math.floor(Math.random() * 50) + 1,
    matchScore,
    skillsScore,
    experienceScore,
    educationScore,
    matchReasons: JSON.stringify([
      "Strong technical skills match",
      "Relevant experience in radiation oncology",
      "Educational background aligns with requirements"
    ]),
    preferenceMatches: JSON.stringify({
      location: true,
      salary: true,
      employmentType: true
    }),
  });
}

console.log(`🎯 Creating ${demoMatches.length} demo job matches...`);
try {
  for (const match of demoMatches) {
    await db.insert(jobMatches).values(match);
  }
  console.log("✅ Job matches created successfully\n");
} catch (error) {
  console.log("ℹ️  Matches may already exist, continuing...\n");
}

// Generate match feedback
const demoFeedback = [];
const ratings = ["thumbs_up", "thumbs_down"];
const feedbackReasons = [
  "Great cultural fit",
  "Strong technical background",
  "Excellent communication skills",
  "Lacks specific certification",
  "Overqualified for position",
  "Salary expectations too high"
];

for (let i = 0; i < 50; i++) {
  const rating = ratings[Math.random() > 0.7 ? 1 : 0]; // 70% positive
  
  demoFeedback.push({
    userId: Math.floor(Math.random() * 50) + 1,
    jobId: Math.floor(Math.random() * 5) + 1,
    matchId: Math.floor(Math.random() * 100) + 1,
    rating,
    feedbackReasons: JSON.stringify([
      feedbackReasons[Math.floor(Math.random() * feedbackReasons.length)]
    ]),
    feedbackText: rating === "thumbs_up" 
      ? "This candidate looks very promising for the role."
      : "Not the best fit for our current needs.",
  });
}

console.log(`💬 Creating ${demoFeedback.length} demo feedback entries...`);
try {
  for (const feedback of demoFeedback) {
    await db.insert(matchFeedback).values(feedback);
  }
  console.log("✅ Feedback created successfully\n");
} catch (error) {
  console.log("ℹ️  Feedback may already exist, continuing...\n");
}

// Generate assessment completions
const demoAssessments = [];
for (let i = 0; i < 30; i++) {
  const daysAgo = Math.floor(Math.random() * 60);
  const completedAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  
  const scores = {
    clinicalPrecision: (Math.random() * 30 + 70).toFixed(1),
    safetyCulture: (Math.random() * 30 + 70).toFixed(1),
    teamwork: (Math.random() * 30 + 70).toFixed(1),
    problemSolving: (Math.random() * 30 + 70).toFixed(1),
    communication: (Math.random() * 30 + 70).toFixed(1),
    technicalProficiency: (Math.random() * 30 + 70).toFixed(1),
    adaptability: (Math.random() * 30 + 70).toFixed(1),
    leadership: (Math.random() * 30 + 70).toFixed(1),
    continuousLearning: (Math.random() * 30 + 70).toFixed(1),
    ethicalJudgment: (Math.random() * 30 + 70).toFixed(1),
  };
  
  const overallScore = (
    (parseFloat(scores.clinicalPrecision) +
    parseFloat(scores.safetyCulture) +
    parseFloat(scores.teamwork) +
    parseFloat(scores.problemSolving) +
    parseFloat(scores.communication) +
    parseFloat(scores.technicalProficiency) +
    parseFloat(scores.adaptability) +
    parseFloat(scores.leadership) +
    parseFloat(scores.continuousLearning) +
    parseFloat(scores.ethicalJudgment)) / 10
  ).toFixed(1);
  
  demoAssessments.push({
    applicationId: Math.floor(Math.random() * 50) + 1,
    userId: Math.floor(Math.random() * 50) + 1,
    jobId: Math.floor(Math.random() * 5) + 1,
    status: "completed",
    ...scores,
    overallScore,
    completedAt,
    updatedAt: completedAt,
  });
}

console.log(`📊 Creating ${demoAssessments.length} demo assessments...`);
try {
  for (const assessment of demoAssessments) {
    await db.insert(assessments).values(assessment);
  }
  console.log("✅ Assessments created successfully\n");
} catch (error) {
  console.log("ℹ️  Assessments may already exist, continuing...\n");
}

console.log("🎉 Demo data generation complete!");
console.log("\n📈 Summary:");
console.log(`   - ${demoApplications.length} applications`);
console.log(`   - ${demoMatches.length} job matches`);
console.log(`   - ${demoFeedback.length} feedback entries`);
console.log(`   - ${demoAssessments.length} assessments`);
console.log("\n✨ Your AI analytics dashboard is now ready to showcase!");
