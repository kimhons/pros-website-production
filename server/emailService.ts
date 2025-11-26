import { ENV } from './_core/env';

interface ApplicationConfirmationEmail {
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  jobId: number;
  applicationId: number;
  resumeFileName?: string;
  submittedAt: Date;
}

interface StatusChangeEmail {
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  oldStatus: string;
  newStatus: string;
  message?: string;
}

/**
 * Send application confirmation email to candidate
 */
export async function sendApplicationConfirmationEmail(data: ApplicationConfirmationEmail): Promise<boolean> {
  try {
    if (!ENV.resendApiKey) {
      console.warn('[Email] Resend API key not configured');
      return false;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ENV.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'PROS Careers <careers@pros-staffing.com>',
        to: [data.candidateEmail],
        subject: `Application Received - ${data.jobTitle}`,
        html: generateApplicationConfirmationHTML(data),
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[Email] Failed to send application confirmation:', error);
      return false;
    }

    console.log(`[Email] Application confirmation sent to ${data.candidateEmail}`);
    return true;
  } catch (error) {
    console.error('[Email] Error sending application confirmation:', error);
    return false;
  }
}

/**
 * Send status change notification email to candidate
 */
export async function sendStatusChangeEmail(data: StatusChangeEmail): Promise<boolean> {
  try {
    if (!ENV.resendApiKey) {
      console.warn('[Email] Resend API key not configured');
      return false;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ENV.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'PROS Careers <careers@pros-staffing.com>',
        to: [data.candidateEmail],
        subject: `Application Update - ${data.jobTitle}`,
        html: generateStatusChangeHTML(data),
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[Email] Failed to send status change email:', error);
      return false;
    }

    console.log(`[Email] Status change email sent to ${data.candidateEmail}`);
    return true;
  } catch (error) {
    console.error('[Email] Error sending status change email:', error);
    return false;
  }
}

