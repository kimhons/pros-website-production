import { describe, it, expect, beforeEach } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/trpc';
import { getDb } from './db';
import { users } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Resume Upload Feature', () => {
  let testUserId: number;
  let testUserOpenId: string;

  beforeEach(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Create test user
    testUserOpenId = `test-resume-${Date.now()}@test.com`;
    const result = await db.insert(users).values({
      openId: testUserOpenId,
      name: 'Resume Test User',
      email: 'resume-test@example.com',
      role: 'user',
    });
    testUserId = Number(result[0].insertId);
  });

  it('should upload resume with valid PDF file', async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, openId: testUserOpenId, role: 'user', name: 'Test User', email: 'test@example.com' },
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    // Create a small PDF file (base64 encoded)
    const pdfContent = Buffer.from('%PDF-1.4\n%Test PDF').toString('base64');

    const result = await caller.profile.uploadResume({
      fileName: 'test-resume.pdf',
      fileData: pdfContent,
      fileType: 'application/pdf',
    });

    expect(result.success).toBe(true);
    expect(result.resumeUrl).toBeDefined();
    expect(result.fileName).toBe('test-resume.pdf');
  });

  it('should reject invalid file types', async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, openId: testUserOpenId, role: 'user', name: 'Test User', email: 'test@example.com' },
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    const imageContent = Buffer.from('fake image data').toString('base64');

    await expect(
      caller.profile.uploadResume({
        fileName: 'test.jpg',
        fileData: imageContent,
        fileType: 'image/jpeg',
      })
    ).rejects.toThrow('Invalid file type');
  });

  it('should reject files larger than 10MB', async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, openId: testUserOpenId, role: 'user', name: 'Test User', email: 'test@example.com' },
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    // Create a file larger than 10MB (10 * 1024 * 1024 bytes)
    const largeContent = Buffer.alloc(11 * 1024 * 1024).toString('base64');

    await expect(
      caller.profile.uploadResume({
        fileName: 'large-resume.pdf',
        fileData: largeContent,
        fileType: 'application/pdf',
      })
    ).rejects.toThrow('File size exceeds 10MB limit');
  });

  it('should get current user resume info', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Upload a resume first
    await db.update(users)
      .set({
        resumeUrl: 'https://example.com/resume.pdf',
        resumeFileName: 'my-resume.pdf',
        resumeUploadedAt: new Date(),
      })
      .where(eq(users.id, testUserId));

    const caller = appRouter.createCaller({
      user: { id: testUserId, openId: testUserOpenId, role: 'user', name: 'Test User', email: 'test@example.com' },
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    const result = await caller.profile.getMyResume();

    expect(result.resumeUrl).toBe('https://example.com/resume.pdf');
    expect(result.resumeFileName).toBe('my-resume.pdf');
    expect(result.resumeUploadedAt).toBeDefined();
  });

  it('should delete user resume', async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    // Upload a resume first
    await db.update(users)
      .set({
        resumeUrl: 'https://example.com/resume.pdf',
        resumeFileName: 'my-resume.pdf',
        resumeUploadedAt: new Date(),
      })
      .where(eq(users.id, testUserId));

    const caller = appRouter.createCaller({
      user: { id: testUserId, openId: testUserOpenId, role: 'user', name: 'Test User', email: 'test@example.com' },
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    const result = await caller.profile.deleteResume();
    expect(result.success).toBe(true);

    // Verify resume was deleted from database
    const resumeInfo = await caller.profile.getMyResume();
    expect(resumeInfo.resumeUrl).toBeNull();
    expect(resumeInfo.resumeFileName).toBeNull();
  });

  it('should accept DOC and DOCX file types', async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, openId: testUserOpenId, role: 'user', name: 'Test User', email: 'test@example.com' },
      req: {} as any,
      res: {} as any,
    } as TrpcContext);

    const docContent = Buffer.from('fake doc content').toString('base64');

    // Test DOC
    const docResult = await caller.profile.uploadResume({
      fileName: 'resume.doc',
      fileData: docContent,
      fileType: 'application/msword',
    });
    expect(docResult.success).toBe(true);

    // Test DOCX
    const docxResult = await caller.profile.uploadResume({
      fileName: 'resume.docx',
      fileData: docContent,
      fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    expect(docxResult.success).toBe(true);
  });
});
