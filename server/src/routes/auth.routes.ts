import { Router, Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';
import { authenticate, AuthRequest } from '../middleware/auth.middleware.js';

const router = Router();
const authService = new AuthService();

// Register
router.post('/register', async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;
        const result = await authService.register(email, password, name);
        res.json({ success: true, ...result });
    } catch (error: any) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
    try {
        console.log('📥 Login Attempt Body:', JSON.stringify(req.body));
        const { email, password } = req.body;
        
        if (!email || !password) {
            console.log('⚠️ Missing email or password in body');
            return res.status(400).json({ success: false, message: 'Email and password required' });
        }

        const result = await authService.login(email, password);
        res.json({ success: true, ...result });
    } catch (error: any) {
        console.log('🔥 Login Error Trace:', error.message);
        res.status(401).json({ success: false, message: error.message });
    }
});

// Debug endpoint - REMOVE AFTER FIXING
router.get('/debug', async (req: Request, res: Response) => {
    const dbUrl = process.env.DATABASE_URL || '';
    const maskedUrl = dbUrl.replace(/:([^@]+)@/, ':***@');
    try {
        const pg = await import('pg');
        const pool = new pg.default.Pool({ connectionString: dbUrl });
        const client = await pool.connect();
        const result = await client.query('SELECT COUNT(*) FROM "User"');
        client.release();
        await pool.end();
        res.json({ ok: true, dbUrl: maskedUrl, userCount: result.rows[0].count, node: process.version, env: process.env.NODE_ENV });
    } catch (err: any) {
        res.json({ ok: false, dbUrl: maskedUrl, error: err.message, node: process.version });
    }
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
    res.json({
        success: true,
        user: {
            id: req.user.id,
            email: req.user.email,
            name: req.user.name,
            role: req.user.role,
        },
    });
});

export default router;
