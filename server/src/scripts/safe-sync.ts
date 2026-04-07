import { db } from '../db.js';
import { sql } from 'drizzle-orm';

async function safeSync() {
    console.log('🛡️ [SafeSync] Starting database health check...');

    try {
        // 1. Create RoomType table if it doesn't exist
        console.log('🏨 Checking RoomType inventory...');
        await db.execute(sql`
            CREATE TABLE IF NOT EXISTS "RoomType" (
                "id" text PRIMARY KEY,
                "name" text NOT NULL UNIQUE,
                "description" text,
                "basePrice" numeric(10, 2) NOT NULL,
                "capacity" integer DEFAULT 2 NOT NULL,
                "updatedAt" timestamp DEFAULT now() NOT NULL
            );
        `);
        console.log('✅ RoomType table is READY.');

        // 2. Create PropertyService table if it doesn't exist
        console.log('✨ Checking PropertyService menu...');
        await db.execute(sql`
            CREATE TABLE IF NOT EXISTS "PropertyService" (
                "id" text PRIMARY KEY,
                "name" text NOT NULL UNIQUE,
                "category" text NOT NULL,
                "price" numeric(10, 2) NOT NULL,
                "description" text,
                "isActive" integer DEFAULT 1 NOT NULL,
                "updatedAt" timestamp DEFAULT now() NOT NULL
            );
        `);
        console.log('✅ PropertyService table is READY.');

        // 3. Create ChatMessage table if it doesn't exist
        console.log('🗨️ Checking AI memory bank (ChatMessages)...');
        await db.execute(sql`
            CREATE TABLE IF NOT EXISTS "ChatMessage" (
                "id" text PRIMARY KEY,
                "guestId" text NOT NULL,
                "role" text NOT NULL,
                "content" text NOT NULL,
                "createdAt" timestamp DEFAULT now() NOT NULL
            );
        `);
        console.log('✅ ChatMessage table is READY.');

        console.log('\n🚀 [SafeSync] Success! All Command Center tables (including AI Memory) are live.');
        process.exit(0);
    } catch (error) {
        console.error('❌ [SafeSync ERROR]:', error);
        process.exit(1);
    }
}

safeSync();
