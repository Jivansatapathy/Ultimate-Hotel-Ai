import { db } from './db.js';
import { sql } from 'drizzle-orm';

async function check() {
    try {
        const res = await db.execute(sql`SELECT id, "guestId", "lastNotifiedAt" FROM "Booking" WHERE "lastNotifiedAt" IS NOT NULL;`);
        console.log("📬 Notified Bookings in DB:", JSON.stringify(res.rows));
    } catch (err: any) {
        console.error("❌ SQL Error:", err.message);
    }
    process.exit(0);
}

check();
