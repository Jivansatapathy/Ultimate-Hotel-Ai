import { Router, Request, Response } from 'express';
import { ReviewService } from '../services/review.service.js';
import { IReviewAdapter } from '../interfaces/review-adapter.js';
import { MockReviewAdapter } from '../adapters/mock-review.adapter.js';
import { GooglePlacesReviewAdapter } from '../adapters/google-places.adapter.js';

const getReviewAdapter = (): IReviewAdapter => {
    if (process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID) {
        console.log('[Review Factory] Initializing Google Places Review Adapter (Enterprise-Grade)');
        return new GooglePlacesReviewAdapter();
    }
    console.warn('[Review Factory] Using Mock Review Adapter. Set GOOGLE_PLACES_API_KEY in .env for real reviews.');
    return new MockReviewAdapter();
};

const router = Router();
const reviewAdapter = getReviewAdapter();
const reviewService = new ReviewService(reviewAdapter);

router.post('/sync', async (req: Request, res: Response) => {
    try {
        const { startDate, endDate } = req.body;
        const results = await reviewService.syncReviews(
            new Date(startDate || Date.now() - 30 * 24 * 60 * 60 * 1000),
            new Date(endDate || Date.now())
        );
        res.json({ success: true, count: results.length, data: results });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
