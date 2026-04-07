import { db } from '../db.js';
import { competitorRates } from '../schema.js';
import { ICompetitorAdapter } from '../interfaces/competitor-adapter.js';
import { v4 as uuidv4 } from 'uuid';

export class CompetitorService {
    private adapter: ICompetitorAdapter;
    constructor(adapter: ICompetitorAdapter) { this.adapter = adapter; }

    async syncRates(competitors: string[], startDate: Date, endDate: Date) {
        const externalRates = await this.adapter.fetchRates(competitors, startDate, endDate);
        const results = [];
        for (const er of externalRates) {
            try {
                const [rate] = await db.insert(competitorRates).values({
                    id: uuidv4(),
                    competitorName: er.competitorName,
                    date: er.date,
                    rate: String(er.rate),
                    roomType: er.roomType,
                }).returning();
                results.push(rate);
            } catch (error) {
                console.error(`[CompetitorService] Error:`, error);
            }
        }
        return results;
    }
}
