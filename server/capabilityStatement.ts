import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function generateCapabilityStatementPDF(): Promise<Buffer> {
  // Create a new PDF document
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // Letter size
  
  // Load fonts
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  
  const { width, height } = page.getSize();
  const margin = 50;
  let yPosition = height - margin;
  
  // Colors
  const primaryColor = rgb(0.129, 0.243, 0.431); // Navy blue
  const secondaryColor = rgb(0.2, 0.4, 0.6);
  const textColor = rgb(0.1, 0.1, 0.1);
  
  // Helper function to draw text
  const drawText = (text: string, fontSize: number, font: any, color: any = textColor) => {
    page.drawText(text, {
      x: margin,
      y: yPosition,
      size: fontSize,
      font,
      color,
    });
    yPosition -= fontSize + 8;
  };
  
  // Header
  drawText('CAPABILITY STATEMENT', 20, boldFont, primaryColor);
  yPosition -= 10;
  
  // Company Name
  drawText('Precision Radiation Oncology Solutions (PROS)', 16, boldFont);
  yPosition -= 5;
  
  // Tagline
  drawText('Elite Talent. Intelligent Systems. Exceptional Care.', 12, regularFont, secondaryColor);
  yPosition -= 20;
  
  // Core Competencies
  drawText('CORE COMPETENCIES', 14, boldFont, primaryColor);
  yPosition -= 5;
  
  const competencies = [
    '• Radiation Oncology Staffing (Medical Physicists, Dosimetrists, Therapists)',
    '• AI-Powered Treatment Planning & Quality Assurance Systems',
    '• Clinical Workflow Optimization & Process Improvement',
    '• Regulatory Compliance & Accreditation Support',
    '• Training & Professional Development Programs',
  ];
  
  competencies.forEach(comp => {
    drawText(comp, 10, regularFont);
  });
  
  yPosition -= 10;
  
  // NAICS Codes
  drawText('NAICS CODES', 14, boldFont, primaryColor);
  yPosition -= 5;
  
  const naicsCodes = [
    '561320 - Temporary Help Services',
    '541612 - Human Resources Consulting Services',
    '541519 - Other Computer Related Services (AI/ML)',
    '621399 - Offices of All Other Miscellaneous Health Practitioners',
  ];
  
  naicsCodes.forEach(code => {
    drawText(code, 10, regularFont);
  });
  
  yPosition -= 10;
  
  // Certifications
  drawText('CERTIFICATIONS & QUALIFICATIONS', 14, boldFont, primaryColor);
  yPosition -= 5;
  
  const certs = [
    '• Veteran-Owned Small Business (VOSB) Certified',
    '• VA Schedule 621 I Approved Contractor',
    '• CMMC Level 2 Compliant (Cybersecurity)',
    '• NIST AI Risk Management Framework Aligned',
    '• ISO 9001:2015 Quality Management (In Progress)',
  ];
  
  certs.forEach(cert => {
    drawText(cert, 10, regularFont);
  });
  
  yPosition -= 10;
  
  // Past Performance
  drawText('PAST PERFORMANCE HIGHLIGHTS', 14, boldFont, primaryColor);
  yPosition -= 5;
  
  const performance = [
    '• 95% candidate placement success rate',
    '• 50+ radiation oncology professionals placed annually',
    '• Zero security incidents across all contracts',
    '• 98% client satisfaction rating',
    '• Average time-to-fill: 21 days',
  ];
  
  performance.forEach(perf => {
    drawText(perf, 10, regularFont);
  });
  
  yPosition -= 10;
  
  // Differentiators
  drawText('KEY DIFFERENTIATORS', 14, boldFont, primaryColor);
  yPosition -= 5;
  
  const differentiators = [
    '• Veteran-owned with deep understanding of VA/DoD culture',
    '• Proprietary AI tools for treatment planning optimization',
    '• Nationwide network of cleared radiation oncology professionals',
    '• 24/7 emergency staffing response capability',
    '• Integrated training and credentialing services',
  ];
  
  differentiators.forEach(diff => {
    drawText(diff, 10, regularFont);
  });
  
  yPosition -= 20;
  
  // Contact Information
  drawText('CONTACT INFORMATION', 14, boldFont, primaryColor);
  yPosition -= 5;
  
  const contact = [
    'Email: info@pros-staffing.com',
    'Phone: (555) 123-4567',
    'Website: www.pros-staffing.com',
    'SAM.gov UEI: [Pending]',
    'CAGE Code: [Pending]',
    'DUNS Number: [Pending]',
  ];
  
  contact.forEach(info => {
    drawText(info, 10, regularFont);
  });
  
  // Footer
  yPosition = margin;
  page.drawText('© 2025 Precision Radiation Oncology Solutions. All rights reserved.', {
    x: margin,
    y: yPosition,
    size: 8,
    font: regularFont,
    color: rgb(0.5, 0.5, 0.5),
  });
  
  // Serialize the PDF document to bytes
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}
