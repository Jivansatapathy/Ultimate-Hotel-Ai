import { IReviewAdapter, ExternalReview } from '../interfaces/review-adapter.js';

export class GooglePlacesReviewAdapter implements IReviewAdapter {
    name = 'GooglePlaces';
    private apiKey: string;
    private placeId: string;

    constructor() {
        if (!process.env.GOOGLE_PLACES_API_KEY || !process.env.GOOGLE_PLACE_ID) {
            throw new Error('[GooglePlacesAdapter] GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID are required.');
        }
        this.apiKey = process.env.GOOGLE_PLACES_API_KEY;
        this.placeId = process.env.GOOGLE_PLACE_ID;
    }

    async fetchReviews(startDate: Date, endDate: Date): Promise<ExternalReview[]> {
        console.log(`[GooglePlacesAdapter] Fetching real reviews for Place ID: ${this.placeId}`);
        
        const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${this.placeId}&fields=reviews&key=${this.apiKey}`;
        
        try {
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.status !== 'OK') {
                console.error('[GooglePlacesAdapter] API Error:', data.error_message || data.status);
                return [];
            }

            const reviews: ExternalReview[] = [];
            
            if (data.result && data.result.reviews) {
                // Google Places currently returns up to 5 highest-rated/most-relevant reviews via this basic endpoint
                // An enterprise sync would use a specialized aggregator, but this is a genuine connection test
                for (const review of data.result.reviews) {
                    const reviewDate = new Date(review.time * 1000);
                    
                    // Filter by date range (roughly)
                    if (reviewDate >= startDate && reviewDate <= endDate) {
                        reviews.push({
                            externalId: `${this.placeId}-${review.time}`,
                            source: 'Google',
                            rating: review.rating,
                            title: 'Google Review',
                            comment: review.text,
                            guestName: review.author_name,
                            date: reviewDate
                        });
                    }
                }
            }
            
            return reviews;
        } catch (error) {
            console.error('[GooglePlacesAdapter] Request failed:', error);
            return [];
        }
    }
}
