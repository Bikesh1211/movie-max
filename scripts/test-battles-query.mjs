import postgres from 'postgres';
import 'dotenv/config';

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

async function main() {
  console.log("=== Check table structure ===");
  const cols = await sql`
    SELECT column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_name = 'battle_votes'
    ORDER BY ordinal_position;
  `;
  console.log("battle_votes columns:", JSON.stringify(cols, null, 2));

  const cols2 = await sql`
    SELECT column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_name = 'battle_matchups'
    ORDER BY ordinal_position;
  `;
  console.log("battle_matchups columns:", JSON.stringify(cols2, null, 2));

  console.log("\n=== Test the trending query ===");
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  try {
    const result = await sql`
      SELECT "battle_matchups"."battle_id"
      FROM "battle_votes"
      INNER JOIN "battle_matchups" ON "battle_votes"."matchup_id" = "battle_matchups"."id"
      WHERE "battle_votes"."created_at" >= ${oneDayAgo}
      GROUP BY "battle_matchups"."battle_id"
      ORDER BY COUNT(*) DESC
      LIMIT 20
    `;
    console.log("Trending query OK:", result);
  } catch (e) {
    console.error("Trending query error:", e.message);
  }

  console.log("\n=== Verify movies table has 209112 ===");
  try {
    const movie = await sql`SELECT id, title FROM movies WHERE id = 209112`;
    console.log("Movie 209112:", movie);
  } catch (e) {
    console.error("Movie query error:", e.message);
  }
  
  console.log("\n=== Test battle_matchups insert ===");
  try {
    const existing = await sql`SELECT COUNT(*) as c FROM battle_matchups`;
    console.log("Existing matchups:", existing);
  } catch (e) {
    console.error("Count error:", e.message);
  }

  await sql.end();
}

main().catch(e => { console.error("Fatal:", e); process.exit(1); });
