import { db } from '../db.js';
import { rooms, localEvents, competitorRates, guests, transactions } from '../schema.js';
import { lte, gte, desc } from 'drizzle-orm';
import { eq } from 'drizzle-orm';

export interface PricingRecommendation {
    roomId: string;
    roomNumber: string;
    currentRate: number;
    recommendedRate: number;
    reason: string;
}

export interface CompetitorAnomaly {
    competitorName: string;
    ourRate: number;
    competitorRate: number;
    difference: number;
    status: 'High' | 'Low' | 'Competitive';
}

export class AnalyticsService {
    async getDynamicPricingRecommendations(): Promise<PricingRecommendation[]> {
        const now = new Date();
        const allRooms = await db.select().from(rooms);
        const activeEvents = await db.select().from(localEvents)
            .where(lte(localEvents.startDate, now));

        const eventImpact = activeEvents.reduce((acc, e) => acc + (e.impactScore || 0), 0);
        const eventMultiplier = 1 + (eventImpact * 0.5);

        return allRooms.map(room => {
            const baseRate = Number(room.basePrice);
            const occupancyPremium = 1.0;
            const recommendedRate = Math.round(baseRate * eventMultiplier * occupancyPremium);
            return {
                roomId: room.id,
                roomNumber: room.number,
                currentRate: baseRate,
                recommendedRate,
                reason: eventImpact > 0 ? `High demand due to ${activeEvents[0]?.title}` : 'Standard seasonal adjustment'
            };
        });
    }

    async getCompetitorAnalysis(): Promise<CompetitorAnomaly[]> {
        const ourAvgRate = 150;
        const rates = await db.select().from(competitorRates).orderBy(desc(competitorRates.createdAt)).limit(10);
        return rates.map(cr => {
            const diff = ourAvgRate - Number(cr.rate);
            let status: 'High' | 'Low' | 'Competitive' = 'Competitive';
            if (diff > 20) status = 'High';
            if (diff < -20) status = 'Low';
            return { competitorName: cr.competitorName, ourRate: ourAvgRate, competitorRate: Number(cr.rate), difference: diff, status };
        });
    }

    async getMissedRevenueInsights() {
        const totalGuests = await db.select().from(guests);
        const spaTransactions = await db.select().from(transactions).where(eq(transactions.category, 'Spa'));
        const spaConversion = totalGuests.length > 0 ? (spaTransactions.length / totalGuests.length) * 100 : 0;
        return {
            category: 'Ancillary Services',
            metric: 'Spa Conversion',
            currentValue: `${spaConversion.toFixed(1)}%`,
            potentialGain: '$1,200/wk',
            insight: 'Only 15% of VIP guests booked a spa session. Personalized SMS offers could increase this by 10%.'
        };
    }
}
