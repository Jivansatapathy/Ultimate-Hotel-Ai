import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function verify() {
    const user = await prisma.user.findUnique({ where: { email: 'admin@hotel.com' } });
    if (!user) {
        console.log('User not found');
        return;
    }
    console.log('Testing hash:', user.password);
    const match = await bcrypt.compare('admin123', user.password);
    console.log('Match result:', match);
    process.exit(0);
}

verify();
