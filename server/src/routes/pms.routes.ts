import { Router } from 'express';
import * as pmsController from '../controllers/pms.controller.js';

const router = Router();

console.log('[PMS Router] Initializing Operational Routes...');

// Trigger manual sync
router.post('/sync/bookings', pmsController.syncBookings);

// Get all guests
router.get('/guests', pmsController.getGuests);

// Get all bookings
router.get('/bookings', pmsController.getBookings);

// Import guests from CSV/Excel
router.post('/guests/import', pmsController.importGuests);

// Clear all guest data
router.post('/nuke-database', pmsController.clearAllGuests);

// Webhook ingestion
router.post('/webhooks', pmsController.handleWebhook);

export default router;
