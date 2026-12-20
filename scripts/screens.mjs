/**
 * npm run qa:screens  (requiere `npm run build:qa`)
 *
 * Capturas de referencia en qa/screenshots/<ancho>x<alto>/: página entera de la home y de las
 * legales, y cada sección de la home. Además, casos especiales en qa/screenshots/especiales/:
 * zoom 125 % y 150 %, texto al 200 %, modo oscuro del sistema, alto contraste forzado y banner
 * de cookies abierto. Comprueba de paso que no hay scroll horizontal ni tarjetas de un mismo
 * grupo con alturas distintas.
 * SCREENS_BROWSERS=chromium,webkit,firefox para más navegadores (si están instalados).
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium, webkit, firefox } from '@playwright/test';

const PORT = 4520;
const SITE = `http://127.0.0.1:${PORT}`;
const OUT = 'qa/screenshots';
const SIZES = [
  [320, 568],
  [360, 740],
  [375, 667],
  [390, 844],
  [414, 896],
  [430, 932],
  [667, 375],
  [844, 390],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
];
const SECCIONES = [
  'inicio',
  'reconoces',
  'enfoque',
  'programa',
  'como-funciona',
  'familia',
  'historia',
  'testimonios',
  'dudas',
  'reservar',
];
const GRUPOS = ['.thought', '.idea', '.incluye-item', '.testimonio'];

const server = spawn('node', ['scripts/qa-server.mjs'], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore',
});
process.on('exit', () => server.kill());
for (let i = 0; i < 50; i++) {
  try {
    if ((await fetch(SITE)).ok) break;
  } catch {
    // aún no está listo
  }
  await new Promise((r) => setTimeout(r, 200));
}

const problems = [];
const consent = () =>
  localStorage.setItem('nl_consent', JSON.stringify({ v: 1, terceros: false, ts: Date.now() }));
const mostrarTodo = (page) =>
  page.evaluate(() => {
    document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-visible'));
  });

async function revisar(page, tag) {
  const r = await page.evaluate((grupos) => {
    const out = [];
    if (document.documentElement.scrollWidth > innerWidth + 1)
      out.push(`scroll horizontal (${document.documentElement.scrollWidth} > ${innerWidth})`);
    for (const g of grupos) {
      // Solo las tarjetas de la misma fila deben medir lo mismo.
      const filas = new Map();
      for (const el of document.querySelectorAll(g)) {
        if (el.closest('[aria-hidden="true"]') || !el.offsetParent) continue;
        const b = el.getBoundingClientRect();
        const key = Math.round(b.top);
        filas.set(key, [...(filas.get(key) ?? []), Math.round(b.height)]);
      }
      for (const hs of filas.values())
        if (Math.max(...hs) - Math.min(...hs) > 1)
          out.push(`${g}: alturas distintas en una fila (${hs.join(', ')})`);
    }
    // Textos que se salen de su caja.
    for (const el of document.querySelectorAll('h1, h2, h3, p, a.btn')) {
      if (
        el.scrollWidth > el.clientWidth + 2 &&
        getComputedStyle(el).overflowX === 'visible' &&
        el.clientWidth > 0
      )
        out.push(`texto desbordado: ${el.tagName} «${el.textContent.trim().slice(0, 40)}»`);
    }
    return out;
  }, GRUPOS);
  for (const p of r) problems.push(`${tag}: ${p}`);
}

const names = (process.env.SCREENS_BROWSERS ?? 'chromium').split(',');
const BROWSERS = { chromium, webkit, firefox };
for (const bName of names) {
  let browser;
  try {
    browser = await BROWSERS[bName].launch();
  } catch (e) {
    console.log(`(omitido ${bName}: ${String(e.message).split('\n')[0]})`);
    continue;
  }
  const pre = bName === 'chromium' ? '' : `${bName}-`;
  for (const [w, h] of SIZES) {
    const dir = `${OUT}/${w}x${h}`;
    mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'es-ES' });
    await ctx.addInitScript(consent);
    const page = await ctx.newPage();
    await page.goto(SITE + '/', { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${dir}/${pre}home-fold.jpg`, quality: 60 });
    await mostrarTodo(page);
    await page.waitForTimeout(900);
    await revisar(page, `${bName} ${w}x${h} /`);
    await page.screenshot({ path: `${dir}/${pre}home-full.jpg`, fullPage: true, quality: 55 });
    if ((w === 390 || w === 1440) && bName === 'chromium') {
      for (const id of SECCIONES) {
        const loc = page.locator(`#${id}`);
        if (!(await loc.count())) continue;
        await loc.screenshot({ path: `${dir}/seccion-${id}.jpg`, quality: 60 });
      }
      await page.locator('footer').screenshot({ path: `${dir}/seccion-footer.jpg`, quality: 60 });
      for (const p of ['/aviso-legal', '/privacidad', '/cookies', '/no-existe']) {
        await page.goto(SITE + p, { waitUntil: 'networkidle' });
        await revisar(page, `${bName} ${w}x${h} ${p}`);
        await page.screenshot({
          path: `${dir}/pagina${p.replace(/\//g, '-')}.jpg`,
          fullPage: true,
          quality: 55,
        });
      }
    }
    await ctx.close();
  }

  if (bName !== 'chromium') continue;
  const esp = `${OUT}/especiales`;
  mkdirSync(esp, { recursive: true });
  const casos = [
    // Zoom del navegador: 1280 px al 125 % y al 150 % equivale a 1024 y 853 px CSS con DPR 1,25/1,5.
    ['zoom-125', { viewport: { width: 1024, height: 640 }, deviceScaleFactor: 1.25 }],
    ['zoom-150', { viewport: { width: 853, height: 533 }, deviceScaleFactor: 1.5 }],
    ['texto-200-movil', { viewport: { width: 390, height: 844 } }, '200%'],
    ['texto-200-escritorio', { viewport: { width: 1280, height: 800 } }, '200%'],
    ['modo-oscuro', { viewport: { width: 390, height: 844 }, colorScheme: 'dark' }],
    ['alto-contraste', { viewport: { width: 1280, height: 800 }, forcedColors: 'active' }],
  ];
  for (const [name, opts, fontSize] of casos) {
    const ctx = await browser.newContext({ ...opts, locale: 'es-ES' });
    await ctx.addInitScript(consent);
    const page = await ctx.newPage();
    await page.goto(SITE + '/', { waitUntil: 'networkidle' });
    if (fontSize)
      await page.evaluate((f) => (document.documentElement.style.fontSize = f), fontSize);
    await mostrarTodo(page);
    await page.waitForTimeout(800);
    await revisar(page, name);
    await page.screenshot({ path: `${esp}/${name}.jpg`, fullPage: true, quality: 50 });
    await ctx.close();
  }
  // Banner de cookies abierto con la barra móvil.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(SITE + '/', { waitUntil: 'networkidle' });
  await page.locator('#programa').evaluate((e) => e.scrollIntoView());
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${esp}/banner-y-barra-movil.jpg`, quality: 70 });
  await ctx.close();
  await browser.close();
}

console.log(problems.length ? problems.join('\n') : 'Sin problemas de maquetación detectados.');
server.kill();
process.exit(problems.length ? 1 : 0);
