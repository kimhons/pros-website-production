import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

/**
 * Send an email using Resend
 */
export async function sendEmail(options: SendEmailOptions) {
  try {
    const { data, error } = await resend.emails.send({
      from: options.from || 'PROS <onboarding@resend.dev>', // Use verified domain in production
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    if (error) {
      console.error('[Email] Failed to send:', error);
      throw new Error(`Email delivery failed: ${error.message}`);
    }

    console.log('[Email] Sent successfully:', data?.id);
    return {
      success: true,
      messageId: data?.id
    };
  } catch (error: any) {
    console.error('[Email] Error:', error);
    throw error;
  }
}

/**
 * Generate HTML email template for assessment invitation
 */
export function generateAssessmentInvitationEmail(params: {
  candidateName: string;
  jobTitle: string;
  assessmentLink: string;
  customBody?: string;
}) {
  const { candidateName, jobTitle, assessmentLink, customBody } = params;

  // If custom body provided, use it with basic HTML formatting
  if (customBody) {
    const formattedBody = customBody
      .replace(/\{\{candidateName\}\}/g, candidateName)
      .replace(/\{\{jobTitle\}\}/g, jobTitle)
      .replace(/\{\{assessmentLink\}\}/g, assessmentLink)
      .replace(/\n/g, '<br>');

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Assessment Invitation</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  ${formattedBody}
</body>
</html>
    `;
  }

  // Default professional template
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Complete Your Assessment</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f4f4;">
  <div style="background-color: #ffffff; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #002855;">
      <h1 style="color: #002855; margin: 0; font-size: 24px;">Precision Radiation Oncology Solutions</h1>
      <p style="color: #666; margin: 5px 0 0 0; font-size: 14px;">Elite Talent. Intelligent Systems. Exceptional Care.</p>
    </div>

    <!-- Content -->
    <div style="margin-bottom: 30px;">
      <p style="font-size: 16px; margin-bottom: 15px;">Dear ${candidateName},</p>
      
      <p style="font-size: 14px; margin-bottom: 15px;">
        Thank you for your application to <strong>${jobTitle}</strong> at Precision Radiation Oncology Solutions.
      </p>

      <p style="font-size: 14px; margin-bottom: 15px;">
        As part of our hiring process, we'd like to invite you to complete a personality and behavioral assessment. 
        This assessment helps us understand your professional strengths, work style, and compatibility with our team culture.
      </p>

      <div style="background-color: #f8f9fa; border-left: 4px solid #002855; padding: 15px; margin: 20px 0;">
        <p style="margin: 0; font-size: 14px;"><strong>Assessment Details:</strong></p>
        <ul style="margin: 10px 0; padding-left: 20px; font-size: 14px;">
          <li>50 scenario-based questions</li>
          <li>Approximately 20-30 minutes to complete</li>
          <li>Can be paused and resumed</li>
          <li>No right or wrong answers - answer honestly</li>
        </ul>
      </div>

      <p style="font-size: 14px; margin-bottom: 25px;">
        Your responses will help us better evaluate your fit for the role and our organization. 
        Please complete the assessment at your earliest convenience.
      </p>

      <!-- CTA Button -->
      <div style="text-align: center; margin: 30px 0;">
        <a href="${assessmentLink}" 
           style="display: inline-block; background-color: #002855; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 4px; font-size: 16px; font-weight: bold;">
          Start Assessment
        </a>
      </div>

      <p style="font-size: 12px; color: #666; margin-top: 20px;">
        If the button doesn't work, copy and paste this link into your browser:<br>
        <a href="${assessmentLink}" style="color: #002855; word-break: break-all;">${assessmentLink}</a>
      </p>
    </div>

    <!-- Footer -->
    <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; margin-top: 30px;">
      <p style="font-size: 13px; color: #666; margin-bottom: 10px;">
        If you have any questions, please don't hesitate to reach out to us.
      </p>
      <p style="font-size: 13px; color: #666; margin: 0;">
        Best regards,<br>
        <strong>PROS Hiring Team</strong><br>
        Precision Radiation Oncology Solutions
      </p>
    </div>
  </div>

  <!-- Email Footer -->
  <div style="text-align: center; margin-top: 20px; padding: 15px;">
    <p style="font-size: 11px; color: #999; margin: 0;">
      © 2025 Precision Radiation Oncology Solutions. All rights reserved.
    </p>
  </div>
</body>
</html>
  `;
}

/**
 * Generate HTML email template for assessment reminder
 */
export function generateAssessmentReminderEmail(params: {
  candidateName: string;
  jobTitle: string;
  assessmentLink: string;
  daysSinceInvitation: number;
}) {
  const { candidateName, jobTitle, assessmentLink, daysSinceInvitation } = params;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Assessment Reminder</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f4f4;">
  <div style="background-color: #ffffff; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #002855;">
      <h1 style="color: #002855; margin: 0; font-size: 24px;">Precision Radiation Oncology Solutions</h1>
      <p style="color: #666; margin: 5px 0 0 0; font-size: 14px;">Elite Talent. Intelligent Systems. Exceptional Care.</p>
    </div>

    <!-- Content -->
    <div style="margin-bottom: 30px;">
      <p style="font-size: 16px; margin-bottom: 15px;">Dear ${candidateName},</p>
      
      <p style="font-size: 14px; margin-bottom: 15px;">
        This is a friendly reminder about your pending assessment for the <strong>${jobTitle}</strong> position at PROS.
      </p>

      <p style="font-size: 14px; margin-bottom: 15px;">
        We sent you an invitation ${daysSinceInvitation} day${daysSinceInvitation > 1 ? 's' : ''} ago and noticed you haven't started the assessment yet. 
        We understand you're busy, but we'd love to learn more about your professional strengths and work style.
      </p>

      <div style="background-color: #fff3cd; border-left: 4px solid #ff6b00; padding: 15px; margin: 20px 0;">
        <p style="margin: 0; font-size: 14px; color: #856404;"><strong>⏰ Quick Reminder:</strong></p>
        <ul style="margin: 10px 0; padding-left: 20px; font-size: 14px; color: #856404;">
          <li>Takes only 20-30 minutes</li>
          <li>Can be paused and resumed anytime</li>
          <li>Helps us understand your fit for the role</li>
        </ul>
      </div>

      <p style="font-size: 14px; margin-bottom: 25px;">
        Completing the assessment is an important step in your application process. 
        Please take a few moments to get started when you have time.
      </p>

      <!-- CTA Button -->
      <div style="text-align: center; margin: 30px 0;">
        <a href="${assessmentLink}" 
           style="display: inline-block; background-color: #ff6b00; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 4px; font-size: 16px; font-weight: bold;">
          Complete Assessment Now
        </a>
      </div>

      <p style="font-size: 12px; color: #666; margin-top: 20px;">
        If the button doesn't work, copy and paste this link into your browser:<br>
        <a href="${assessmentLink}" style="color: #002855; word-break: break-all;">${assessmentLink}</a>
      </p>
    </div>

    <!-- Footer -->
    <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; margin-top: 30px;">
      <p style="font-size: 13px; color: #666; margin-bottom: 10px;">
        If you have any questions or need assistance, please don't hesitate to contact us.
      </p>
      <p style="font-size: 13px; color: #666; margin: 0;">
        Best regards,<br>
        <strong>PROS Hiring Team</strong><br>
        Precision Radiation Oncology Solutions
      </p>
    </div>
  </div>

  <!-- Email Footer -->
  <div style="text-align: center; margin-top: 20px; padding: 15px;">
    <p style="font-size: 11px; color: #999; margin: 0;">
      © 2025 Precision Radiation Oncology Solutions. All rights reserved.
    </p>
  </div>
</body>
</html>
  `;
}

/**
 * Generate HTML email template for job import failure alert
 */
export function generateImportFailureEmail(params: {
  sourceName: string;
  sourceType: string;
  errorMessage: string;
  errorDetails?: string;
  jobsImported: number;
  jobsFailed: number;
  managementLink: string;
}) {
  const { sourceName, sourceType, errorMessage, errorDetails, jobsImported, jobsFailed, managementLink } = params;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Job Import Failure Alert</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f4f4;">
  <div style="background-color: #ffffff; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #dc2626;">
      <h1 style="color: #dc2626; margin: 0; font-size: 24px;">⚠️ Job Import Failure</h1>
      <p style="color: #666; margin: 5px 0 0 0; font-size: 14px;">PROS Admin Alert</p>
    </div>

    <!-- Content -->
    <div style="margin-bottom: 30px;">
      <p style="font-size: 16px; margin-bottom: 15px;">Admin Team,</p>
      
      <p style="font-size: 14px; margin-bottom: 15px;">
        A scheduled job import sync has encountered errors and requires your attention.
      </p>

      <!-- Error Summary Box -->
      <div style="background-color: #fee; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0;">
        <p style="margin: 0 0 10px 0; font-size: 14px; font-weight: bold; color: #dc2626;">Import Source Details:</p>
        <table style="width: 100%; font-size: 14px;">
          <tr>
            <td style="padding: 4px 0; color: #666;"><strong>Source Name:</strong></td>
            <td style="padding: 4px 0;">${sourceName}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #666;"><strong>Source Type:</strong></td>
            <td style="padding: 4px 0;">${sourceType}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #666;"><strong>Jobs Imported:</strong></td>
            <td style="padding: 4px 0; color: ${jobsImported > 0 ? '#16a34a' : '#666'};">${jobsImported}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #666;"><strong>Jobs Failed:</strong></td>
            <td style="padding: 4px 0; color: #dc2626; font-weight: bold;">${jobsFailed}</td>
          </tr>
        </table>
      </div>

      <!-- Error Message -->
      <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 4px; padding: 15px; margin: 20px 0;">
        <p style="margin: 0 0 8px 0; font-size: 13px; font-weight: bold; color: #991b1b;">Error Message:</p>
        <p style="margin: 0; font-size: 13px; color: #7f1d1d; font-family: monospace; white-space: pre-wrap;">${errorMessage}</p>
        ${errorDetails ? `
        <p style="margin: 15px 0 8px 0; font-size: 13px; font-weight: bold; color: #991b1b;">Additional Details:</p>
        <p style="margin: 0; font-size: 12px; color: #7f1d1d; font-family: monospace; white-space: pre-wrap;">${errorDetails}</p>
        ` : ''}
      </div>

      <p style="font-size: 14px; margin-bottom: 25px;">
        Please review the import source configuration and error details. Common issues include:
      </p>

      <ul style="font-size: 14px; margin-bottom: 25px; color: #666;">
        <li>Invalid API credentials or expired tokens</li>
        <li>Changes to external API endpoints or response format</li>
        <li>Network connectivity issues</li>
        <li>Rate limiting from external job boards</li>
        <li>Invalid field mapping rules</li>
      </ul>

      <!-- CTA Button -->
      <div style="text-align: center; margin: 30px 0;">
        <a href="${managementLink}" 
           style="display: inline-block; background-color: #dc2626; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 4px; font-size: 16px; font-weight: bold;">
          Review Import Source
        </a>
      </div>

      <p style="font-size: 12px; color: #666; margin-top: 20px;">
        If the button doesn't work, copy and paste this link into your browser:<br>
        <a href="${managementLink}" style="color: #002855; word-break: break-all;">${managementLink}</a>
      </p>
    </div>

    <!-- Footer -->
    <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; margin-top: 30px;">
      <p style="font-size: 13px; color: #666; margin: 0;">
        This is an automated alert from the PROS Job Import System.<br>
        <strong>Precision Radiation Oncology Solutions</strong>
      </p>
    </div>
  </div>

  <!-- Email Footer -->
  <div style="text-align: center; margin-top: 20px; padding: 15px;">
    <p style="font-size: 11px; color: #999; margin: 0;">
      © 2025 Precision Radiation Oncology Solutions. All rights reserved.
    </p>
  </div>
</body>
</html>
  `;
}