function generateApplicationConfirmationHTML(data: ApplicationConfirmationEmail): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Application Received</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">Application Received</h1>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Dear ${data.candidateName},</p>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      Thank you for applying to the <strong>${data.jobTitle}</strong> position at Precision Radiation Oncology Solutions (PROS).
    </p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6;">
      <h2 style="color: #1e3a8a; margin-top: 0; font-size: 20px;">Application Details</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #6b7280;"><strong>Position:</strong></td>
          <td style="padding: 8px 0;">${data.jobTitle}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #6b7280;"><strong>Application ID:</strong></td>
          <td style="padding: 8px 0;">#${data.applicationId}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #6b7280;"><strong>Submitted:</strong></td>
          <td style="padding: 8px 0;">${data.submittedAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
        </tr>
        ${data.resumeFileName ? `
        <tr>
          <td style="padding: 8px 0; color: #6b7280;"><strong>Resume:</strong></td>
          <td style="padding: 8px 0;">${data.resumeFileName}</td>
        </tr>
        ` : ''}
      </table>
    </div>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      Our hiring team will review your application and contact you if your qualifications match our requirements. This process typically takes 5-7 business days.
    </p>
    
    <div style="background: #eff6ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
      <p style="margin: 0; font-size: 14px; color: #1e40af;">
        <strong>Next Steps:</strong><br>
        • Review your application status in your candidate portal<br>
        • Keep an eye on your email for updates<br>
        • Prepare for potential interviews by researching PROS
      </p>
    </div>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      If you have any questions, please don't hesitate to contact us at <a href="mailto:careers@pros-staffing.com" style="color: #3b82f6;">careers@pros-staffing.com</a>.
    </p>
    
    <p style="font-size: 16px; margin-bottom: 10px;">Best regards,</p>
    <p style="font-size: 16px; margin-top: 0;"><strong>PROS Talent Acquisition Team</strong></p>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
    <p style="margin: 5px 0;">Precision Radiation Oncology Solutions</p>
    <p style="margin: 5px 0;">Elite Radiation Oncology Staffing & AI Solutions</p>
    <p style="margin: 5px 0;">© ${new Date().getFullYear()} PROS. All rights reserved.</p>
  </div>
</body>
</html>
  `.trim();
}

function generateStatusChangeHTML(data: StatusChangeEmail): string {
  const statusMessages: Record<string, { title: string; message: string; color: string }> = {
    reviewing: {
      title: 'Application Under Review',
      message: 'Your application is currently being reviewed by our hiring team. We\'ll update you on the next steps soon.',
      color: '#3b82f6',
    },
    interview: {
      title: 'Interview Invitation',
      message: 'Congratulations! We\'d like to invite you for an interview. Our team will contact you shortly to schedule a time.',
      color: '#10b981',
    },
    offer: {
      title: 'Job Offer',
      message: 'Great news! We\'re pleased to extend you an offer for this position. Our team will reach out with details.',
      color: '#10b981',
    },
    rejected: {
      title: 'Application Status Update',
      message: 'Thank you for your interest in PROS. While we won\'t be moving forward with your application at this time, we encourage you to apply for other positions that match your qualifications.',
      color: '#6b7280',
    },
    hired: {
      title: 'Welcome to PROS!',
      message: 'Congratulations on joining the PROS team! We\'re excited to have you on board. You\'ll receive onboarding information shortly.',
      color: '#10b981',
    },
  };

  const statusInfo = statusMessages[data.newStatus] || {
    title: 'Application Status Update',
    message: data.message || 'Your application status has been updated.',
    color: '#3b82f6',
  };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Application Status Update</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">${statusInfo.title}</h1>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Dear ${data.candidateName},</p>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      We have an update regarding your application for the <strong>${data.jobTitle}</strong> position.
    </p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${statusInfo.color};">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #6b7280;"><strong>Previous Status:</strong></td>
          <td style="padding: 8px 0; text-transform: capitalize;">${data.oldStatus}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #6b7280;"><strong>New Status:</strong></td>
          <td style="padding: 8px 0; text-transform: capitalize; color: ${statusInfo.color}; font-weight: bold;">${data.newStatus}</td>
        </tr>
      </table>
    </div>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      ${data.message || statusInfo.message}
    </p>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      If you have any questions, please contact us at <a href="mailto:careers@pros-staffing.com" style="color: #3b82f6;">careers@pros-staffing.com</a>.
    </p>
    
    <p style="font-size: 16px; margin-bottom: 10px;">Best regards,</p>
    <p style="font-size: 16px; margin-top: 0;"><strong>PROS Talent Acquisition Team</strong></p>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
    <p style="margin: 5px 0;">Precision Radiation Oncology Solutions</p>
    <p style="margin: 5px 0;">© ${new Date().getFullYear()} PROS. All rights reserved.</p>
  </div>
</body>
</html>
  `.trim();
}


/**
 * Weekly Job Digest and Admin Alert Functions
 */

import { getDb } from './db';
import { jobs, users, jobMatches, emailPreferences, notificationLog } from '../drizzle/schema';
import { eq, and, gte, desc } from 'drizzle-orm';

interface JobMatchData {
  jobId: number;
  jobTitle: string;
  department: string;
  location: string;
  employmentType: string;
  matchScore: number;
  matchReasons: string[];
  trackableUrl?: string; // Optional trackable URL for click tracking
}

/**
 * Send weekly digest email to a candidate with high-match jobs
 */
