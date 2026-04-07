import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function checkUser() {
    const user = await prisma.user.findUnique({ where: { email: 'admin@hotel.com' } });
    console.log('User found:', user ? 'YES' : 'NO');
    if (user) {
        console.log('Email:', user.email);
        console.log('Password hash:', user.password);
    }
    await prisma.$disconnect();
}

checkUser();
