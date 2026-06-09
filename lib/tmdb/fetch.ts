import "server-only";

const TMDB_BASE = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export function tmdbUrl(endpoint: string, params?: Record<string, string>): string {
  const searchParams = new URLSearchParams({ api_key: API_KEY!, ...params });
  return `${TMDB_BASE}/${endpoint}?${searchParams}`;
}

export async function tmdbFetch(
  endpoint: string,
  params?: Record<string, string>,
  options?: { retries?: number; revalidate?: number },
): Promise<Response> {
  const url = tmdbUrl(endpoint, params);
  const retries = options?.retries ?? 2;
  const next = options?.revalidate ? { revalidate: options.revalidate } : undefined;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { accept: "application/json" },
        ...(next ? { next } : {}),
      });
      if (res.ok || attempt === retries) return res;
    } catch (err) {
      if (attempt === retries) throw err;
    }
    await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
  }

  return fetch(url, { headers: { accept: "application/json" } });
}

export { TMDB_BASE, API_KEY };
