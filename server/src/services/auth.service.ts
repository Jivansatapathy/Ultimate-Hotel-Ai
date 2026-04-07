import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../db.js';
import { users } from '../schema.js';
import { v4 as uuidv4 } from 'uuid';

const JWT_SECRET = process.env.JWT_SECRET || 'hotel-revenue-secret-key';

export class AuthService {
    async register(email: string, password: string, name?: string) {
        const [existing] = await db.select().from(users).where(eq(users.email, email));
        if (existing) throw new Error('User already exists');

        const hashedPassword = await bcrypt.hash(password, 10);
        const [user] = await db.insert(users).values({
            id: uuidv4(),
            email,
            password: hashedPassword,
            name,
        }).returning();

        return this.generateToken(user);
    }

    async login(email: string, password: string) {
        console.log(`📥 Login attempt: ${email}`);
        const [user] = await db.select().from(users).where(eq(users.email, email));
        if (!user) throw new Error('Invalid credentials');

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) throw new Error('Invalid credentials');

        return this.generateToken(user);
    }

    private generateToken(user: any) {
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        return {
            token,
            user: { id: user.id, email: user.email, name: user.name, role: user.role },
        };
    }

    async verifyToken(token: string) {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        const [user] = await db.select().from(users).where(eq(users.id, decoded.id));
        if (!user) throw new Error('User not found');
        return user;
    }
}
