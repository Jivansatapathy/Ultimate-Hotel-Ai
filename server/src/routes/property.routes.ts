import { Router } from 'express';
import * as propertyController from '../controllers/property.controller.js';

const router = Router();

// Room Types
router.get('/room-types', propertyController.getRoomTypes);
router.post('/room-types', propertyController.upsertRoomType);
router.delete('/room-types/:id', propertyController.deleteRoomType);

// Services
router.get('/services', propertyController.getPropertyServices);
router.post('/services', propertyController.upsertPropertyService);
router.delete('/services/:id', propertyController.deletePropertyService);

export default router;
