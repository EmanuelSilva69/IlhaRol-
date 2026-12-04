import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";

const require = createRequire(import.meta.url);
const { chromium } = require(
  "C:/Users/Emanuel/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright",
);

const BASE = process.env.CAPTURE_BASE ?? "http://localhost:5174";
const OUT = path.resolve(
  process.env.CAPTURE_OUT ?? "C:/Users/Emanuel/Desktop/iteilharolê/entrega4/prints",
);
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const response = await fetch(BASE);
      if (response.ok) return;
    } catch {
      /* subindo */
    }
    await sleep(500);
  }
  throw new Error("Servidor não respondeu em 40s");
}

async function settle(page, { scroll = true } = {}) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  if (scroll) {
    await page.evaluate(async () => {
      const step = Math.max(window.innerHeight, 600);
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 70));
      }
      window.scrollTo(0, 0);
    });
  }
  await Promise.race([
    page.evaluate(async () => {
      const pending = Array.from(document.images).filter((img) => !img.complete);
      await Promise.all(
        pending.map(
          (img) =>
            new Promise((resolve) => {
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", resolve, { once: true });
            }),
        ),
      );
    }),
    sleep(7000),
  ]);
  await sleep(600);
}

async function open(context, route, theme = "cordel") {
  const page = await context.newPage();
  await page.addInitScript((value) => {
    try {
      window.localStorage.setItem("ilharole:site-theme", value);
    } catch {
      /* modo privado */
    }
  }, theme);
  await page.goto(`${BASE}${route}`, {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  });
  await sleep(900);
  await settle(page);
  return page;
}

async function shot(
  page,
  file,
  { fullPage = false, locator = null, keepScroll = false } = {},
) {
  const target = path.join(OUT, file);
  if (locator) {
    const element = page.locator(locator).first();
    await element.scrollIntoViewIfNeeded();
    await sleep(500);
    await element.screenshot({ path: target });
  } else {
    if (!keepScroll) {
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    await sleep(250);
    await page.screenshot({ path: target, fullPage });
  }
  console.log("ok", file);
}

async function loginDemo(context) {
  const page = await context.newPage();
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await sleep(800);
  await page.getByRole("button", { name: /conta de demonstração/i }).click();
  await sleep(1200);
  await page.close();
}

await waitForServer();
const browser = await chromium.launch();

/* ---------------- Contexto público ---------------- */
const desktop = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});

const publicScreens = [
  ["01_home.png", "/home"],
  ["04_feed.png", "/feed"],
  ["07_mapa.png", "/mapa"],
  ["09_evento.png", "/evento/musica-1"],
  ["10_evento_fatos.png", "/evento/musica-1", ".event-grid"],
  ["11_evento_avaliacoes.png", "/evento/gastronomia-2", '[aria-label="Avaliações e comentários do evento"]'],
  ["12_evento_cancelado.png", "/evento/musica-2"],
  ["13_evento_404.png", "/evento/nao-existe"],
  ["16_login.png", "/login"],
  ["19_redefinir_senha.png", "/redefinir-senha"],
  ["20_perfil_convidado.png", "/perfil"],
  ["21_creditos.png", "/creditos"],
];

for (const [file, route, locator] of publicScreens) {
  const page = await open(desktop, route);
  await shot(page, file, { locator: locator ?? null });
  await page.close();
}

/* Home: manifesto e galeria */
{
  const page = await open(desktop, "/home");
  await shot(page, "02_home_manifesto.png", { locator: ".manifesto" });
  await shot(page, "03_home_galeria.png", { locator: ".section.gallery" });
  await page.close();
}

/* Feed: busca e vazio */
{
  const page = await open(desktop, "/feed");
  const search = page.getByPlaceholder("Ex.: Samba, Tambor, Teatro...");
  await search.fill("samba");
  await sleep(700);
  await shot(page, "05_feed_busca.png");
  await search.fill("zzzz");
  await sleep(700);
  await shot(page, "06_feed_vazio.png");
  await page.close();
}

/* Mapa: prévia do pino */
{
  const page = await open(desktop, "/mapa");
  const marker = page.locator(".leaflet-marker-icon").first();
  if (await marker.count()) {
    await marker.click({ force: true });
    await sleep(1200);
    await shot(page, "08_mapa_preview.png");
  } else {
    console.log("sem marcador no mapa");
  }
  await page.close();
}

/* Evento: denúncia e compartilhamento */
{
  const page = await open(desktop, "/evento/musica-1");
  await page.getByRole("button", { name: /denunciar/i }).first().click();
  await sleep(800);
  await shot(page, "14_evento_denuncia.png");
  await page.keyboard.press("Escape");
  await sleep(400);
  await page.getByRole("button", { name: /compartilhar link/i }).click();
  await sleep(700);
  await page.locator(".event-note--success").scrollIntoViewIfNeeded();
  await sleep(500);
  await shot(page, "15_evento_compartilhar.png", { keepScroll: true });
  await page.close();
}

