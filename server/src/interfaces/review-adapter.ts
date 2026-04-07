export interface ExternalReview {
    externalId?: string;
    source: string;
    rating: number;
    title?: string;
    comment: string;
    guestName?: string;
    date: Date;
}

export interface IReviewAdapter {
    name: string;
    fetchReviews(startDate: Date, endDate: Date): Promise<ExternalReview[]>;
}
