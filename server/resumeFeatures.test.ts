import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { appRouter } from './routers';
import type { TrpcContext } from './_core/trpc';
import { getDb } from './db';
import { users, applications } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

describe('Resume Features', () => {
  const mockUser = {
    id: 1,
    openId: 'test-user',
    name: 'Test User',
    email: 'test@example.com',
    role: 'user' as const,
    resumeUrl: 'https://s3.example.com/resume.pdf',
    resumeFileName: 'resume.pdf',
  };

  const mockAdmin = {
    ...mockUser,
    id: 2,
    role: 'admin' as const,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Auto-attach Resume to Applications', () => {
    it('should use profile resume when applying for a job', async () => {
      const caller = createCaller({
        user: mockUser,
        req: {} as any,
        res: {} as any,
      });

      vi.mocked(db.createApplication).mockResolvedValue({ applicationId: 1 });
      vi.mocked(db.getJobById).mockResolvedValue({
        id: 1,
        title: 'Medical Physicist',
      } as any);
      vi.mocked(db.getAdminUsers).mockResolvedValue([]);

      const result = await caller.applications.submit({
        jobId: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '555-0100',
        resumeUrl: mockUser.resumeUrl,
        resumeFileName: mockUser.resumeFileName,
      });

      expect(result.success).toBe(true);
      expect(db.createApplication).toHaveBeenCalledWith(
        expect.objectContaining({
          resumeUrl: mockUser.resumeUrl,
          resumeFileName: mockUser.resumeFileName,
        })
      );
    });

    it('should upload new resume when not using profile resume', async () => {
      const caller = createCaller({
        user: mockUser,
        req: {} as any,
        res: {} as any,
      });

      vi.mocked(storagePut).mockResolvedValue({
        url: 'https://s3.example.com/new-resume.pdf',
        key: 'resumes/1/new-resume.pdf',
      });
      vi.mocked(db.createApplication).mockResolvedValue({ applicationId: 1 });
      vi.mocked(db.getJobById).mockResolvedValue({
        id: 1,
        title: 'Medical Physicist',
      } as any);
      vi.mocked(db.getAdminUsers).mockResolvedValue([]);

      const result = await caller.applications.submit({
        jobId: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '555-0100',
        resumeFile: {
          name: 'new-resume.pdf',
          data: Buffer.from('test').toString('base64'),
          type: 'application/pdf',
        },
      });

      expect(result.success).toBe(true);
      expect(storagePut).toHaveBeenCalled();
    });

    it('should throw error when neither resumeFile nor resumeUrl provided', async () => {
      const caller = createCaller({
        user: mockUser,
        req: {} as any,
        res: {} as any,
      });

      await expect(
        caller.applications.submit({
          jobId: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phone: '555-0100',
        } as any)
      ).rejects.toThrow();
    });
  });

  describe('Admin Resume Viewer', () => {
    it('should allow admin to view all resumes', async () => {
      const caller = createCaller({
        user: mockAdmin,
        req: {} as any,
        res: {} as any,
      });

      const mockGetDb = vi.fn().mockResolvedValue({
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockReturnThis(),
        leftJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        then: vi.fn().mockResolvedValue([
          {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            phone: '555-0100',
            resumeUrl: 'https://s3.example.com/resume.pdf',
            resumeFileName: 'resume.pdf',
            jobId: 1,
            jobTitle: 'Medical Physicist',
            status: 'new',
            submittedAt: new Date(),
          },
        ]),
      });

      vi.mocked(db.getDb).mockImplementation(mockGetDb);

      const result = await caller.applications.getAllResumes({});

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('resumeUrl');
      expect(result[0]).toHaveProperty('resumeFileName');
    });

    it('should filter resumes by job ID', async () => {
      const caller = createCaller({
        user: mockAdmin,
        req: {} as any,
        res: {} as any,
      });

      const mockGetDb = vi.fn().mockResolvedValue({
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockReturnThis(),
        leftJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        then: vi.fn().mockResolvedValue([]),
      });

      vi.mocked(db.getDb).mockImplementation(mockGetDb);

      await caller.applications.getAllResumes({ jobId: 1 });

      expect(mockGetDb).toHaveBeenCalled();
    });

    it('should deny access to non-admin users', async () => {
      const caller = createCaller({
        user: mockUser,
        req: {} as any,
        res: {} as any,
      });

      await expect(caller.applications.getAllResumes({})).rejects.toThrow('FORBIDDEN');
    });
  });

  describe('AI Resume Parsing', () => {
    it('should parse resume and update profile', async () => {
      const { invokeLLM } = await import('./_core/llm');
      
      vi.mocked(invokeLLM).mockResolvedValue({
        choices: [
          {
            message: {
              content: JSON.stringify({
                fullName: 'John Doe',
                email: 'john@example.com',
                phone: '555-0100',
                jobTitle: 'Medical Physicist',
                organization: 'Hospital ABC',
                yearsExperience: 5,
                credentials: 'ABR, DABR',
                specialty: 'Medical Physics',
                bio: 'Experienced medical physicist',
              }),
            },
          },
        ],
      } as any);

      const mockGetDb = vi.fn().mockResolvedValue({
        update: vi.fn().mockReturnThis(),
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue(undefined),
      });

      vi.mocked(db.getDb).mockImplementation(mockGetDb);

      const caller = createCaller({
        user: mockUser,
        req: {} as any,
        res: {} as any,
      });

      const result = await caller.profile.parseResume({
        resumeUrl: 'https://s3.example.com/resume.pdf',
      });

      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty('fullName');
      expect(result.data).toHaveProperty('jobTitle');
      expect(invokeLLM).toHaveBeenCalled();
    });

    it('should handle parsing errors gracefully', async () => {
      const { invokeLLM } = await import('./_core/llm');
      
      vi.mocked(invokeLLM).mockRejectedValue(new Error('LLM service unavailable'));

      const caller = createCaller({
        user: mockUser,
        req: {} as any,
        res: {} as any,
      });

      await expect(
        caller.profile.parseResume({
          resumeUrl: 'https://s3.example.com/resume.pdf',
        })
      ).rejects.toThrow('Failed to parse resume');
    });
  });
});
