import { createCanvas, registerFont } from 'canvas';
import { getDb } from '../db';
import { assessments, jobs } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';

/**
 * Map dimension names to database column names
 */
const dimensionToColumnMap: Record<string, string> = {
  "Clinical Precision": "clinicalPrecision",
  "Safety Culture": "safetyCulture",
  "Teamwork": "teamwork",
  "Stress Management": "stressManagement",
  "Ethical Decision-Making": "ethicalDecisionMaking",
  "Continuous Learning": "continuousLearning",
  "Leadership": "leadership",
  "Technical Problem-Solving": "technicalProblemSolving",
  "Cultural Sensitivity": "culturalSensitivity",
  "Organizational Commitment": "organizationalCommitment"
};

/**
 * Generate OG image for assessment results
 */
export async function generateOGImage(shareToken: string): Promise<Buffer | null> {
  const db = await getDb();
  if (!db) return null;

  // Get assessment by share token
  const assessment = await db
    .select()
    .from(assessments)
    .where(and(
      eq(assessments.shareToken, shareToken),
      eq(assessments.isPubliclyShared, 1),
      eq(assessments.status, 'completed')
    ))
    .limit(1);

  if (!assessment.length) return null;

  const result = assessment[0];

  // Get job title
  let jobTitle = 'Professional Assessment';
  try {
    const job = await db
      .select()
      .from(jobs)
      .where(eq(jobs.id, result.jobId))
      .limit(1);
    if (job.length > 0) {
      jobTitle = job[0].title;
    }
  } catch (e) {
    // Job may have been deleted
  }

  // Get dimension scores
  const dimensionScores: Array<[string, number]> = [];
  Object.entries(dimensionToColumnMap).forEach(([dimension, column]) => {
    const score = result[column as keyof typeof result];
    if (score) {
      dimensionScores.push([dimension, Number(score)]);
    }
  });

  // Sort by score and get top 3
  dimensionScores.sort((a, b) => b[1] - a[1]);
  const topStrengths = dimensionScores.slice(0, 3);

  // Create canvas (1200x630 for OG image standard)
  const width = 1200;
  const height = 630;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#1e3a8a'); // Deep blue
  gradient.addColorStop(1, '#3b82f6'); // Lighter blue
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Add subtle pattern
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let i = 0; i < 20; i++) {
    for (let j = 0; j < 10; j++) {
      ctx.fillRect(i * 60, j * 63, 30, 30);
    }
  }

  // White content box
  const boxPadding = 40;
  const boxX = boxPadding;
  const boxY = boxPadding;
  const boxWidth = width - (boxPadding * 2);
  const boxHeight = height - (boxPadding * 2);
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 10;
  ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
  ctx.shadowColor = 'transparent';

  // Title
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 48px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Professional Assessment Results', width / 2, 130);

  // Job title
  ctx.fillStyle = '#64748b';
  ctx.font = '32px Arial, sans-serif';
  ctx.fillText(jobTitle, width / 2, 180);

  // Scores section
  const scoreY = 260;
  const scoreSpacing = 280;

  // Overall Score
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 72px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(Number(result.overallScore).toFixed(1), width / 2 - scoreSpacing, scoreY);
  
  ctx.fillStyle = '#64748b';
  ctx.font = '24px Arial, sans-serif';
  ctx.fillText('Overall Score', width / 2 - scoreSpacing, scoreY + 50);
  ctx.font = '18px Arial, sans-serif';
  ctx.fillText('out of 5.0', width / 2 - scoreSpacing, scoreY + 75);

  // Compatibility Score
  ctx.fillStyle = '#16a34a';
  ctx.font = 'bold 72px Arial, sans-serif';
  ctx.fillText(Number(result.compatibilityScore).toFixed(0) + '%', width / 2 + scoreSpacing, scoreY);
  
  ctx.fillStyle = '#64748b';
  ctx.font = '24px Arial, sans-serif';
  ctx.fillText('Role Compatibility', width / 2 + scoreSpacing, scoreY + 50);

  // Top Strengths section
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Top Strengths:', 100, 420);

  ctx.font = '24px Arial, sans-serif';
  topStrengths.forEach(([dimension, score], index) => {
    const y = 460 + (index * 40);
    
    // Strength badge
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(100, y - 22, 8, 28);
    
    // Dimension name
    ctx.fillStyle = '#1e293b';
    ctx.fillText(`${dimension}`, 120, y);
    
    // Score
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    ctx.fillText(`${score.toFixed(1)}/5.0`, width - 100, y);
    ctx.textAlign = 'left';
  });

  // Footer branding
  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px Arial, sans-serif';
  ctx.textAlign = 'center';
  const appTitle = process.env.VITE_APP_TITLE || 'PROS';
  ctx.fillText(`Powered by ${appTitle}`, width / 2, height - 60);

  // Convert to buffer
  return canvas.toBuffer('image/png');
}
