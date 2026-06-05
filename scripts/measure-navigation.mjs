import { chromium } from "playwright";

const BASE = "http://localhost:3000";

/** Navigate as a client-side SPA by clicking a link, then measure timing. */
async function navigateViaLink(page, from, linkSelector, label) {
  const start = Date.now();
  await page.goto(`${BASE}${from}`, { waitUntil: "networkidle", timeout: 60000 });
  const warmup = Date.now() - start;

  await page.waitForSelector(linkSelector, { timeout: 10000 });
  const t0 = Date.now();
  await page.click(linkSelector);
  await page.waitForLoadState("networkidle", { timeout: 60000 });
  const elapsed = Date.now() - t0;

  return { label, fullLoad: warmup, spaNav: elapsed };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();

  const routes = ["/", "/movies", "/tv", "/search", "/notifications", "/messages", "/friends", "/reviews", "/upcoming", "/reels", "/clips", "/library", "/profile"];

  console.log("=== Cold Full Page Loads ===\n");
  for (const r of routes) {
    try {
      const t0 = Date.now();
      await page.goto(`${BASE}${r}`, { waitUntil: "networkidle", timeout: 60000 });
      console.log(`  ${r.padEnd(16)} ${Date.now() - t0}ms`);
    } catch (e) {
      console.log(`  ${r.padEnd(16)} TIMEOUT`);
    }
  }

  console.log("\n=== Client-Side Navigation (click sidebar links) ===\n");

  const navLinks = [
    ["/", "nav a[href='/movies']:first-child", "/ → /movies"],
    ["/movies", "nav a[href='/tv']:first-child", "/movies → /tv"],
    ["/tv", "nav a[href='/search']:first-child", "/tv → /search"],
    ["/search", "nav a[href='/notifications']:first-child", "/search → /notifications"],
  ];

  for (const [from, sel, label] of navLinks) {
    try {
      await page.goto(`${BASE}${from}`, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForSelector(sel, { timeout: 10000 });
      const t0 = Date.now();
      await page.click(sel);
      await page.waitForLoadState("networkidle", { timeout: 60000 });
      console.log(`  ${label.padEnd(32)} ${Date.now() - t0}ms`);
    } catch (e) {
      console.log(`  ${label.padEnd(32)} ERROR — ${e.message?.slice(0, 60)}`);
    }
  }

  await browser.close();
}

main().catch(console.error);
