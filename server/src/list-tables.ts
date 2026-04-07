import { db } from './db.js';
import { sql } from 'drizzle-orm';

async function list() {
    try {
        const res = await db.execute(sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';`);
        console.log("📂 Tables in DB:", JSON.stringify(res.rows));
    } catch (err: any) {
        console.error("❌ SQL Error:", err.message);
    }
    process.exit(0);
}

list();
