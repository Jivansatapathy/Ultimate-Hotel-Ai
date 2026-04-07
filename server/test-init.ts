import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

console.log('Testing PrismaClient initialization...');
try {
    const prisma = new PrismaClient({
        // @ts-ignore
        datasourceUrl: process.env.DATABASE_URL
    });
    console.log('PrismaClient initialized with datasourceUrl');
} catch (e) {
    console.log('Failed with datasourceUrl:', e);
}

try {
    const prisma = new PrismaClient();
    console.log('PrismaClient initialized with default constructor');
} catch (e) {
    console.log('Failed with default constructor:', e);
}
