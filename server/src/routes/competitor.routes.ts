import { Router, Request, Response } from 'express';
import { CompetitorService } from '../services/competitor.service.js';
import { ICompetitorAdapter } from '../interfaces/competitor-adapter.js';
import { MockCompetitorAdapter } from '../adapters/mock-competitor.adapter.js';
import { SerpApiCompetitorAdapter } from '../adapters/serpapi-competitor.adapter.js';

const getCompetitorAdapter = (): ICompetitorAdapter => {
    if (process.env.SERPAPI_API_KEY) {
        console.log('[Competitor Factory] Initializing SerpAPI Adapter (Enterprise-Grade)');
        return new SerpApiCompetitorAdapter();
    }
    console.warn('[Competitor Factory] Using Mock Competitor Adapter. Set SERPAPI_API_KEY in .env for real OTA fetching.');
    return new MockCompetitorAdapter();
};

const router = Router();
const competitorAdapter = getCompetitorAdapter();
const competitorService = new CompetitorService(competitorAdapter);

router.post('/sync', async (req: Request, res: Response) => {
    try {
        const { competitors, startDate, endDate } = req.body;
        const results = await competitorService.syncRates(
            competitors || ['Grand Hyatt', 'Marriott Central'],
            new Date(startDate || Date.now()),
            new Date(endDate || Date.now() + 7 * 24 * 60 * 60 * 1000)
        );
        res.json({ success: true, count: results.length, data: results });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
