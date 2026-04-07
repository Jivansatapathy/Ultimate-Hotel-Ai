import { db } from './db.js';
import { sql } from 'drizzle-orm';

async function check() {
    try {
        const res = await db.execute(sql`SELECT column_name FROM information_schema.columns WHERE table_name = 'Booking';`);
        console.log("📊 Columns in Booking:", JSON.stringify(res.rows));
    } catch (err: any) {
        console.error("❌ SQL Error:", err.message);
    }
    process.exit(0);
}

check();
