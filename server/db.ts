import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, savedComparisons, InsertSavedComparison, sharedComparisons, InsertSharedComparison, comparisonNotes, InsertComparisonNote, comparisonTemplates, InsertComparisonTemplate, sharedTemplates, InsertSharedTemplate, templateRatings, InsertTemplateRating, templateImports, InsertTemplateImport, jobs, applications, contacts, InsertJob, InsertApplication, InsertContact, protocols, protocolFavorites, InsertProtocol, InsertProtocolFavorite, blogPosts, InsertBlogPost, notifications, InsertNotification, companies, InsertCompany } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateUser(userId: number, updates: Partial<InsertUser>): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update user: database not available");
    return;
  }

  try {
    await db.update(users).set(updates).where(eq(users.id, userId));
  } catch (error) {
    console.error("[Database] Failed to update user:", error);
    throw error;
  }
}

// Job-related queries
export async function getAllActiveJobs() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(jobs).where(eq(jobs.isActive, 1)).orderBy(desc(jobs.postedDate));
}

export async function getAllJobs() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(jobs).orderBy(desc(jobs.postedDate));
}

export async function getJobById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createJob(job: InsertJob): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(jobs).values(job);
  return Number(result[0].insertId);
}

export async function updateJob(id: number, updates: Partial<InsertJob>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(jobs).set(updates).where(eq(jobs.id, id));
}

export async function deleteJob(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Soft delete by setting isActive to 0
  await db.update(jobs).set({ isActive: 0 }).where(eq(jobs.id, id));
}

// Application-related queries
export async function createApplication(application: InsertApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(applications).values(application);
  const applicationId = Number((result as any)[0].insertId);
  return { applicationId };
}

export async function getApplicationsByJobId(jobId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(applications).where(eq(applications.jobId, jobId)).orderBy(desc(applications.submittedAt));
}

export async function getAllApplications() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(applications).orderBy(desc(applications.submittedAt));
}

export async function updateApplicationStatus(id: number, status: "new" | "reviewing" | "interview" | "offer" | "rejected" | "hired", notes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updates: any = { status };
  if (notes !== undefined) {
    updates.notes = notes;
  }
  
  await db.update(applications).set(updates).where(eq(applications.id, id));
}

// Contact-related queries
export async function createContact(contact: InsertContact) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(contacts).values(contact);
  return result;
}

export async function getAllContacts() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(contacts).orderBy(desc(contacts.submittedAt));
}

export async function updateContactStatus(id: number, status: "new" | "contacted" | "resolved") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(contacts).set({ status }).where(eq(contacts.id, id));
}


// Newsletter-related queries
export async function getAllPublishedNewsletterIssues() {
  const db = await getDb();
  if (!db) return [];
  
  const { newsletterIssues } = await import("../drizzle/schema");
  return await db.select().from(newsletterIssues).where(eq(newsletterIssues.isPublished, 1)).orderBy(desc(newsletterIssues.publishDate));
}

export async function getNewsletterIssueById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { newsletterIssues } = await import("../drizzle/schema");
  const result = await db.select().from(newsletterIssues).where(eq(newsletterIssues.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getNewsletterArticlesByIssueId(issueId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { newsletterArticles } = await import("../drizzle/schema");
  const { asc } = await import("drizzle-orm");
  return await db.select().from(newsletterArticles).where(eq(newsletterArticles.issueId, issueId)).orderBy(asc(newsletterArticles.orderIndex));
}

export async function createNewsletterSubscriber(email: string, firstName?: string, lastName?: string, organization?: string, jobTitle?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { newsletterSubscribers } = await import("../drizzle/schema");
  
  const subscriber = {
    email,
    firstName,
    lastName,
    organization,
    jobTitle,
  };
  
  const result = await db.insert(newsletterSubscribers).values(subscriber).onDuplicateKeyUpdate({
    set: { isActive: 1, subscribedAt: new Date() },
  });
  
  return result;
}

export async function getAllNewsletterSubscribers() {
  const db = await getDb();
  if (!db) return [];
  
  const { newsletterSubscribers } = await import("../drizzle/schema");
  return await db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.subscribedAt));
}


// ============================================================================
// Protocol Library Functions
// ============================================================================

export async function getAllProtocols() {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(protocols)
    .where(eq(protocols.isActive, 1))
    .orderBy(desc(protocols.createdAt));
  
  return result;
}

