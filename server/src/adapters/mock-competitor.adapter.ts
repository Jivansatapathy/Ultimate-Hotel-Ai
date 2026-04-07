import { ICompetitorAdapter, CompetitorRateData } from '../interfaces/competitor-adapter.js';

export class MockCompetitorAdapter implements ICompetitorAdapter {
    name = 'MockOTAScraper';

    async fetchRates(competitors: string[], startDate: Date, endDate: Date): Promise<CompetitorRateData[]> {
        console.log(`[MockCompetitorAdapter] Fetching rates for ${competitors.join(', ')}`);
        
        const rates: CompetitorRateData[] = [];
        const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

        for (const comp of competitors) {
            for (let i = 0; i <= days; i++) {
                const date = new Date(startDate);
                date.setDate(date.getDate() + i);
                
                rates.push({
                    competitorName: comp,
                    date: date,
                    rate: 180 + Math.random() * 100,
                    roomType: 'Deluxe'
                });
            }
        }

        return rates;
    }
}