/* Evento: topo com título e fatos */
{
  const page = await open(desktop, "/evento/musica-1");
  await page.evaluate(() => window.scrollTo(0, 610));
  await sleep(500);
  await shot(page, "09b_evento_titulo.png", { keepScroll: true });
  await page.close();
}

/* Login: cadastro e recuperação */
{
  const page = await open(desktop, "/login");
  await page.getByRole("tab", { name: "Criar conta" }).click();
  await sleep(700);
  await shot(page, "17_cadastro.png");
  await page.getByRole("tab", { name: "Entrar" }).click();
  await page.getByRole("button", { name: /esqueci minha senha/i }).click();
  await sleep(700);
  await shot(page, "18_recuperacao.png");
  await page.close();
}

/* Tema tinta */
{
  const page = await open(desktop, "/feed", "tinta");
  await shot(page, "33_tema_tinta.png");
  await page.close();
}

await desktop.close();

/* ---------------- Contexto autenticado ---------------- */
const auth = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
await loginDemo(auth);

/* Fluxo real de publicação (RF02/RF07) com a conta de demonstração */
{
  const page = await open(auth, "/organizador");
  await page.fill("#event-title", "Roda de Samba do IlhaRolê · Ensaio Aberto");
  await page.fill(
    "#event-description",
    "Ensaio aberto da roda de samba do IlhaRolê, com convidados da cena local e entrada gratuita.",
  );
  await page.selectOption("#event-category", "samba");
  await page.selectOption("#event-neighborhood", "Centro Histórico");
  await page.fill("#event-date", "2026-12-20");
  await page.fill("#event-time", "18:00 às 22:00");
  await page.fill("#event-location", "Praça Nauro Machado");
  await page.getByRole("button", { name: /publicar evento/i }).click();
  await sleep(900);
  await page.locator("text=Evento publicado com sucesso").first().scrollIntoViewIfNeeded();
  await sleep(500);
  await shot(page, "24_organizador_sucesso.png", { keepScroll: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(400);
  await shot(page, "24_organizador.png");
  await page.close();
}

/* Fluxo real de avaliação (RF06) em evento realizado */
{
  const page = await open(auth, "/evento/gastronomia-2");
  await page.selectOption("#review-rating", "5");
  await page.fill(
    "#review-comment",
    "Feira excelente, com boa organização, mapas fáceis de seguir e atrações para toda a família.",
  );
  await page.getByRole("button", { name: /publicar avaliação/i }).click();
  await sleep(900);
  await page.locator("text=Você já avaliou").first().scrollIntoViewIfNeeded();
  await sleep(500);
  await shot(page, "28b_avaliacao_bloqueio.png", { keepScroll: true });
  await page.close();
}

for (const [file, route, locator] of [
  ["22_agenda.png", "/minha-agenda"],
  ["25_organizador_mapa.png", "/organizador", ".location-picker"],
  ["26_perfil_dados.png", "/perfil"],
]) {
  const page = await open(auth, route);
  await shot(page, file, { locator: locator ?? null });
  await page.close();
}

/* Abas do perfil */
{
  const page = await open(auth, "/perfil");
  for (const [id, file] of [
    ["agenda", "27_perfil_agenda.png"],
    ["avaliacoes", "28_perfil_avaliacoes.png"],
    ["eventos", "29_perfil_eventos.png"],
    ["notificacoes", "30_perfil_notificacoes.png"],
    ["denuncias", "31_perfil_denuncias.png"],
    ["seguranca", "32_perfil_seguranca.png"],
  ]) {
    await page.locator(`#profile-tab-${id}`).click();
    await sleep(700);
    await shot(page, file);
  }
  await page.close();
}

/* Agenda vazia: limpa favoritos no estado persistido */
{
  const page = await open(auth, "/minha-agenda");
  await page.evaluate(() => {
    const raw = window.localStorage.getItem("ilharole:state:v1");
    if (!raw) return;
    const state = JSON.parse(raw);
    state.events = state.events.map((event) => ({ ...event, isFavorite: false }));
    window.localStorage.setItem("ilharole:state:v1", JSON.stringify(state));
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await sleep(1200);
  await settle(page);
  await shot(page, "23_agenda_vazia.png");
  await page.close();
}

await auth.close();

/* ---------------- Mobile ---------------- */
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});

for (const [file, route] of [
  ["34_mobile_home.png", "/home"],
  ["35_mobile_feed.png", "/feed"],
  ["36_mobile_evento.png", "/evento/musica-1"],
  ["38_mobile_agenda.png", "/minha-agenda"],
]) {
  const page = await open(mobile, route);
  await shot(page, file);
  await page.close();
}

{
  const page = await open(mobile, "/home");
  await page.locator(".menu-toggle").click();
  await sleep(700);
  await shot(page, "37_mobile_menu.png");
  await page.close();
}

await mobile.close();
await browser.close();
console.log("capturas concluídas");
