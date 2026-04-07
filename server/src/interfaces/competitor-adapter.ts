export interface CompetitorRateData {
    competitorName: string;
    date: Date;
    rate: number;
    roomType?: string;
}

export interface ICompetitorAdapter {
    name: string;
    fetchRates(competitors: string[], startDate: Date, endDate: Date): Promise<CompetitorRateData[]>;
}
