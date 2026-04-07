import { db } from './db.js';
import { sql } from 'drizzle-orm';

async function patch() {
    console.log("🛠️  Adding 'lastOfferSent' column to 'Booking' table...");
    try {
        await db.execute(sql`ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "lastOfferSent" text;`);
        console.log("✅ Column added successfully!");
    } catch (err: any) {
        console.error("❌ SQL Error:", err.message);
    }
    process.exit(0);
}

patch();