export async function getProtocolById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(protocols)
    .where(and(eq(protocols.id, id), eq(protocols.isActive, 1)))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function createProtocol(protocol: InsertProtocol) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(protocols).values(protocol);
}

export async function updateProtocol(id: number, updates: Partial<InsertProtocol>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(protocols)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(protocols.id, id));
}

export async function deleteProtocol(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Soft delete
  await db
    .update(protocols)
    .set({ isActive: 0 })
    .where(eq(protocols.id, id));
}

export async function getUserFavoriteProtocols(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({
      protocol: protocols,
      favoriteId: protocolFavorites.id,
    })
    .from(protocolFavorites)
    .innerJoin(protocols, eq(protocolFavorites.protocolId, protocols.id))
    .where(and(
      eq(protocolFavorites.userId, userId),
      eq(protocols.isActive, 1)
    ))
    .orderBy(desc(protocolFavorites.createdAt));
  
  return result.map(r => ({ ...r.protocol, favoriteId: r.favoriteId }));
}

export async function addProtocolFavorite(userId: number, protocolId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(protocolFavorites).values({ userId, protocolId });
}

export async function removeProtocolFavorite(userId: number, protocolId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .delete(protocolFavorites)
    .where(and(
      eq(protocolFavorites.userId, userId),
      eq(protocolFavorites.protocolId, protocolId)
    ));
}

export async function isProtocolFavorited(userId: number, protocolId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db
    .select()
    .from(protocolFavorites)
    .where(and(
      eq(protocolFavorites.userId, userId),
      eq(protocolFavorites.protocolId, protocolId)
    ))
    .limit(1);
  
  return result.length > 0;
}

// ============================================================================
// Admin Statistics Functions
// ============================================================================

export async function countActiveJobs(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(jobs)
    .where(eq(jobs.isActive, 1));
  
  return result[0]?.count ?? 0;
}

export async function countPendingApplications(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(applications)
    .where(eq(applications.status, 'new'));
  
  return result[0]?.count ?? 0;
}

export async function countUnreadContacts(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(contacts)
    .where(eq(contacts.status, 'new'));
  
  return result[0]?.count ?? 0;
}

export async function countNewsletterSubscribers(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const { newsletterSubscribers } = await import("../drizzle/schema");
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.isActive, 1));
  
  return result[0]?.count ?? 0;
}

// ============================================================================
// Blog Functions
// ============================================================================

export async function getAllPublishedBlogPosts() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(blogPosts)
    .where(eq(blogPosts.isPublished, 1))
    .orderBy(desc(blogPosts.publishedAt));
}

export async function getBlogPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.isPublished, 1)))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function getBlogPostsByCategory(category: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(blogPosts)
    .where(and(eq(blogPosts.category, category), eq(blogPosts.isPublished, 1)))
    .orderBy(desc(blogPosts.publishedAt));
}

export async function searchBlogPosts(query: string) {
  const db = await getDb();
  if (!db) return [];
  
  const searchPattern = `%${query}%`;
  return await db.select().from(blogPosts)
    .where(and(
      eq(blogPosts.isPublished, 1),
      sql`(${blogPosts.title} LIKE ${searchPattern} OR ${blogPosts.excerpt} LIKE ${searchPattern} OR ${blogPosts.tags} LIKE ${searchPattern})`
    ))
    .orderBy(desc(blogPosts.publishedAt));
}

export async function createBlogPost(post: InsertBlogPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(blogPosts).values(post);
}

export async function incrementBlogPostViews(slug: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(blogPosts)
    .set({ viewCount: sql`${blogPosts.viewCount} + 1` })
    .where(eq(blogPosts.slug, slug));
}

export async function getRelatedBlogPosts(currentSlug: string, category: string, limit: number = 3) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(blogPosts)
    .where(and(
      eq(blogPosts.category, category),
      eq(blogPosts.isPublished, 1),
      sql`${blogPosts.slug} != ${currentSlug}`
    ))
    .orderBy(desc(blogPosts.publishedAt))
    .limit(limit);
}

export async function getBlogPostById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(blogPosts)
    .where(eq(blogPosts.id, id))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllBlogPosts() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(blogPosts)
    .orderBy(desc(blogPosts.publishedAt));
}

export async function updateBlogPost(id: number, updates: Partial<InsertBlogPost>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(blogPosts).set(updates).where(eq(blogPosts.id, id));
}

