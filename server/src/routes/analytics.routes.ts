import { Router, Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service.js';

const router = Router();
const analyticsService = new AnalyticsService();

// Dynamic Pricing Recommendations
router.get('/pricing-recommendations', async (req: Request, res: Response) => {
    try {
        const recommendations = await analyticsService.getDynamicPricingRecommendations();
        res.json({ success: true, count: recommendations.length, data: recommendations });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Competitor Analysis
router.get('/competitor-analysis', async (req: Request, res: Response) => {
    try {
        const analysis = await analyticsService.getCompetitorAnalysis();
        res.json({ success: true, count: analysis.length, data: analysis });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Missed Revenue Insights
router.get('/missed-revenue', async (req: Request, res: Response) => {
    try {
        const insights = await analyticsService.getMissedRevenueInsights();
        res.json({ success: true, data: insights });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