export async function sendWeeklyDigest(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.error('[Email] Database not available');
    return false;
  }

  try {
    // Get user info
    const userResult = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userResult.length === 0) {
      console.error(`[Email] User ${userId} not found`);
      return false;
    }
    const user = userResult[0];

    if (!user.email) {
      console.error(`[Email] User ${userId} has no email address`);
      return false;
    }

    // Get user's email preferences
    const prefsResult = await db
      .select()
      .from(emailPreferences)
      .where(eq(emailPreferences.userId, userId))
      .limit(1);

    const prefs = prefsResult.length > 0 ? prefsResult[0] : null;

    // Check if weekly digest is enabled
    if (prefs && prefs.weeklyDigest === 0) {
      console.log(`[Email] Weekly digest disabled for user ${userId}`);
      return false;
    }

    const minScore = prefs?.minMatchScore || 80;

    // Get high-match jobs from the past week
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const matches = await db
      .select({
        jobId: jobMatches.jobId,
        matchScore: jobMatches.matchScore,
        matchReasons: jobMatches.matchReasons,
        jobTitle: jobs.title,
        department: jobs.department,
        location: jobs.location,
        employmentType: jobs.employmentType,
        postedDate: jobs.postedDate,
      })
      .from(jobMatches)
      .innerJoin(jobs, eq(jobMatches.jobId, jobs.id))
      .where(
        and(
          eq(jobMatches.userId, userId),
          eq(jobs.isActive, 1),
          gte(jobs.postedDate, oneWeekAgo)
        )
      )
      .orderBy(desc(jobMatches.matchScore));

    // Filter by minimum match score
    const highMatches = matches.filter(m => {
      const score = typeof m.matchScore === 'string' ? parseFloat(m.matchScore) : m.matchScore;
      return score >= minScore;
    });

    if (highMatches.length === 0) {
      console.log(`[Email] No new high-match jobs for user ${userId}`);
      return false;
    }

    // Prepare job data with trackable URLs
    const { generateTrackableJobUrl } = await import('./clickTracking');
    const { emailClicks } = await import('../drizzle/schema');
    
    const jobData: JobMatchData[] = [];
    const trackingRecords = [];
    
    for (const m of highMatches) {
      const { url, trackingId } = generateTrackableJobUrl(m.jobId, userId, 'weekly_digest');
      
      jobData.push({
        jobId: m.jobId,
        jobTitle: m.jobTitle,
        department: m.department,
        location: m.location,
        employmentType: m.employmentType,
        matchScore: typeof m.matchScore === 'string' ? parseFloat(m.matchScore) : m.matchScore,
        matchReasons: m.matchReasons ? JSON.parse(m.matchReasons) : [],
        trackableUrl: url,
      });
      
      // Store tracking record for later insertion
      trackingRecords.push({
        userId,
        jobId: m.jobId,
        emailType: 'weekly_digest',
        trackingId,
        clickedAt: null as any, // Will be set when clicked
      });
    }

    // Insert tracking records (without clickedAt, which will be set on click)
    // Note: We'll insert these when the email is actually sent
    
    // Generate HTML email
    const htmlContent = generateWeeklyDigestHTML(user.name || 'Candidate', jobData);

    // Send email via Resend
    const sent = await sendEmailViaResend({
      to: user.email,
      subject: `${highMatches.length} New High-Match Job${highMatches.length > 1 ? 's' : ''} for You`,
      html: htmlContent,
    });

    if (sent) {
      // Insert tracking records now that email is sent
      if (trackingRecords.length > 0) {
        // Remove clickedAt from tracking records before insertion
        const recordsToInsert = trackingRecords.map(({ clickedAt, ...record }) => record);
        await db.insert(emailClicks).values(recordsToInsert as any);
      }
      
      // Log the notification
      await db.insert(notificationLog).values({
        userId,
        type: 'weekly_digest',
        jobIds: JSON.stringify(jobData.map(j => j.jobId)),
        sentAt: new Date(),
      });

      console.log(`[Email] Weekly digest sent to user ${userId}: ${highMatches.length} jobs`);
    }

    return sent;
  } catch (error) {
    console.error(`[Email] Failed to send weekly digest to user ${userId}:`, error);
    return false;
  }
}

/**
 * Send admin alert when a high-match candidate applies to a job
 */