export async function deleteBlogPost(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
}

// ============================================================================
// Notifications
// ============================================================================

export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(notifications).values(notification);
  return result;
}

export async function getNotificationsForUser(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db.select({ count: sql<number>`count(*)` })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, 0)));
  
  return result[0]?.count || 0;
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(notifications)
    .set({ isRead: 1 })
    .where(eq(notifications.id, notificationId));
}

export async function markAllNotificationsAsRead(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(notifications)
    .set({ isRead: 1 })
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, 0)));
}

export async function deleteNotification(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(notifications).where(eq(notifications.id, notificationId));
}

export async function getAdminUsers() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(users).where(eq(users.role, 'admin'));
}

// Company-related queries
export async function createCompany(company: InsertCompany) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(companies).values(company);
  return result;
}

export async function getCompanyByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(companies).where(eq(companies.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCompanyById(companyId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateCompany(companyId: number, updates: Partial<InsertCompany>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(companies).set(updates).where(eq(companies.id, companyId));
}

export async function getJobsByEmployerId(employerId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(jobs)
    .where(eq(jobs.employerId, employerId))
    .orderBy(desc(jobs.postedDate));
}

export async function getApplicationsByEmployerId(employerId: number) {
  const db = await getDb();
  if (!db) return [];
  
  // Get all jobs for this employer
  const employerJobs = await db.select().from(jobs).where(eq(jobs.employerId, employerId));
  const jobIds = employerJobs.map(job => job.id);
  
  if (jobIds.length === 0) return [];
  
  // Get applications for these jobs
  const result = await db.select({
    application: applications,
    job: jobs,
  })
    .from(applications)
    .leftJoin(jobs, eq(applications.jobId, jobs.id))
    .where(sql`${applications.jobId} IN (${sql.join(jobIds.map(id => sql`${id}`), sql`, `)})`)
    .orderBy(desc(applications.submittedAt));
  
  return result;
}


// Saved Comparisons
export async function createSavedComparison(data: InsertSavedComparison) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(savedComparisons).values(data);
  return result;
}

export async function getSavedComparisonsByEmployerId(employerId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(savedComparisons)
    .where(eq(savedComparisons.employerId, employerId))
    .orderBy(desc(savedComparisons.createdAt));
}

export async function getSavedComparisonById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(savedComparisons)
    .where(eq(savedComparisons.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateSavedComparison(id: number, updates: Partial<InsertSavedComparison>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(savedComparisons).set(updates).where(eq(savedComparisons.id, id));
}

export async function deleteSavedComparison(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(savedComparisons).where(eq(savedComparisons.id, id));
}


// Shared Comparisons
export async function createSharedComparison(data: InsertSharedComparison) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(sharedComparisons).values(data);
  return result;
}

export async function getSharedComparisonByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(sharedComparisons)
    .where(eq(sharedComparisons.shareToken, token))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSharedComparisonsByComparisonId(comparisonId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(sharedComparisons)
    .where(eq(sharedComparisons.comparisonId, comparisonId))
    .orderBy(desc(sharedComparisons.createdAt));
}

export async function incrementShareViewCount(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(sharedComparisons)
    .set({ viewCount: sql`${sharedComparisons.viewCount} + 1` })
    .where(eq(sharedComparisons.id, id));
}

export async function revokeSharedComparison(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(sharedComparisons)
    .set({ isActive: 0 })
    .where(eq(sharedComparisons.id, id));
}

// Comparison Notes
export async function createComparisonNote(data: InsertComparisonNote) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(comparisonNotes).values(data);
  return result;
}

export async function getComparisonNotes(comparisonId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select({
    note: comparisonNotes,
    user: users,
  })
    .from(comparisonNotes)
    .leftJoin(users, eq(comparisonNotes.userId, users.id))
    .where(eq(comparisonNotes.comparisonId, comparisonId))
    .orderBy(desc(comparisonNotes.createdAt));
}

export async function updateComparisonNote(id: number, content: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(comparisonNotes)
    .set({ content, updatedAt: new Date() })
    .where(eq(comparisonNotes.id, id));
}

export async function deleteComparisonNote(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(comparisonNotes).where(eq(comparisonNotes.id, id));
}


// ============================================================================
// Comparison Templates
// ============================================================================

export async function createComparisonTemplate(template: {
  employerId: number;
  name: string;
  description?: string;
  criteria: string; // JSON string
  isDefault?: number;
}) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  const { comparisonTemplates } = await import("../drizzle/schema");
  
  // If setting as default, unset other defaults for this employer
  if (template.isDefault === 1) {
    await database
      .update(comparisonTemplates)
      .set({ isDefault: 0 })
      .where(eq(comparisonTemplates.employerId, template.employerId));
  }
  
  const result = await database.insert(comparisonTemplates).values(template);
  return result;
}

export async function getComparisonTemplatesByEmployerId(employerId: number) {
  const database = await getDb();
  if (!database) return [];
  
  const { comparisonTemplates } = await import("../drizzle/schema");
  return await database
    .select()
    .from(comparisonTemplates)
    .where(eq(comparisonTemplates.employerId, employerId))
    .orderBy(desc(comparisonTemplates.isDefault), desc(comparisonTemplates.usageCount));
}

export async function getComparisonTemplateById(id: number) {
  const database = await getDb();
  if (!database) return undefined;
  
  const { comparisonTemplates } = await import("../drizzle/schema");
  const result = await database
    .select()
    .from(comparisonTemplates)
    .where(eq(comparisonTemplates.id, id))
    .limit(1);
  
  return result[0];
}

export async function updateComparisonTemplate(
  id: number,
  updates: {
    name?: string;
    description?: string;
    criteria?: string;
    isDefault?: number;
  }
) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  const { comparisonTemplates } = await import("../drizzle/schema");
  
  // If setting as default, get template to find employerId
  if (updates.isDefault === 1) {
    const template = await getComparisonTemplateById(id);
    if (template) {
      await database
        .update(comparisonTemplates)
        .set({ isDefault: 0 })
        .where(eq(comparisonTemplates.employerId, template.employerId));
    }
  }
  
  await database
    .update(comparisonTemplates)
    .set(updates)
    .where(eq(comparisonTemplates.id, id));
}

