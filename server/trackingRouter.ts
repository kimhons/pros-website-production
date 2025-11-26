import { Router } from 'express';
import { getDb } from './db';
import { emailClicks } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

const router = Router();

/**
 * Click tracking endpoint
 * Logs the click and redirects to the actual job page
 */
router.get('/click/:trackingId', async (req, res) => {
  const { trackingId } = req.params;

  try {
    const db = await getDb();
    if (!db) {
      console.error('[Tracking] Database not available');
      return res.redirect('/jobs'); // Fallback redirect
    }

    // Find the tracking record
    const trackingRecords = await db
      .select()
      .from(emailClicks)
      .where(eq(emailClicks.trackingId, trackingId))
      .limit(1);

    if (trackingRecords.length === 0) {
      console.warn(`[Tracking] Invalid tracking ID: ${trackingId}`);
      return res.redirect('/jobs'); // Fallback redirect
    }

    const tracking = trackingRecords[0];

    // Update the click timestamp (only if not already clicked)
    if (!tracking.clickedAt) {
      await db
        .update(emailClicks)
        .set({ clickedAt: new Date() })
        .where(eq(emailClicks.id, tracking.id));

      console.log(`[Tracking] Click logged: User ${tracking.userId} clicked job ${tracking.jobId} from ${tracking.emailType}`);
      
      // Trigger preference learning asynchronously (don't block redirect)
      (async () => {
        try {
          const { analyzeClickPatterns, adjustMatchingWeights } = await import('./preferenceLearning');
          await analyzeClickPatterns(tracking.userId);
          await adjustMatchingWeights(tracking.userId);
          console.log(`[Tracking] Updated preferences for user ${tracking.userId}`);
        } catch (error) {
          console.error(`[Tracking] Error updating preferences for user ${tracking.userId}:`, error);
        }
      })();
    }

    // Redirect to the actual job page
    return res.redirect(`/jobs/${tracking.jobId}`);
  } catch (error) {
    console.error('[Tracking] Error processing click:', error);
    return res.redirect('/jobs'); // Fallback redirect
  }
});

export default router;
