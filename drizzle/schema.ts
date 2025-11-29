import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "employer"]).default("user").notNull(),
  // Professional information for lead capture
  organization: varchar("organization", { length: 255 }),
  jobTitle: varchar("jobTitle", { length: 200 }),
  credentials: varchar("credentials", { length: 200 }), // e.g., "ABR, DABR, MS"
  specialty: varchar("specialty", { length: 100 }), // e.g., "Medical Physics", "Radiation Therapy"
  yearsExperience: int("yearsExperience"),
  // Profile assets
  resumeUrl: varchar("resumeUrl", { length: 500 }), // S3 URL to uploaded resume
  resumeFileName: varchar("resumeFileName", { length: 255 }), // Original filename
  resumeUploadedAt: timestamp("resumeUploadedAt"), // When resume was last uploaded
  profilePhotoUrl: varchar("profilePhotoUrl", { length: 500 }), // S3 URL to profile photo
  bio: text("bio"), // Professional bio/summary
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Companies table for employer organizations
 */
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Owner/primary contact user ID
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  industry: varchar("industry", { length: 100 }),
  website: varchar("website", { length: 255 }),
  logoUrl: varchar("logoUrl", { length: 500 }), // S3 URL to company logo
  address: text("address"),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  isVerified: int("isVerified").default(0).notNull(), // 0 = pending, 1 = verified
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

/**
 * Job postings table for career opportunities
 */
export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  employerId: int("employerId"), // Foreign key to companies table (null for admin-posted jobs)
  title: varchar("title", { length: 255 }).notNull(),
  department: varchar("department", { length: 100 }).notNull(), // e.g., "Medical Physics", "Radiation Therapy"
  location: varchar("location", { length: 255 }).notNull(),
  employmentType: mysqlEnum("employmentType", ["full-time", "part-time", "contract", "locum-tenens"]).notNull(),
  clearanceRequired: mysqlEnum("clearanceRequired", ["none", "public-trust", "secret", "top-secret"]).default("none").notNull(),
  description: text("description").notNull(),
  requirements: text("requirements").notNull(),
  benefits: text("benefits"),
  salaryRange: varchar("salaryRange", { length: 100 }),
  isActive: int("isActive").default(1).notNull(), // 1 = active, 0 = inactive
  externalJobId: varchar("externalJobId", { length: 100 }), // For imported jobs from external sources
  importSourceId: int("importSourceId"), // Foreign key to jobImportSources (null for manually posted jobs)
  postedDate: timestamp("postedDate").defaultNow().notNull(),
  closingDate: timestamp("closingDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Job = typeof jobs.$inferSelect;
export type InsertJob = typeof jobs.$inferInsert;

/**
 * Job applications submitted by candidates
 */
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  resumeUrl: varchar("resumeUrl", { length: 500 }).notNull(), // S3 URL
  resumeFileName: varchar("resumeFileName", { length: 255 }), // Original filename
  coverLetter: text("coverLetter"),
  yearsExperience: int("yearsExperience"),
  currentClearance: varchar("currentClearance", { length: 50 }),
  certifications: text("certifications"), // JSON array of certifications
  status: mysqlEnum("status", ["new", "reviewing", "interview", "offer", "rejected", "hired"]).default("new").notNull(),
  notes: text("notes"), // Admin notes
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

/**
 * Contact form submissions
 */
export const contacts = mysqlTable("contacts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  organization: varchar("organization", { length: 255 }),
  subject: varchar("subject", { length: 255 }).notNull(),
  message: text("message").notNull(),
  inquiryType: mysqlEnum("inquiryType", ["staffing", "technology", "partnership", "general"]).default("general").notNull(),
  status: mysqlEnum("status", ["new", "contacted", "resolved"]).default("new").notNull(),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
});

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = typeof contacts.$inferInsert;

/**
 * Newsletter issues published biweekly
 */