export async function deleteComparisonTemplate(id: number) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  const { comparisonTemplates } = await import("../drizzle/schema");
  await database.delete(comparisonTemplates).where(eq(comparisonTemplates.id, id));
}

export async function incrementTemplateUsageCount(id: number) {
  const database = await getDb();
  if (!database) return;
  
  const { comparisonTemplates } = await import("../drizzle/schema");
  const template = await getComparisonTemplateById(id);
  if (template) {
    await database
      .update(comparisonTemplates)
      .set({ usageCount: (template.usageCount || 0) + 1 })
      .where(eq(comparisonTemplates.id, id));
  }
}

export async function getDefaultTemplate(employerId: number) {
  const database = await getDb();
  if (!database) return undefined;
  
  const { comparisonTemplates } = await import("../drizzle/schema");
  const result = await database
    .select()
    .from(comparisonTemplates)
    .where(
      and(
        eq(comparisonTemplates.employerId, employerId),
        eq(comparisonTemplates.isDefault, 1)
      )
    )
    .limit(1);
  
  return result[0];
}


// ============================================================================
// Template Marketplace
// ============================================================================

export async function publishTemplateToMarketplace(data: {
  originalTemplateId: number;
  publishedBy: number;
  name: string;
  description?: string;
  category: string;
  industry?: string;
  criteria: string;
}) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  const { sharedTemplates } = await import("../drizzle/schema");
  const result = await database.insert(sharedTemplates).values(data);
  return result;
}

export async function getMarketplaceTemplates(filters?: {
  category?: string;
  industry?: string;
  search?: string;
  sortBy?: "popular" | "recent" | "rating";
}) {
  const database = await getDb();
  if (!database) return [];
  
  const { sharedTemplates } = await import("../drizzle/schema");
  
  // Execute query with appropriate sorting
  let results;
  if (filters?.sortBy === "popular") {
    results = await database
      .select()
      .from(sharedTemplates)
      .where(eq(sharedTemplates.isActive, 1))
      .orderBy(desc(sharedTemplates.importCount));
  } else if (filters?.sortBy === "rating") {
    results = await database
      .select()
      .from(sharedTemplates)
      .where(eq(sharedTemplates.isActive, 1))
      .orderBy(desc(sharedTemplates.averageRating));
  } else {
    results = await database
      .select()
      .from(sharedTemplates)
      .where(eq(sharedTemplates.isActive, 1))
      .orderBy(desc(sharedTemplates.publishedAt));
  }
  
  // Apply client-side filters (category, industry, search)
  let filtered = results;
  
  if (filters?.category) {
    filtered = filtered.filter(t => t.category === filters.category);
  }
  
  if (filters?.industry) {
    filtered = filtered.filter(t => t.industry === filters.industry);
  }
  
  if (filters?.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(t =>
      t.name.toLowerCase().includes(searchLower) ||
      (t.description && t.description.toLowerCase().includes(searchLower))
    );
  }
  
  return filtered;
}

