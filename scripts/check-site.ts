// Opens the built site in a real browser: accessibility, phone width, and the two tools on it.
import assert from "node:assert/strict";
import { createReadStream, existsSync, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright";

const PAGES = ["index", "hiring", "levels", "goals", "first-90-days"];
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".md": "text/markdown" };
const shots = process.argv.includes("--screenshots");
if (shots) mkdirSync("coverage/shots", { recursive: true });

const server = createServer((request, response) => {
  const file = join("site", new URL(request.url ?? "/", "http://localhost").pathname);
  if (!existsSync(file)) return void response.writeHead(404).end();
  response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "text/plain" });
  createReadStream(file).pipe(response);
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const address = server.address();
assert(address && typeof address === "object");
const base = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch();

try {
  // REQ-SITE-003
  const looks = (["light", "dark"] as const).flatMap((colorScheme) => [1280, 768, 360].map((width) => ({ colorScheme, width })));
  await Promise.all(
    looks.map(async ({ colorScheme, width }) => {
      const context = await browser.newContext({ colorScheme, viewport: { width, height: 800 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("request", (request) => { if (!request.url().startsWith(base)) errors.push(`Outside request: ${request.url()}`); });
      for (const name of PAGES) {
        await page.goto(`${base}/${name}.html`);
        const where = `${name} at ${width}px, ${colorScheme}`;
        if (name === "index") await page.locator(".try:not([hidden]) button").first().click();
        if (name === "hiring") await page.getByRole("button", { name: "made-up example" }).click();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(overflow <= 0, `${where} scrolls sideways by ${overflow}px`);
        const { violations } = await new AxeBuilder({ page }).analyze();
        assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`), [], where);
        if (shots) await page.screenshot({ path: `coverage/shots/${name}-${width}-${colorScheme}.png`, fullPage: true });
      }
      assert.deepEqual(errors, []);
      await context.close();
    }),
  );

  const page = await browser.newPage();
  // REQ-PRAC-001: the evidence stays hidden until a score is picked.
  await page.goto(`${base}/index.html`);
  for (let i = 1; i <= 6; i += 1) {
    const item = page.locator(".try:not([hidden])");
    assert.equal(await item.locator(".reveal").isVisible(), false);
    const answer = await item.getAttribute("data-answer");
    await item.locator(`[data-score="${answer}"]`).click();
    assert.equal(await item.locator(".reveal").isVisible(), true);
    if (i < 6) await page.locator("#next").click();
  }
  assert.match((await page.locator("#tally").textContent()) ?? "", /agreed on 6 of 6/);
  await page.locator("#next").click();
  assert.match((await page.locator(".try:not([hidden]) h3").textContent()) ?? "", /^1 of 6/);

  // REQ-HIRE-001 to 005, REQ-SITE-002
  await page.goto(`${base}/hiring.html`);
  const result = page.locator("#result");
  assert.match((await result.textContent()) ?? "", /No decision yet/);
  await page.getByRole("button", { name: "made-up example" }).click();
  assert.match((await result.textContent()) ?? "", /Don't hire for this role.*Finding risk \(3, needs 4, must-have\).*Intermediate/);
  await page.locator("#role").selectOption("intermediate");
  assert.match((await result.textContent()) ?? "", /^Hire/);
  await page.locator("textarea").first().fill("");
  assert.match((await result.textContent()) ?? "", /5 of 6.*Finding risk/);
  await page.getByRole("button", { name: "Clear" }).click();
  await page.waitForFunction(() => document.querySelector("#result")?.textContent?.includes("0 of 6"));
  assert.equal(await page.locator("#role").inputValue(), "intermediate");
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length), 0);

  // Without scripts, every answer is readable with its evidence.
  const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await plain.goto(`${base}/index.html`);
  assert.equal(await plain.locator(".reveal:visible").count(), 6);
  console.log("Site checks passed: 5 pages, 3 widths, light and dark, both tools.");
} finally {
  await browser.close();
  server.close();
}
