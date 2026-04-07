import { Router, Request, Response } from 'express';
import { AIService } from '../services/ai.service.js';
import { NotificationService } from '../services/notification.service.js';
import { db } from '../db.js';
import { bookings, chatMessages } from '../schema.js';
import { eq, desc } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const aiService = new AIService();

// AI Manager Operations Chat
router.post('/manager-chat', async (req: Request, res: Response) => {
    try {
        const { query } = req.body;
        if (!query) {
            return res.status(400).json({ error: "query is required" });
        }
        const response = await aiService.getManagerResponse(query);
        
        // SAVE TO HISTORY (Internal ID: manager_internal)
        const INTERNAL_ID = "manager_internal";
        await db.insert(chatMessages).values([
            { id: uuidv4(), guestId: INTERNAL_ID, role: 'user', content: query },
            { id: uuidv4(), guestId: INTERNAL_ID, role: 'ai', content: response }
        ]);

        res.json({ success: true, response });
    } catch (error: any) {
        console.error(`[AI Route Error] Manager Chat failed:`, error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Sentiment Analysis
router.post('/analyze-review', async (req: Request, res: Response) => {
    try {
        const { reviewId } = req.body;
        if (!reviewId) {
            return res.status(400).json({ error: "reviewId is required" });
        }
        const result = await aiService.analyzeReviewSentiment(reviewId);
        res.json({ success: true, ...result });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Upsell Generation
router.post('/upsell', async (req: Request, res: Response) => {
    try {
        const { bookingId, guestName } = req.body;
        console.log(`[AI Route] Generating upsell for booking: ${bookingId} (Name: ${guestName || 'From DB'})`);
        
        if (!bookingId) {
            return res.status(400).json({ error: "bookingId is required" });
        }
        
        const offer = await aiService.generateUpsellOffer(bookingId, guestName);
        res.json({ success: true, offer });
    } catch (error: any) {
        console.error(`[AI Route Error] Upsell generation failed:`, error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Send Notification (SMS/Email)
router.post('/send-notification', async (req: Request, res: Response) => {
    try {
        const { guestName, offerTitle, message, contact, type, bookingId } = req.body;
        
        console.log(`[AI Route] Sending ${type} to ${guestName} (Booking: ${bookingId})`);

        if (type === 'sms' || type === 'whatsapp') {
            await NotificationService.sendSMS(contact || "+1234567890", `Hi ${guestName}, check out this hotel upgrade: ${offerTitle}! Message: ${message}`);
        } else {
            await NotificationService.sendEmail(contact || "guest@example.com", `Special Offer: ${offerTitle}`, message);
        }

        // Save notification status to DB if bookingId is provided
        if (bookingId) {
            await db.update(bookings).set({ 
                lastNotifiedAt: new Date(),
                lastOfferSent: `${offerTitle}: ${message}`
            }).where(eq(bookings.id, bookingId));
            console.log(`[AI Route] Updated lastNotifiedAt and lastOfferSent for booking: ${bookingId}`);
        }

        res.json({ success: true, message: `Offer sent via ${type}` });
    } catch (error: any) {
        console.error(`[AI Route Error] send-notification failed:`, error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Fetch Chat History
router.get('/chat-history/:guestId', async (req: Request, res: Response) => {
    try {
        const guestId = req.params.guestId as string;
        const history = await db.select().from(chatMessages)
            .where(eq(chatMessages.guestId, guestId))
            .orderBy(desc(chatMessages.createdAt))
            .limit(20);
        res.json({ success: true, history: history.reverse() });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Clear Chat History (Manual Reset)
router.post('/chat-history/clear', async (req: Request, res: Response) => {
    try {
        const { guestId } = req.body;
        await db.delete(chatMessages).where(eq(chatMessages.guestId, guestId));
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
