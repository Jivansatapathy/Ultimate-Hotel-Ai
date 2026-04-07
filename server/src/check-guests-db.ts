import { db } from './db.js';
import { sql } from 'drizzle-orm';

async function check() {
    try {
        const res = await db.execute(sql`SELECT * FROM "Guest" LIMIT 10;`);
        console.log("👥 Guests in DB:", JSON.stringify(res.rows));
    } catch (err: any) {
        console.error("❌ SQL Error:", err.message);
    }
    process.exit(0);
}

check();