export async function sendAdminCandidateAlert(
  adminEmail: string,
  candidateName: string,
  candidateEmail: string,
  jobTitle: string,
  matchScore: number,
  matchReasons: string[]
): Promise<boolean> {
  try {
    const htmlContent = generateAdminAlertHTML(
      candidateName,
      candidateEmail,
      jobTitle,
      matchScore,
      matchReasons
    );

    const sent = await sendEmailViaResend({
      to: adminEmail,
      subject: `High-Match Candidate Applied: ${candidateName} for ${jobTitle}`,
      html: htmlContent,
    });

    if (sent) {
      console.log(`[Email] Admin alert sent to ${adminEmail} for candidate ${candidateName}`);
    }

    return sent;
  } catch (error) {
    console.error('[Email] Failed to send admin alert:', error);
    return false;
  }
}

/**
 * Generate HTML for weekly digest email
 */
function generateWeeklyDigestHTML(userName: string, jobs: JobMatchData[]): string {
  const jobsHTML = jobs
    .map(
      job => `
    <div style="background: #f8f9fa; border-left: 4px solid #1e40af; padding: 20px; margin-bottom: 20px; border-radius: 4px;">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
        <h3 style="margin: 0; color: #1e293b; font-size: 18px;">${job.jobTitle}</h3>
        <span style="background: #10b981; color: white; padding: 4px 12px; border-radius: 12px; font-size: 14px; font-weight: 600;">
          ${job.matchScore}% Match
        </span>
      </div>
      <p style="margin: 8px 0; color: #64748b; font-size: 14px;">
        <strong>${job.department}</strong> • ${job.location} • ${job.employmentType}
      </p>
      <div style="margin-top: 12px;">
        <p style="margin: 4px 0; color: #475569; font-size: 14px;"><strong>Why this matches:</strong></p>
        <ul style="margin: 8px 0; padding-left: 20px; color: #64748b; font-size: 14px;">
          ${job.matchReasons.slice(0, 3).map(reason => `<li>${reason}</li>`).join('')}
        </ul>
      </div>
      <a href="${job.trackableUrl || `https://pros-staffing.com/jobs/${job.jobId}`}" 
         style="display: inline-block; margin-top: 12px; background: #1e40af; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-weight: 600;">
        View Job & Apply
      </a>
    </div>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Weekly Job Matches</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: #f1f5f9;">
  <div style="max-width: 600px; margin: 0 auto; background: white;">
    <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 40px 30px; text-align: center;">
      <h1 style="margin: 0; color: white; font-size: 28px; font-weight: 700;">PROS</h1>
      <p style="margin: 8px 0 0 0; color: #dbeafe; font-size: 14px;">Precision Radiation Oncology Solutions</p>
    </div>

    <div style="padding: 40px 30px;">
      <h2 style="margin: 0 0 16px 0; color: #1e293b; font-size: 24px;">Hi ${userName},</h2>
      <p style="margin: 0 0 24px 0; color: #475569; font-size: 16px; line-height: 1.6;">
        We found <strong>${jobs.length} new job${jobs.length > 1 ? 's' : ''}</strong> that match your profile this week. 
        These positions align with your skills, experience, and career goals.
      </p>

      ${jobsHTML}

      <div style="margin-top: 32px; padding: 20px; background: #eff6ff; border-radius: 4px;">
        <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.6;">
          💡 <strong>Tip:</strong> Apply early to increase your chances. Most positions receive the highest number of applications within the first 48 hours.
        </p>
      </div>
    </div>

    <div style="padding: 30px; background: #f8f9fa; text-align: center; border-top: 1px solid #e2e8f0;">
      <p style="margin: 0 0 8px 0; color: #64748b; font-size: 12px;">
        You're receiving this because you signed up for job match notifications.
      </p>
      <p style="margin: 0; color: #64748b; font-size: 12px;">
        <a href="https://pros-staffing.com/profile" style="color: #1e40af; text-decoration: none;">Manage email preferences</a> • 
        <a href="https://pros-staffing.com/recommended-jobs" style="color: #1e40af; text-decoration: none;">View all matches</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Generate HTML for admin candidate alert email
 */
function generateAdminAlertHTML(
  candidateName: string,
  candidateEmail: string,
  jobTitle: string,
  matchScore: number,
  matchReasons: string[]
): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>High-Match Candidate Alert</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: #f1f5f9;">
  <div style="max-width: 600px; margin: 0 auto; background: white;">
    <div style="background: linear-gradient(135deg, #059669 0%, #10b981 100%); padding: 40px 30px; text-align: center;">
      <h1 style="margin: 0; color: white; font-size: 28px; font-weight: 700;">🎯 High-Match Candidate</h1>
      <p style="margin: 8px 0 0 0; color: #d1fae5; font-size: 14px;">New Application Alert</p>
    </div>

    <div style="padding: 40px 30px;">
      <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin-bottom: 24px; border-radius: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <h2 style="margin: 0; color: #1e293b; font-size: 20px;">${candidateName}</h2>
          <span style="background: #10b981; color: white; padding: 6px 16px; border-radius: 12px; font-size: 16px; font-weight: 700;">
            ${matchScore}% Match
          </span>
        </div>
        <p style="margin: 8px 0 0 0; color: #64748b; font-size: 14px;">
          📧 ${candidateEmail}
        </p>
      </div>

      <h3 style="margin: 0 0 12px 0; color: #1e293b; font-size: 18px;">Applied for: ${jobTitle}</h3>

      <div style="margin-top: 20px;">
        <h4 style="margin: 0 0 12px 0; color: #475569; font-size: 16px;">Why this is a strong match:</h4>
        <ul style="margin: 0; padding-left: 20px; color: #64748b; font-size: 14px; line-height: 1.8;">
          ${matchReasons.map(reason => `<li>${reason}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-top: 32px; text-align: center;">
        <a href="https://pros-staffing.com/admin/applications" 
           style="display: inline-block; background: #1e40af; color: white; padding: 14px 32px; text-decoration: none; border-radius: 4px; font-weight: 600; font-size: 16px;">
          Review Application
        </a>
      </div>

      <div style="margin-top: 24px; padding: 16px; background: #eff6ff; border-radius: 4px;">
        <p style="margin: 0; color: #1e40af; font-size: 13px; line-height: 1.6;">
          💡 <strong>Quick Tip:</strong> High-match candidates tend to receive multiple offers. Consider reaching out within 24-48 hours to maintain competitive advantage.
        </p>
      </div>
    </div>

    <div style="padding: 30px; background: #f8f9fa; text-align: center; border-top: 1px solid #e2e8f0;">
      <p style="margin: 0; color: #64748b; font-size: 12px;">
        This is an automated alert from your PROS recruitment system.
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Send email using Resend API
 */
async function sendEmailViaResend(params: { to: string; subject: string; html: string }): Promise<boolean> {
  const apiKey = ENV.resendApiKey;

  if (!apiKey) {
    console.error('[Email] RESEND_API_KEY not configured');
    return false;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'PROS Staffing <notifications@pros-staffing.com>',
        to: params.to,
        subject: params.subject,
        html: params.html,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[Email] Resend API error:', error);
      return false;
    }

    const result = await response.json();
    console.log('[Email] Email sent successfully:', result.id);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send email:', error);
    return false;
  }
}

/**
 * Send weekly digests to all eligible candidates
 */
export async function sendAllWeeklyDigests(): Promise<{ sent: number; failed: number }> {
  const db = await getDb();
  if (!db) {
    console.error('[Email] Database not available');
    return { sent: 0, failed: 0 };
  }

  try {
    // Get all users with role 'user' who have email addresses
    const candidates = await db
      .select()
      .from(users)
      .where(eq(users.role, 'user'));

    let sent = 0;
    let failed = 0;

    for (const candidate of candidates) {
      if (!candidate.email) {
        continue;
      }

      const success = await sendWeeklyDigest(candidate.id);
      if (success) {
        sent++;
      } else {
        failed++;
      }

      // Add small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log(`[Email] Weekly digest batch complete: ${sent} sent, ${failed} failed`);
    return { sent, failed };
  } catch (error) {
    console.error('[Email] Failed to send weekly digests:', error);
    return { sent: 0, failed: 0 };
  }
}
