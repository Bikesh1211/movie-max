const inFlight = new Map<string, Promise<unknown>>();

export function dedupedFetch<T>(url: string): Promise<T> {
  const existing = inFlight.get(url);
  if (existing) return existing as Promise<T>;

  const promise = fetch(url)
    .then((r) => r.json())
    .then((json) => json.data as T)
    .finally(() => inFlight.delete(url));

  inFlight.set(url, promise);
  return promise;
}
