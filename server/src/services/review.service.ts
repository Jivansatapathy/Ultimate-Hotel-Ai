import { db } from '../db.js';
import { reviews } from '../schema.js';
import { IReviewAdapter } from '../interfaces/review-adapter.js';
import { v4 as uuidv4 } from 'uuid';

export class ReviewService {
    private adapter: IReviewAdapter;
    constructor(adapter: IReviewAdapter) { this.adapter = adapter; }

    async syncReviews(startDate: Date, endDate: Date) {
        const externalReviews = await this.adapter.fetchReviews(startDate, endDate);
        const results = [];
        for (const er of externalReviews) {
            try {
                const [review] = await db.insert(reviews).values({
                    id: uuidv4(),
                    source: er.source,
                    rating: er.rating,
                    title: er.title,
                    comment: er.comment,
                    guestName: er.guestName,
                    date: er.date,
                }).returning();
                results.push(review);
            } catch (error) {
                console.error(`[ReviewService] Error:`, error);
            }
        }
        return results;
    }
}
