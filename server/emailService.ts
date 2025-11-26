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
