import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(
  "C:/Users/Emanuel/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright",
);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
await page.goto("http://127.0.0.1:8099/relatorio.html", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1000);
await page.pdf({
  path: "C:/Users/Emanuel/Desktop/iteilharolê/Entrega3/relatorio.pdf",
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
  displayHeaderFooter: false,
});
await browser.close();
console.log("PDF gerado");
