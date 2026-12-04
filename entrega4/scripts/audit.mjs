import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(
  "C:/Users/Emanuel/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright",
);

const BASE = "http://localhost:5174";
const ROUTES = [
  "/home",
  "/feed",
  "/mapa",
  "/evento/musica-1",
  "/evento/gastronomia-2",
  "/evento/nao-existe",
  "/login",
  "/redefinir-senha",
  "/minha-agenda",
  "/organizador",
  "/perfil",
  "/creditos",
];
const WIDTHS = [360, 768, 1366];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
const results = [];

for (const width of WIDTHS) {
  const context = await browser.newContext({
    viewport: { width, height: width < 500 ? 844 : 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await sleep(700);
  await page.getByRole("button", { name: /conta de demonstração/i }).click();
  await sleep(800);

  for (const route of ROUTES) {
    await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
    await sleep(1200);
    const audit = await page.evaluate(() => {
      const doc = document.documentElement;
      const overflow = doc.scrollWidth - window.innerWidth;
      const h1 = document.querySelectorAll("h1").length;
      const ids = Array.from(document.querySelectorAll("[id]")).map((el) => el.id);
      const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
      const images = Array.from(document.querySelectorAll("img"));
      const imagesWithoutAlt = images.filter((img) => !img.hasAttribute("alt")).length;
      const inputs = Array.from(
        document.querySelectorAll("input:not([type=hidden]), select, textarea"),
      );
      const unlabeled = inputs.filter((el) => {
        if (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby")) return false;
        if (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return false;
        if (el.closest("label")) return false;
        return true;
      }).length;
      const buttons = Array.from(document.querySelectorAll("button"));
      const unnamedButtons = buttons.filter(
        (btn) =>
          !btn.textContent.trim() &&
          !btn.getAttribute("aria-label") &&
          !btn.getAttribute("aria-labelledby"),
      ).length;
      return {
        overflow,
        h1,
        duplicateIds: [...new Set(duplicateIds)],
        images: images.length,
        imagesWithoutAlt,
        unlabeled,
        unnamedButtons,
      };
    });
    results.push({ width, route, ...audit });
    console.log(width, route, JSON.stringify(audit));
  }
  await context.close();
}

await browser.close();

const failures = results.filter(
  (r) =>
    r.overflow > 1 ||
    r.h1 !== 1 ||
    r.duplicateIds.length > 0 ||
    r.imagesWithoutAlt > 0 ||
    r.unlabeled > 0 ||
    r.unnamedButtons > 0,
);
console.log("\nRESUMO", JSON.stringify({ visits: results.length, failures: failures.length }, null, 2));
if (failures.length) console.log(JSON.stringify(failures, null, 2));
