import postgres from 'postgres';
import 'dotenv/config';

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

await sql`
  CREATE TABLE IF NOT EXISTS battles (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    expires_at timestamp,
    manually_closed_at timestamp,
    created_at timestamp DEFAULT now() NOT NULL,
    updated_at timestamp DEFAULT now() NOT NULL
  );
`;

await sql`
  CREATE TABLE IF NOT EXISTS battle_matchups (
    id text PRIMARY KEY NOT NULL,
    battle_id text NOT NULL REFERENCES battles(id) ON DELETE CASCADE,
    movie_a_id integer NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
    movie_b_id integer NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
    "order" integer DEFAULT 0 NOT NULL,
    created_at timestamp DEFAULT now() NOT NULL,
    updated_at timestamp DEFAULT now() NOT NULL
  );
`;

await sql`
  CREATE TABLE IF NOT EXISTS battle_votes (
    id text PRIMARY KEY NOT NULL,
    matchup_id text NOT NULL REFERENCES battle_matchups(id) ON DELETE CASCADE,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chosen_movie_id integer NOT NULL,
    created_at timestamp DEFAULT now() NOT NULL
  );
`;

await sql`CREATE INDEX IF NOT EXISTS battles_user_id_idx ON battles (user_id);`;
await sql`CREATE INDEX IF NOT EXISTS battle_matchups_battle_id_idx ON battle_matchups (battle_id);`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS battle_votes_user_matchup_idx ON battle_votes (user_id, matchup_id);`;
await sql`CREATE INDEX IF NOT EXISTS battle_votes_matchup_id_idx ON battle_votes (matchup_id);`;

console.log('Tables created successfully');
await sql.end();
