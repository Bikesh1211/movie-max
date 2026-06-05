export function time<T>(label: string, fn: () => Promise<T>): Promise<T> {
  const start = performance.now();
  return fn().finally(() => {
    const elapsed = (performance.now() - start).toFixed(0);
    if (Number(elapsed) > 50) {
      console.log(`[PERF] ${label}: ${elapsed}ms`);
    }
  });
}
