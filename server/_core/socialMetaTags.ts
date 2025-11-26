import { Request, Response, NextFunction } from 'express';
import { getDb } from '../db';
import { assessments, jobs } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';
import { ENV } from './env';

/**
 * User agents for social media crawlers
 */
const CRAWLER_USER_AGENTS = [
  'facebookexternalhit',
  'Facebot',
  'Twitterbot',
  'LinkedInBot',
  'Slackbot',
  'WhatsApp',
  'TelegramBot',
  'SkypeUriPreview',
  'Discordbot',
];

/**
 * Check if request is from a social media crawler
 */
function isCrawler(userAgent: string | undefined): boolean {
  if (!userAgent) return false;
  return CRAWLER_USER_AGENTS.some(bot => 
    userAgent.toLowerCase().includes(bot.toLowerCase())
  );
}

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
 * Generate HTML with meta tags for social media crawlers
 */
async function generateMetaTagsHTML(shareToken: string): Promise<string | null> {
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
  const topStrengths = dimensionScores.slice(0, 3).map(([d]) => d).join(', ');

  const appTitle = process.env.VITE_APP_TITLE || 'PROS';
  const appLogo = process.env.VITE_APP_LOGO || '';
  const baseUrl = process.env.VITE_FRONTEND_FORGE_API_URL || 'http://localhost:3000';
  const pageUrl = `${baseUrl}/share/${shareToken}`;
  const pageTitle = `Professional Assessment Results - ${jobTitle} | ${appTitle}`;
  const pageDescription = `View professional assessment results: ${Number(result.overallScore).toFixed(1)}/5.0 overall score with ${Number(result.compatibilityScore).toFixed(1)}% role compatibility. Top strengths: ${topStrengths}.`;
  // Use static OG image (canvas not available in serverless environment)
  const ogImageUrl = `${baseUrl}/logo.png`; // Fallback to logo

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <!-- Primary Meta Tags -->
  <title>${pageTitle}</title>
  <meta name="title" content="${pageTitle}">
  <meta name="description" content="${pageDescription}">
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="website">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${pageDescription}">
  <meta property="og:image" content="${ogImageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="${appTitle}">
  
  <!-- Twitter -->
  <meta property="twitter:card" content="summary_large_image">
  <meta property="twitter:url" content="${pageUrl}">
  <meta property="twitter:title" content="${pageTitle}">
  <meta property="twitter:description" content="${pageDescription}">
  <meta property="twitter:image" content="${ogImageUrl}">
  
  <!-- Additional SEO -->
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${pageUrl}">
  
  <script>
    // Redirect to actual page for real users
    if (!navigator.userAgent.match(/bot|crawler|spider|crawling/i)) {
      window.location.href = '${pageUrl}';
    }
  </script>
</head>
<body>
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; text-align: center;">
    ${appLogo ? `<img src="${appLogo}" alt="${appTitle}" style="height: 60px; margin-bottom: 20px;">` : ''}
    <h1>${pageTitle}</h1>
    <p>${pageDescription}</p>
    <p style="margin-top: 30px;">
      <a href="${pageUrl}" style="background: #0066cc; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">View Full Results</a>
    </p>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Express middleware to handle social media crawler requests
 */
export async function socialMetaTagsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Only handle /share/:token routes
  const shareMatch = req.path.match(/^\/share\/([a-zA-Z0-9]+)$/);
  if (!shareMatch) {
    return next();
  }

  const userAgent = req.headers['user-agent'];
  
  // If not a crawler, continue to normal routing
  if (!isCrawler(userAgent)) {
    return next();
  }

  const shareToken = shareMatch[1];

  try {
    const html = await generateMetaTagsHTML(shareToken);
    
    if (html) {
      res.setHeader('Content-Type', 'text/html');
      res.send(html);
    } else {
      // Assessment not found, continue to normal 404 handling
      next();
    }
  } catch (error) {
    console.error('[Social Meta Tags] Error generating HTML:', error);
    next();
  }
}
