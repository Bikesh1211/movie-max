import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

const connectionString = process.env.DATABASE_URL!;

const client = postgres(connectionString, {
  prepare: false,
  max: 10,
  idle_timeout: 15,
  connect_timeout: 10,
  max_lifetime: 60 * 5,
});
export const db = drizzle(client, { schema });
