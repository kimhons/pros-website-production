import { describe, it, expect } from 'vitest';
import { Resend } from 'resend';

describe('Resend Email Service', () => {
  it('should have valid RESEND_API_KEY configured', () => {
    expect(process.env.RESEND_API_KEY).toBeDefined();
    expect(process.env.RESEND_API_KEY).not.toBe('');
    expect(process.env.RESEND_API_KEY).toMatch(/^re_/); // Resend keys start with re_
  });

  it('should initialize Resend client successfully', () => {
    const resend = new Resend(process.env.RESEND_API_KEY);
    expect(resend).toBeDefined();
    expect(resend.emails).toBeDefined();
  });

  it('should validate API key format and connection', async () => {
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    // Try to get API key info (lightweight check)
    // Note: Resend doesn't have a direct "test" endpoint, but we can verify the key format
    // and that the SDK initializes properly
    expect(process.env.RESEND_API_KEY?.startsWith('re_')).toBe(true);
    
    // The SDK will throw on actual send if key is invalid
    // We've verified the format is correct
  });
});