export const newsletterIssues = mysqlTable("newsletterIssues", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  issueNumber: int("issueNumber").notNull().unique(), // Sequential issue number
  publishDate: timestamp("publishDate").notNull(),
  description: text("description"), // Brief summary of the issue
  coverImageUrl: varchar("coverImageUrl", { length: 500 }),
  isPublished: int("isPublished").default(0).notNull(), // 1 = published, 0 = draft
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NewsletterIssue = typeof newsletterIssues.$inferSelect;
export type InsertNewsletterIssue = typeof newsletterIssues.$inferInsert;

/**
 * Individual articles within newsletter issues
 */
export const newsletterArticles = mysqlTable("newsletterArticles", {
  id: int("id").autoincrement().primaryKey(),
  issueId: int("issueId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  category: mysqlEnum("category", ["latest-news", "best-practices", "research", "clinical-recommendations", "technology", "case-studies", "industry-updates"]).notNull(),
  author: varchar("author", { length: 200 }),
  content: text("content").notNull(), // Markdown content
  excerpt: text("excerpt"), // Short summary for listings
  imageUrl: varchar("imageUrl", { length: 500 }),
  orderIndex: int("orderIndex").default(0).notNull(), // Display order within issue
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NewsletterArticle = typeof newsletterArticles.$inferSelect;
export type InsertNewsletterArticle = typeof newsletterArticles.$inferInsert;

/**
 * Newsletter subscribers
 */
export const newsletterSubscribers = mysqlTable("newsletterSubscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  firstName: varchar("firstName", { length: 100 }),
  lastName: varchar("lastName", { length: 100 }),
  organization: varchar("organization", { length: 255 }),
  jobTitle: varchar("jobTitle", { length: 200 }),
  isActive: int("isActive").default(1).notNull(), // 1 = subscribed, 0 = unsubscribed
  subscribedAt: timestamp("subscribedAt").defaultNow().notNull(),
  unsubscribedAt: timestamp("unsubscribedAt"),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;

/**
 * Treatment protocols table for protocol library
 */
export const protocols = mysqlTable("protocols", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  diseasesite: varchar("diseasesite", { length: 100 }).notNull(), // e.g., "Prostate", "Breast", "Lung"
  stage: varchar("stage", { length: 100 }), // e.g., "Early Stage", "Locally Advanced", "Metastatic"
  modality: varchar("modality", { length: 100 }).notNull(), // e.g., "IMRT", "SBRT", "Proton", "3D-CRT"
  intent: mysqlEnum("intent", ["definitive", "adjuvant", "neoadjuvant", "palliative"]).notNull(),
  totalDose: varchar("totalDose", { length: 50 }).notNull(), // e.g., "78 Gy"
  fractions: int("fractions").notNull(),
  dosePerFraction: varchar("dosePerFraction", { length: 50 }).notNull(), // e.g., "2 Gy"
  targetVolume: text("targetVolume"), // Description of target volumes (GTV, CTV, PTV)
  oarConstraints: text("oarConstraints"), // Organ at risk dose constraints
  technique: text("technique"), // Treatment technique details
  clinicalNotes: text("clinicalNotes"), // Additional clinical context
  references: text("references"), // Citations (NCCN, ASTRO, trials)
  isActive: int("isActive").default(1).notNull(),
  createdBy: int("createdBy").notNull(), // User ID of creator
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Protocol = typeof protocols.$inferSelect;
export type InsertProtocol = typeof protocols.$inferInsert;

/**
 * User favorites for protocols
 */
export const protocolFavorites = mysqlTable("protocolFavorites", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  protocolId: int("protocolId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProtocolFavorite = typeof protocolFavorites.$inferSelect;
export type InsertProtocolFavorite = typeof protocolFavorites.$inferInsert;

/**
 * QA checklist templates table
 */
export const qaTemplates = mysqlTable("qaTemplates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: mysqlEnum("category", ["machine-qa", "reference-dosimetry", "quality-management", "patient-specific-qa", "custom"]).notNull(),
  tgReport: varchar("tgReport", { length: 50 }), // e.g., "TG-142", "TG-51", "TG-100"
  frequency: mysqlEnum("frequency", ["daily", "weekly", "monthly", "quarterly", "annual", "as-needed"]),
  equipmentType: varchar("equipmentType", { length: 100 }), // e.g., "Linear Accelerator", "CT Simulator", "Treatment Planning System"
  manufacturer: varchar("manufacturer", { length: 100 }), // e.g., "Varian", "Elekta", "Accuray"
  description: text("description"),
  checklistItems: text("checklistItems").notNull(), // JSON array of checklist items
  tolerances: text("tolerances"), // JSON object of tolerance specifications
  references: text("references"), // Citations to TG reports, guidelines
  isActive: int("isActive").default(1).notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type QATemplate = typeof qaTemplates.$inferSelect;
export type InsertQATemplate = typeof qaTemplates.$inferInsert;

/**
 * User-generated QA checklists (instances of templates)
 */
export const qaChecklists = mysqlTable("qaChecklists", {
  id: int("id").autoincrement().primaryKey(),
  templateId: int("templateId"), // null if custom checklist
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  equipmentId: varchar("equipmentId", { length: 100 }), // e.g., "Linac 1", "TrueBeam STx"
  performedDate: timestamp("performedDate"),
  performedBy: varchar("performedBy", { length: 255 }),
  reviewedBy: varchar("reviewedBy", { length: 255 }),
  checklistData: text("checklistData").notNull(), // JSON of completed checklist with results
  notes: text("notes"),
  status: mysqlEnum("status", ["draft", "completed", "reviewed", "archived"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type QAChecklist = typeof qaChecklists.$inferSelect;
export type InsertQAChecklist = typeof qaChecklists.$inferInsert;

/**
 * Blog posts for technical articles and thought leadership
 */
export const blogPosts = mysqlTable("blogPosts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(), // Markdown content
  category: varchar("category", { length: 100 }).notNull(), // e.g., "Staffing Solutions", "Quality Assurance", "Technology"
  tags: text("tags"), // Comma-separated tags for filtering
  authorId: int("authorId").notNull(),
  authorName: varchar("authorName", { length: 200 }).notNull(),
  authorCredentials: varchar("authorCredentials", { length: 200 }), // e.g., "PhD, DABR"
  featuredImage: varchar("featuredImage", { length: 500 }),
  readTime: int("readTime").notNull(), // Estimated reading time in minutes
  viewCount: int("viewCount").default(0).notNull(),
  isPublished: int("isPublished").default(1).notNull(),
  publishedAt: timestamp("publishedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

/**
 * Admin notifications for real-time alerts
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Admin user who should receive this notification
  type: mysqlEnum("type", ["application", "contact", "system", "job"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  link: varchar("link", { length: 500 }), // Optional link to related resource
  relatedId: int("relatedId"), // ID of related entity (application, contact, etc.)
  isRead: int("isRead").default(0).notNull(), // 0 = unread, 1 = read
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Personality/behavioral assessments for job applicants
 */
export const assessments = mysqlTable("assessments", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(), // Link to job application
  userId: int("userId").notNull(), // Candidate who took the assessment
  jobId: int("jobId").notNull(), // Job they're applying for
  status: mysqlEnum("status", ["in_progress", "completed"]).default("in_progress").notNull(),
  // Dimension scores (1-5 scale)
  clinicalPrecision: decimal("clinicalPrecision", { precision: 3, scale: 2 }),
  safetyCulture: decimal("safetyCulture", { precision: 3, scale: 2 }),
  teamwork: decimal("teamwork", { precision: 3, scale: 2 }),
  stressManagement: decimal("stressManagement", { precision: 3, scale: 2 }),
  ethicalDecisionMaking: decimal("ethicalDecisionMaking", { precision: 3, scale: 2 }),
  continuousLearning: decimal("continuousLearning", { precision: 3, scale: 2 }),
  leadership: decimal("leadership", { precision: 3, scale: 2 }),
  technicalProblemSolving: decimal("technicalProblemSolving", { precision: 3, scale: 2 }),
  culturalSensitivity: decimal("culturalSensitivity", { precision: 3, scale: 2 }),
  organizationalCommitment: decimal("organizationalCommitment", { precision: 3, scale: 2 }),
  // Overall metrics
  overallScore: decimal("overallScore", { precision: 3, scale: 2 }), // Weighted average
  compatibilityScore: decimal("compatibilityScore", { precision: 5, scale: 2 }), // Compatibility with job role (0-100%)
  // Timing
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
  timeSpentMinutes: int("timeSpentMinutes"), // Total time spent on assessment
  invitationSentAt: timestamp("invitationSentAt"), // When invitation email was sent
  reminderSentAt: timestamp("reminderSentAt"), // When reminder email was sent
  expiresAt: timestamp("expiresAt"), // When assessment expires (14 days from invitation by default)
  selectedQuestions: text("selectedQuestions"), // JSON array of 60 randomly selected question IDs for this assessment
  // Social sharing
  shareToken: varchar("shareToken", { length: 64 }).unique(), // Unique token for public sharing
  isPubliclyShared: int("isPubliclyShared").default(0).notNull(), // 0 = private, 1 = public
  shareViewCount: int("shareViewCount").default(0).notNull(), // Number of times shared link was viewed
  sharedAt: timestamp("sharedAt"), // When sharing was first enabled
  // Leaderboard
  showOnLeaderboard: int("showOnLeaderboard").default(0).notNull(), // 0 = hidden, 1 = visible on leaderboard
  leaderboardDisplayName: varchar("leaderboardDisplayName", { length: 100 }), // Custom name for leaderboard (defaults to user name)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = typeof assessments.$inferInsert;

/**
 * Admin notes on candidate assessments
 */
export const assessmentNotes = mysqlTable("assessmentNotes", {
  id: int("id").autoincrement().primaryKey(),
  assessmentId: int("assessmentId").notNull(),
  adminId: int("adminId").notNull(), // User ID of admin who wrote the note
  note: text("note").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AssessmentNote = typeof assessmentNotes.$inferSelect;
export type InsertAssessmentNote = typeof assessmentNotes.$inferInsert;

/**
 * Mentions in assessment notes (@username tagging)
 */
export const assessmentNoteMentions = mysqlTable("assessmentNoteMentions", {
  id: int("id").autoincrement().primaryKey(),
  noteId: int("noteId").notNull(),
  mentionedUserId: int("mentionedUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AssessmentNoteMention = typeof assessmentNoteMentions.$inferSelect;
export type InsertAssessmentNoteMention = typeof assessmentNoteMentions.$inferInsert;

/**
 * Individual assessment responses for detailed analysis
 */
export const assessmentResponses = mysqlTable("assessmentResponses", {
  id: int("id").autoincrement().primaryKey(),
  assessmentId: int("assessmentId").notNull(),
  questionNumber: int("questionNumber").notNull(), // 1-50
  dimension: varchar("dimension", { length: 100 }).notNull(), // e.g., "Clinical Precision"
  questionText: text("questionText").notNull(), // Store full question for historical record
  selectedOption: varchar("selectedOption", { length: 1 }).notNull(), // A, B, C, D, or E
  optionText: text("optionText").notNull(), // Store selected option text
  score: decimal("score", { precision: 3, scale: 2 }).notNull(), // 1-5 based on scoring algorithm
  timeSpentSeconds: int("timeSpentSeconds"), // Time spent on this question
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AssessmentResponse = typeof assessmentResponses.$inferSelect;
export type InsertAssessmentResponse = typeof assessmentResponses.$inferInsert;

/**
 * Assessment Templates - Reusable assessment configurations for different roles
 */
export const assessmentTemplates = mysqlTable("assessmentTemplates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  role: mysqlEnum("role", ["Medical Physicist", "Dosimetrist", "Radiation Therapist", "Clinical Coordinator", "General"]).notNull(),
  questionIds: text("questionIds").notNull(), // JSON array of question IDs (1-50)
  isActive: int("isActive").default(1).notNull(), // 1 = active, 0 = inactive
  usageCount: int("usageCount").default(0).notNull(), // Track how many times template has been used
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AssessmentTemplate = typeof assessmentTemplates.$inferSelect;
export type InsertAssessmentTemplate = typeof assessmentTemplates.$inferInsert;

/**
 * Work History - Detailed employment history extracted from resumes
 */
export const workHistory = mysqlTable("workHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  company: varchar("company", { length: 255 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  startDate: varchar("startDate", { length: 50 }), // Store as string (e.g., "Jan 2020" or "2020")
  endDate: varchar("endDate", { length: 50 }), // "Present" or "Dec 2023"
  description: text("description"), // Job responsibilities and achievements
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WorkHistory = typeof workHistory.$inferSelect;
export type InsertWorkHistory = typeof workHistory.$inferInsert;

/**
 * Skills - Professional skills and competencies extracted from resumes
 */
export const skills = mysqlTable("skills", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  skillName: varchar("skillName", { length: 200 }).notNull(),
  category: varchar("category", { length: 100 }), // e.g., "Technical", "Clinical", "Software"
  proficiencyLevel: varchar("proficiencyLevel", { length: 50 }), // e.g., "Expert", "Advanced", "Intermediate"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Skill = typeof skills.$inferSelect;
export type InsertSkill = typeof skills.$inferInsert;

/**
 * Education - Educational background extracted from resumes
 */
export const education = mysqlTable("education", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  institution: varchar("institution", { length: 255 }).notNull(),
  degree: varchar("degree", { length: 200 }).notNull(), // e.g., "MS in Medical Physics"
  field: varchar("field", { length: 200 }), // Field of study
  graduationYear: varchar("graduationYear", { length: 10 }), // e.g., "2015"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Education = typeof education.$inferSelect;
export type InsertEducation = typeof education.$inferInsert;

/**
 * Job Matches - AI-powered candidate-to-job matching scores and insights
 */
export const jobMatches = mysqlTable("jobMatches", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(), // Foreign key to jobs table
  userId: int("userId").notNull(), // Foreign key to users table
  matchScore: decimal("matchScore", { precision: 5, scale: 2 }).notNull(), // 0-100 score
  skillsScore: decimal("skillsScore", { precision: 5, scale: 2 }), // Skills match component
  experienceScore: decimal("experienceScore", { precision: 5, scale: 2 }), // Experience match component
  educationScore: decimal("educationScore", { precision: 5, scale: 2 }), // Education match component
  matchReasons: text("matchReasons"), // JSON array of match insights
  preferenceMatches: text("preferenceMatches"), // JSON object with department, location, employmentType boolean flags
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobMatch = typeof jobMatches.$inferSelect;
export type InsertJobMatch = typeof jobMatches.$inferInsert;

/**
 * Email Preferences - User preferences for email notifications
 */
export const emailPreferences = mysqlTable("emailPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // One preference record per user
  weeklyDigest: int("weeklyDigest").default(1).notNull(), // 1 = enabled, 0 = disabled
  instantAlerts: int("instantAlerts").default(1).notNull(), // 1 = enabled, 0 = disabled
  minMatchScore: int("minMatchScore").default(80).notNull(), // Minimum match score for notifications (0-100)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailPreferences = typeof emailPreferences.$inferSelect;
export type InsertEmailPreferences = typeof emailPreferences.$inferInsert;

/**
 * Notification Log - Track sent email notifications to prevent duplicates
 */
export const notificationLog = mysqlTable("notificationLog", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["weekly_digest", "admin_alert", "instant_match"]).notNull(),
  jobIds: text("jobIds"), // JSON array of job IDs included in notification
  sentAt: timestamp("sentAt").defaultNow().notNull(),
});

export type NotificationLog = typeof notificationLog.$inferSelect;
export type InsertNotificationLog = typeof notificationLog.$inferInsert;

/**
 * Email Click Tracking - Track when users click on job links in emails
 */
export const emailClicks = mysqlTable("emailClicks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // User who clicked
  jobId: int("jobId").notNull(), // Job that was clicked
  emailType: varchar("emailType", { length: 50 }).notNull(), // 'weekly_digest', 'admin_alert', 'instant_match'
  trackingId: varchar("trackingId", { length: 64 }).notNull().unique(), // Unique tracking identifier
  clickedAt: timestamp("clickedAt").defaultNow().notNull(),
});

export type EmailClick = typeof emailClicks.$inferSelect;
export type InsertEmailClick = typeof emailClicks.$inferInsert;

/**
 * User Preferences - Learned preferences from click behavior
 */
export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // One preference record per user
  preferredDepartments: text("preferredDepartments"), // JSON array of preferred departments
  preferredLocations: text("preferredLocations"), // JSON array of preferred locations
  preferredEmploymentTypes: text("preferredEmploymentTypes"), // JSON array of preferred employment types
  clickedJobIds: text("clickedJobIds"), // JSON array of job IDs user clicked
  skippedJobIds: text("skippedJobIds"), // JSON array of job IDs user skipped (shown but not clicked)
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;

/**
 * Matching Weights - Personalized scoring weights per user
 */
export const matchingWeights = mysqlTable("matchingWeights", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // One weight record per user
  skillsWeight: decimal("skillsWeight", { precision: 3, scale: 2 }).default("0.40").notNull(), // Default 40%
  experienceWeight: decimal("experienceWeight", { precision: 3, scale: 2 }).default("0.35").notNull(), // Default 35%
  educationWeight: decimal("educationWeight", { precision: 3, scale: 2 }).default("0.25").notNull(), // Default 25%
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MatchingWeights = typeof matchingWeights.$inferSelect;
export type InsertMatchingWeights = typeof matchingWeights.$inferInsert;


/**
 * Match Feedback - User ratings and feedback on job match relevance
 */
export const matchFeedback = mysqlTable("matchFeedback", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Foreign key to users table
  jobId: int("jobId").notNull(), // Foreign key to jobs table
  matchId: int("matchId").notNull(), // Foreign key to jobMatches table
  rating: mysqlEnum("rating", ["thumbs_up", "thumbs_down"]).notNull(), // Quick feedback
  feedbackReasons: text("feedbackReasons"), // JSON array of reason strings
  feedbackText: text("feedbackText"), // Optional detailed comment
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MatchFeedback = typeof matchFeedback.$inferSelect;
export type InsertMatchFeedback = typeof matchFeedback.$inferInsert;


/**
 * Saved Candidate Comparisons - Allows employers to save and revisit candidate comparisons
 */
export const savedComparisons = mysqlTable("savedComparisons", {
  id: int("id").autoincrement().primaryKey(),
  employerId: int("employerId").notNull(), // Foreign key to companies table
  name: varchar("name", { length: 255 }).notNull(), // User-defined name for the comparison
  candidateIds: text("candidateIds").notNull(), // JSON array of application IDs
  comparisonData: text("comparisonData").notNull(), // JSON snapshot of comparison data
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SavedComparison = typeof savedComparisons.$inferSelect;
export type InsertSavedComparison = typeof savedComparisons.$inferInsert;


/**
 * Shared Comparisons - Shareable links for candidate comparisons with optional password protection
 */
export const sharedComparisons = mysqlTable("sharedComparisons", {
  id: int("id").autoincrement().primaryKey(),
  comparisonId: int("comparisonId").notNull(), // Foreign key to savedComparisons
  shareToken: varchar("shareToken", { length: 64 }).notNull().unique(), // Unique token for sharing
  passwordHash: varchar("passwordHash", { length: 255 }), // Optional bcrypt hash for password protection
  expiresAt: timestamp("expiresAt"), // Optional expiration date
  viewCount: int("viewCount").default(0).notNull(), // Track number of views
  maxViews: int("maxViews"), // Optional view limit
  isActive: int("isActive").default(1).notNull(), // 1 = active, 0 = revoked
  createdBy: int("createdBy").notNull(), // User ID who created the share
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SharedComparison = typeof sharedComparisons.$inferSelect;
export type InsertSharedComparison = typeof sharedComparisons.$inferInsert;

/**
 * Comparison Notes - Timestamped notes for saved comparisons
 */
export const comparisonNotes = mysqlTable("comparisonNotes", {
  id: int("id").autoincrement().primaryKey(),
  comparisonId: int("comparisonId").notNull(), // Foreign key to savedComparisons
  userId: int("userId").notNull(), // Author of the note
  content: text("content").notNull(), // Note content
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ComparisonNote = typeof comparisonNotes.$inferSelect;
export type InsertComparisonNote = typeof comparisonNotes.$inferInsert;

/**
 * Comparison Templates - Reusable evaluation criteria with weighted scoring
 */
export const comparisonTemplates = mysqlTable("comparisonTemplates", {
  id: int("id").autoincrement().primaryKey(),
  employerId: int("employerId").notNull(), // Foreign key to companies table
  name: varchar("name", { length: 255 }).notNull(), // Template name
  description: text("description"), // Optional description
  criteria: text("criteria").notNull(), // JSON: [{ name, weight, description }]
  isDefault: int("isDefault").default(0).notNull(), // 1 = default template for this employer
  usageCount: int("usageCount").default(0).notNull(), // Track how many times used
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ComparisonTemplate = typeof comparisonTemplates.$inferSelect;
export type InsertComparisonTemplate = typeof comparisonTemplates.$inferInsert;

/**
 * Shared Templates Marketplace - Published templates for community sharing
 */
export const sharedTemplates = mysqlTable("sharedTemplates", {
  id: int("id").autoincrement().primaryKey(),
  originalTemplateId: int("originalTemplateId").notNull(), // Reference to source template
  publishedBy: int("publishedBy").notNull(), // Company ID (anonymized in display)
  name: varchar("name", { length: 255 }).notNull(), // Template name
  description: text("description"), // Template description
  category: varchar("category", { length: 100 }).notNull(), // e.g., "Engineering", "Healthcare", "Sales"
  industry: varchar("industry", { length: 100 }), // e.g., "Technology", "Medical", "Finance"
  criteria: text("criteria").notNull(), // JSON: [{ name, weight, description }]
  importCount: int("importCount").default(0).notNull(), // Number of times imported
  averageRating: decimal("averageRating", { precision: 3, scale: 2 }).default("0.00"), // Average rating (0-5)
  ratingCount: int("ratingCount").default(0).notNull(), // Number of ratings
  isActive: int("isActive").default(1).notNull(), // 1 = active, 0 = removed
  isFeatured: int("isFeatured").default(0).notNull(), // 1 = featured template
  publishedAt: timestamp("publishedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SharedTemplate = typeof sharedTemplates.$inferSelect;
export type InsertSharedTemplate = typeof sharedTemplates.$inferInsert;

/**
 * Template Ratings - User ratings and reviews for shared templates
 */
export const templateRatings = mysqlTable("templateRatings", {
  id: int("id").autoincrement().primaryKey(),
  sharedTemplateId: int("sharedTemplateId").notNull(), // Foreign key to sharedTemplates
  userId: int("userId").notNull(), // User who rated
  rating: int("rating").notNull(), // 1-5 stars
  review: text("review"), // Optional written review
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TemplateRating = typeof templateRatings.$inferSelect;
export type InsertTemplateRating = typeof templateRatings.$inferInsert;

/**
 * Template Imports - Track which templates users have imported
 */
export const templateImports = mysqlTable("templateImports", {
  id: int("id").autoincrement().primaryKey(),
  sharedTemplateId: int("sharedTemplateId").notNull(), // Foreign key to sharedTemplates
  importedBy: int("importedBy").notNull(), // Company ID that imported
  localTemplateId: int("localTemplateId").notNull(), // New template ID in user's library
  importedAt: timestamp("importedAt").defaultNow().notNull(),
});

export type TemplateImport = typeof templateImports.$inferSelect;
export type InsertTemplateImport = typeof templateImports.$inferInsert;


/**
 * Job Import Sources - External job board configurations
 */
export const jobImportSources = mysqlTable("jobImportSources", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(), // e.g., "Indeed API", "LinkedIn Jobs"
  source: varchar("source", { length: 100 }).notNull(), // e.g., "indeed", "linkedin", "custom"
  apiKey: text("apiKey"), // Encrypted API key
  apiSecret: text("apiSecret"), // Encrypted API secret
  config: text("config"), // JSON: source-specific configuration (filters, location, etc.)
  syncFrequency: int("syncFrequency").default(24).notNull(), // Hours between syncs
  isActive: int("isActive").default(1).notNull(), // 1 = active, 0 = paused
  lastSyncAt: timestamp("lastSyncAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobImportSource = typeof jobImportSources.$inferSelect;
export type InsertJobImportSource = typeof jobImportSources.$inferInsert;

/**
 * Job Import Logs - History of sync operations
 */
export const jobImportLogs = mysqlTable("jobImportLogs", {
  id: int("id").autoincrement().primaryKey(),
  sourceId: int("sourceId").notNull(), // Foreign key to jobImportSources
  status: varchar("status", { length: 50 }).notNull(), // "success", "partial", "failed"
  jobsFound: int("jobsFound").default(0).notNull(), // Total jobs from API
  jobsImported: int("jobsImported").default(0).notNull(), // New jobs created
  jobsUpdated: int("jobsUpdated").default(0).notNull(), // Existing jobs updated
  jobsSkipped: int("jobsSkipped").default(0).notNull(), // Duplicates skipped
  errorMessage: text("errorMessage"), // Error details if failed
  syncStartedAt: timestamp("syncStartedAt").notNull(),
  syncCompletedAt: timestamp("syncCompletedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type JobImportLog = typeof jobImportLogs.$inferSelect;
export type InsertJobImportLog = typeof jobImportLogs.$inferInsert;


/**
 * Job Mapping Rules - Transform imported job data to internal taxonomy
 */
export const jobMappingRules = mysqlTable("jobMappingRules", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(), // Rule name for identification
  ruleType: varchar("ruleType", { length: 50 }).notNull(), // "title", "department", "location", "clearance"
  pattern: text("pattern").notNull(), // Regex or exact match pattern
  replacement: text("replacement").notNull(), // Replacement value
  priority: int("priority").default(0).notNull(), // Higher priority rules run first
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobMappingRule = typeof jobMappingRules.$inferSelect;
export type InsertJobMappingRule = typeof jobMappingRules.$inferInsert;

/**
 * Import Analytics - Aggregated metrics for import performance tracking
 */
export const importAnalytics = mysqlTable("importAnalytics", {
  id: int("id").autoincrement().primaryKey(),
  sourceId: int("sourceId").notNull(), // Foreign key to jobImportSources
  date: timestamp("date").notNull(), // Date of the metric (daily aggregation)
  jobsImported: int("jobsImported").default(0).notNull(),
  jobsUpdated: int("jobsUpdated").default(0).notNull(),
  jobsSkipped: int("jobsSkipped").default(0).notNull(),
  duplicatesDetected: int("duplicatesDetected").default(0).notNull(),
  syncSuccessCount: int("syncSuccessCount").default(0).notNull(),
  syncFailureCount: int("syncFailureCount").default(0).notNull(),
  rulesAppliedCount: int("rulesAppliedCount").default(0).notNull(), // Total mapping rules applied
  avgSyncDurationMs: int("avgSyncDurationMs").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ImportAnalytics = typeof importAnalytics.$inferSelect;
export type InsertImportAnalytics = typeof importAnalytics.$inferInsert;

/**
 * Job Import Templates - Pre-configured settings for popular job boards
 */
export const jobImportTemplates = mysqlTable("jobImportTemplates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(), // e.g., "Indeed Healthcare", "LinkedIn Medical"
  description: text("description"),
  source: varchar("source", { length: 100 }).notNull(), // "indeed", "linkedin", "custom"
  config: text("config").notNull(), // JSON: pre-configured filters and settings
  syncFrequency: int("syncFrequency").default(24).notNull(),
  isPopular: int("isPopular").default(0).notNull(), // Featured templates
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type JobImportTemplate = typeof jobImportTemplates.$inferSelect;
export type InsertJobImportTemplate = typeof jobImportTemplates.$inferInsert;
