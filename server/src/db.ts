import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';
import dotenv from 'dotenv';

dotenv.config();

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
    console.error('❌ DATABASE_URL is missing!');
    process.exit(1);
}

console.log(`🔗 DB host: ${new URL(dbUrl).hostname}`);

const pool = new Pool({ connectionString: dbUrl });

pool.on('error', (err) => console.error('🚨 DB pool error:', err.message));

export const db = drizzle(pool, { schema });

// Startup connection check
pool.connect((err, client, done) => {
    if (err) {
        console.error('❌ DB connection FAILED:', err.message);
    } else {
        console.log('✅ Database connected successfully (Drizzle ORM)');
        done();
    }
});

export default db;
