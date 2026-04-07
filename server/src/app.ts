import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import pmsRouter from './routes/pms.routes.js';
import reviewRouter from './routes/review.routes.js';
import competitorRouter from './routes/competitor.routes.js';
import eventRouter from './routes/event.routes.js';
import aiRouter from './routes/ai.routes.js';
import analyticsRouter from './routes/analytics.routes.js';
import authRouter from './routes/auth.routes.js';
import propertyRouter from './routes/property.routes.js';
import { clearAllGuests } from './controllers/pms.controller.js';

const app: Express = express();

// FORCE RADAR: Log every single request to debug connectivity
app.use((req, res, next) => {
    console.log(`📡 [RADAR] ${req.method} ${req.url}`);
    next();
});

// Force reload for new operational routes (Clear Data, Sync)

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:8080',
        'http://localhost:8081',
        process.env.FRONTEND_URL
    ].filter(Boolean) as string[],
    credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/pms', pmsRouter);
app.use('/api/property', propertyRouter);
app.use('/api/reviews', reviewRouter);
app.post('/api/master-reset-now', clearAllGuests);
app.use('/api/competitors', competitorRouter);
app.use('/api/events', eventRouter);
app.use('/api/ai', aiRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/auth', authRouter);

// Basic Health Check - VERIFICATION VERSION
app.get('/api/health', (req: Request, res: Response) => {
    res.json({
        status: 'online',
        timestamp: new Date().toISOString(),
        version: '1.0.1-TEST-RELOAD',
        radar: 'ACTIVE'
    });
});

// MASTER OVERRIDE - TOP LEVEL
app.all('/api/master-reset-now', clearAllGuests);

// Root API info
app.get('/api', (req: Request, res: Response) => {
    res.json({
        message: 'Hotel Revenue Booster AI API',
        endpoints: [
            '/api/health',
            '/api/bookings',
            '/api/guests',
            '/api/revenue'
        ]
    });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error('❌ Server Error:', err);
    res.status(err.status || 500).json({
        error: {
            message: err.message || 'Internal Server Error',
            status: err.status || 500
        }
    });
});

export default app;
