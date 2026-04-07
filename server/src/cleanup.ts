import { db } from './db.js';
import { sql } from 'drizzle-orm';

async function cleanup() {
    console.log("🧹 Deep cleaning database for fresh start...");
    try {
        await db.execute(sql`TRUNCATE TABLE "Booking" CASCADE;`);
        await db.execute(sql`TRUNCATE TABLE "Guest" CASCADE;`);
        await db.execute(sql`TRUNCATE TABLE "Room" CASCADE;`);
        console.log("✅ Database is now CLEAN.");
    } catch (err: any) {
        console.error("❌ Cleanup Error:", err.message);
    }
    process.exit(0);
}

cleanup();