export async function getSharedTemplateById(id: number) {
  const database = await getDb();
  if (!database) return undefined;
  
  const { sharedTemplates } = await import("../drizzle/schema");
  const result = await database
    .select()
    .from(sharedTemplates)
    .where(eq(sharedTemplates.id, id))
    .limit(1);
  
  return result[0];
}

export async function incrementTemplateImportCount(id: number) {
  const database = await getDb();
  if (!database) return;
  
  const { sharedTemplates } = await import("../drizzle/schema");
  const template = await getSharedTemplateById(id);
  if (template) {
    await database
      .update(sharedTemplates)
      .set({ importCount: (template.importCount || 0) + 1 })
      .where(eq(sharedTemplates.id, id));
  }
}

export async function recordTemplateImport(data: {
  sharedTemplateId: number;
  importedBy: number;
  localTemplateId: number;
}) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  const { templateImports } = await import("../drizzle/schema");
  await database.insert(templateImports).values(data);
  await incrementTemplateImportCount(data.sharedTemplateId);
}

export async function hasImportedTemplate(sharedTemplateId: number, companyId: number) {
  const database = await getDb();
  if (!database) return false;
  
  const { templateImports } = await import("../drizzle/schema");
  const result = await database
    .select()
    .from(templateImports)
    .where(
      and(
        eq(templateImports.sharedTemplateId, sharedTemplateId),
        eq(templateImports.importedBy, companyId)
      )
    )
    .limit(1);
  
  return result.length > 0;
}

export async function addTemplateRating(data: {
  sharedTemplateId: number;
  userId: number;
  rating: number;
  review?: string;
}) {
  const database = await getDb();
  if (!database) throw new Error("Database not available");
  
  const { templateRatings, sharedTemplates } = await import("../drizzle/schema");
  
  // Check if user already rated
  const existing = await database
    .select()
    .from(templateRatings)
    .where(
      and(
        eq(templateRatings.sharedTemplateId, data.sharedTemplateId),
        eq(templateRatings.userId, data.userId)
      )
    )
    .limit(1);
  
  if (existing.length > 0) {
    // Update existing rating
    await database
      .update(templateRatings)
      .set({ rating: data.rating, review: data.review })
      .where(eq(templateRatings.id, existing[0].id));
  } else {
    // Insert new rating
    await database.insert(templateRatings).values(data);
  }
  
  // Recalculate average rating
  const allRatings = await database
    .select()
    .from(templateRatings)
    .where(eq(templateRatings.sharedTemplateId, data.sharedTemplateId));
  
  const avgRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
  
  await database
    .update(sharedTemplates)
    .set({
      averageRating: avgRating.toFixed(2),
      ratingCount: allRatings.length,
    })
    .where(eq(sharedTemplates.id, data.sharedTemplateId));
}

export async function getTemplateRatings(sharedTemplateId: number) {
  const database = await getDb();
  if (!database) return [];
  
  const { templateRatings } = await import("../drizzle/schema");
  return await database
    .select()
    .from(templateRatings)
    .where(eq(templateRatings.sharedTemplateId, sharedTemplateId))
    .orderBy(desc(templateRatings.createdAt));
}

export async function getUserRatingForTemplate(sharedTemplateId: number, userId: number) {
  const database = await getDb();
  if (!database) return undefined;
  
  const { templateRatings } = await import("../drizzle/schema");
  const result = await database
    .select()
    .from(templateRatings)
    .where(
      and(
        eq(templateRatings.sharedTemplateId, sharedTemplateId),
        eq(templateRatings.userId, userId)
      )
    )
    .limit(1);
  
  return result[0];
}

