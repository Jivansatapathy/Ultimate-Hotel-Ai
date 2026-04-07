import { IReviewAdapter, ExternalReview } from '../interfaces/review-adapter.js';

export class MockReviewAdapter implements IReviewAdapter {
    name = 'MockReviewAggregator';

    async fetchReviews(startDate: Date, endDate: Date): Promise<ExternalReview[]> {
        console.log(`[MockReviewAdapter] Fetching reviews from ${startDate.toISOString()} to ${endDate.toISOString()}`);
        
        return [
            {
                source: 'Google',
                rating: 5,
                title: 'Amazing stay!',
                comment: 'The service was impeccable and the room view was breathtaking.',
                guestName: 'John Doe',
                date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2) // 2 days ago
            },
            {
                source: 'TripAdvisor',
                rating: 4,
                title: 'Very good experience',
                comment: 'Comfortable beds, but breakfast could have more options.',
                guestName: 'Jane Smith',
                date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) // 5 days ago
            },
            {
                source: 'Booking.com',
                rating: 3,
                comment: 'The room was a bit noisy due to street traffic.',
                guestName: 'Michael Brown',
                date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10) // 10 days ago
            }
        ];
    }
}
