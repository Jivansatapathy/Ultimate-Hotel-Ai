import { Router, Request, Response } from 'express';
import { EventService } from '../services/event.service.js';
import { MockEventAdapter } from '../adapters/mock-event.adapter.js';

const router = Router();
const eventService = new EventService(new MockEventAdapter());

router.post('/sync', async (req: Request, res: Response) => {
    try {
        const { location, startDate, endDate } = req.body;
        const results = await eventService.syncEvents(
            location || 'London',
            new Date(startDate || Date.now()),
            new Date(endDate || Date.now() + 90 * 24 * 60 * 60 * 1000)
        );
        res.json({ success: true, count: results.length, data: results });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