export async function getFeaturedTemplates(limit: number = 6) {
  const database = await getDb();
  if (!database) return [];
  
  const { sharedTemplates } = await import("../drizzle/schema");
  return await database
    .select()
    .from(sharedTemplates)
    .where(
      and(
        eq(sharedTemplates.isActive, 1),
        eq(sharedTemplates.isFeatured, 1)
      )
    )
    .orderBy(desc(sharedTemplates.averageRating))
    .limit(limit);
}


// ============================================
// Job Import Sources
// ============================================

export async function createJobImportSource(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { jobImportSources } = await import("../drizzle/schema");
  const result = await db.insert(jobImportSources).values(data);
  return Number((result as any)[0].insertId);
}

export async function getJobImportSources() {
  const db = await getDb();
  if (!db) return [];
  
  const { jobImportSources } = await import("../drizzle/schema");
  return db.select().from(jobImportSources).orderBy(desc(jobImportSources.createdAt));
}

export async function getJobImportSource(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { jobImportSources } = await import("../drizzle/schema");
  const result = await db.select().from(jobImportSources).where(eq(jobImportSources.id, id)).limit(1);
  return result[0];
}

export async function updateJobImportSource(id: number, data: any) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { jobImportSources } = await import("../drizzle/schema");
  await db.update(jobImportSources).set(data).where(eq(jobImportSources.id, id));
  return id;
}

export async function deleteJobImportSource(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { jobImportSources } = await import("../drizzle/schema");
  await db.delete(jobImportSources).where(eq(jobImportSources.id, id));
  return id;
}

// ============================================
// Job Import Logs
// ============================================

export async function getJobImportLogs(sourceId?: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const { jobImportLogs } = await import("../drizzle/schema");
  
  let query = db.select().from(jobImportLogs);
  
  if (sourceId) {
    query = query.where(eq(jobImportLogs.sourceId, sourceId)) as any;
  }
  
  return query.orderBy(desc(jobImportLogs.createdAt)).limit(limit);
}

export async function getJobImportStats(sourceId?: number) {
  const db = await getDb();
  if (!db) return {
    totalSyncs: 0,
    successfulSyncs: 0,
    failedSyncs: 0,
    totalJobsImported: 0,
    totalJobsUpdated: 0,
  };
  
  const { jobImportLogs } = await import("../drizzle/schema");
  
  let query = db.select().from(jobImportLogs);
  
  if (sourceId) {
    query = query.where(eq(jobImportLogs.sourceId, sourceId)) as any;
  }
  
  const logs = await query;
  
  return {
    totalSyncs: logs.length,
    successfulSyncs: logs.filter(l => l.status === "success").length,
    failedSyncs: logs.filter(l => l.status === "failed").length,
    totalJobsImported: logs.reduce((sum, l) => sum + l.jobsImported, 0),
    totalJobsUpdated: logs.reduce((sum, l) => sum + l.jobsUpdated, 0),
  };
}


// ==================== Job Mapping Rules ====================

export async function getJobMappingRules() {
  const db = await getDb();
  if (!db) return [];
  
  const { jobMappingRules } = await import("../drizzle/schema");
  return await db.select().from(jobMappingRules).orderBy(desc(jobMappingRules.priority));
}

export async function createJobMappingRule(rule: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { jobMappingRules } = await import("../drizzle/schema");
  const [created] = await db.insert(jobMappingRules).values(rule);
  return created;
}

export async function updateJobMappingRule(id: number, updates: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { jobMappingRules } = await import("../drizzle/schema");
  await db.update(jobMappingRules).set(updates).where(eq(jobMappingRules.id, id));
}

export async function deleteJobMappingRule(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { jobMappingRules } = await import("../drizzle/schema");
  await db.delete(jobMappingRules).where(eq(jobMappingRules.id, id));
}

// ==================== Job Import Templates ====================

export async function getJobImportTemplates() {
  const db = await getDb();
  if (!db) return [];
  
  const { jobImportTemplates } = await import("../drizzle/schema");
  return await db.select().from(jobImportTemplates);
}

export async function getJobImportTemplateById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { jobImportTemplates } = await import("../drizzle/schema");
  const [template] = await db.select().from(jobImportTemplates).where(eq(jobImportTemplates.id, id)).limit(1);
  return template;
}

export async function createJobImportTemplate(template: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { jobImportTemplates } = await import("../drizzle/schema");
  const [created] = await db.insert(jobImportTemplates).values(template);
  return created;
}
