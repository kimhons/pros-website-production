import { randomBytes } from 'crypto';
import { ENV } from './_core/env';

/**
 * Generate a unique tracking ID for email click tracking
 */
export function generateTrackingId(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Generate a trackable URL for a job link in an email
 * @param jobId - The job ID to link to
 * @param userId - The user receiving the email
 * @param emailType - Type of email (weekly_digest, admin_alert, instant_match)
 * @returns Trackable URL that redirects to the job page
 */
export function generateTrackableJobUrl(
  jobId: number,
  userId: number,
  emailType: 'weekly_digest' | 'admin_alert' | 'instant_match'
): { url: string; trackingId: string } {
  const trackingId = generateTrackingId();
  
  // Encode tracking data in the URL
  const baseUrl = process.env.VITE_APP_URL || 'https://pros-website.manus.space';
  const trackingUrl = `${baseUrl}/api/track/click/${trackingId}`;
  
  return {
    url: trackingUrl,
    trackingId,
  };
}

/**
 * Parse tracking data from a tracking ID
 * This would typically query the database to get the associated job/user info
 */
export interface TrackingData {
  jobId: number;
  userId: number;
  emailType: string;
}
