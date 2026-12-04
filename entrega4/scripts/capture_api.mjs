import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";

const require = createRequire(import.meta.url);
const { chromium } = require(
  "C:/Users/Emanuel/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright",
);

const BASE = "http://localhost:5173";
const OUT = "C:/Users/Emanuel/Desktop/iteilharolê/entrega4/prints";
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.evaluate(async () => {
    const step = Math.max(window.innerHeight, 600);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  });
  await sleep(900);
}

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
const page = await context.newPage();

/* Feed integrado */
await page.goto(`${BASE}/feed`, { waitUntil: "domcontentloaded" });
await sleep(2500);
await settle(page);
await page.screenshot({ path: path.join(OUT, "39_api_feed.png") });
console.log("ok 39_api_feed.png");

/* Login real na API */
await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
await sleep(900);
await page.fill("#login-email", "produtor@example.com");
await page.fill("#login-password", "demo1234");
await page.locator("#login-panel-entrar button[type=submit]").click();
await sleep(2200);

/* Perfil integrado */
await page.goto(`${BASE}/perfil`, { waitUntil: "domcontentloaded" });
await sleep(2200);
await settle(page);
await page.screenshot({ path: path.join(OUT, "40_api_perfil.png") });
console.log("ok 40_api_perfil.png");

/* Organizador integrado */
await page.goto(`${BASE}/organizador`, { waitUntil: "domcontentloaded" });
await sleep(1800);
await settle(page);
await page.screenshot({ path: path.join(OUT, "41_api_organizador.png") });
console.log("ok 41_api_organizador.png");

/* Evento integrado: pega o primeiro link do feed */
await page.goto(`${BASE}/feed`, { waitUntil: "domcontentloaded" });
await sleep(1800);
const href = await page.locator(".feed-card2__media").first().getAttribute("href");
if (href) {
  await page.goto(`${BASE}${href}`, { waitUntil: "domcontentloaded" });
  await sleep(2000);
  await settle(page);
  await page.screenshot({ path: path.join(OUT, "42_api_evento.png") });
  console.log("ok 42_api_evento.png", href);
}

/* Swagger */
await page.goto("http://localhost:8000/docs", { waitUntil: "domcontentloaded" });
await sleep(2000);
await page.screenshot({ path: path.join(OUT, "43_api_docs.png") });
console.log("ok 43_api_docs.png");

await browser.close();
