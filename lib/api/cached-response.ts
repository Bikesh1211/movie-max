import "server-only";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { tmdbCache } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export function cachedJson<T>(
  data: T,
  extras?: Record<string, unknown>,
  cacheSeconds = 60,
) {
  return NextResponse.json(
    { data, ...extras },
    {
      status: 200,
      headers: {
        "Cache-Control": `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 2}`,
      },
    },
  );
}

export function cachedErrorJson(
  message: string,
  status = 500,
  cacheSeconds = 5,
) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        "Cache-Control": `public, s-maxage=${cacheSeconds}`,
      },
    },
  );
}

export async function getCachedTMDB<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttlMinutes = 5,
): Promise<T> {
  const cached = await db
    .select({ value: tmdbCache.value })
    .from(tmdbCache)
    .where(
      sql`${tmdbCache.key} = ${key} AND ${tmdbCache.expiresAt} > NOW()`,
    )
    .limit(1)
    .then((r) => r[0] || null);

  if (cached) return cached.value as T;

  const data = await fetchFn();

  await db
    .insert(tmdbCache)
    .values({
      key,
      value: data as Record<string, unknown>,
      expiresAt: new Date(Date.now() + ttlMinutes * 60 * 1000),
    })
    .onConflictDoUpdate({
      target: tmdbCache.key,
      set: {
        value: data as Record<string, unknown>,
        expiresAt: new Date(Date.now() + ttlMinutes * 60 * 1000),
      },
    });

  return data;
}
