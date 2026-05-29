import postgres from 'postgres';
import 'dotenv/config';

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

await sql`ALTER TABLE battle_matchups ADD COLUMN IF NOT EXISTS likes integer DEFAULT 0 NOT NULL;`;
console.log('Column added successfully');
await sql.end();
