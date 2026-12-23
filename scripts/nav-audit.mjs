/**
 * npm run qa:nav  (requiere `npm run build:qa`)
 *
 * Auditoría de botones y enlaces de todas las páginas, en móvil (390×844) y escritorio (1440×900):
 *   A) Inventario: enlaces internos (200) y anclas que existen y son visibles; tel:, mailto:,
 *      WhatsApp, Instagram y calendario con el formato correcto; target="_blank" siempre con
 *      rel="noopener noreferrer"; todo botón y enlace con nombre accesible.
 *   B) Ningún botón ni enlace tapado por otro en su punto de toque (cabecera, barra fija, banner),
 *      con el banner de cookies abierto y cerrado.
 *   C) Cada CTA «Reservar…» deja #reservar bajo la cabecera.
 * Nunca toca el calendario real: calendar.google.com se intercepta.
 * Navegadores: chromium (por defecto). NAV_BROWSERS=chromium,webkit si WebKit está instalado.
 */
import { spawn } from 'node:child_process';
import { chromium, webkit, firefox } from '@playwright/test';

const PORT = 4510;
const SITE = `http://127.0.0.1:${PORT}`;
const PAGES = ['/', '/aviso-legal', '/privacidad', '/cookies', '/404-prueba'];
const VIEWPORTS = { movil: { width: 390, height: 844 }, escritorio: { width: 1440, height: 900 } };
const BROWSERS = { chromium, webkit, firefox };
const EXTERNOS = [
  /^tel:\+34694573802$/,
  /^tel:(112|024)$/,
  /^mailto:New\.life\.oficial3@gmail\.com$/,
  /^https:\/\/wa\.me\/34694573802$/,
  /^https:\/\/www\.instagram\.com\/(newlife\.oficial_|ivan\.millan\.adicciones)\/$/,
  /^https:\/\/calendar\.app\.google\/291TSe6vczVoEZAn7$/,
  /^https:\/\/www\.aepd\.es$/,
  /^https:\/\/policies\.google\.com\/technologies\/cookies\?hl=es$/,
];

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
let oks = 0;
const report = (good, msg) => {
  if (good) oks++;
  else problems.push(msg);
  if (!good || process.env.VERBOSE) console.log(`${good ? '✓' : '✗'} ${msg}`);
};

const settle = async (page) => {
  let last = -1;
  let same = 0;
  for (let i = 0; i < 80 && same < 5; i++) {
    await page.waitForTimeout(80);
    const y = await page.evaluate(() => Math.round(scrollY));
    same = y === last ? same + 1 : 0;
    last = y;
  }
};

const statusCache = new Map();
async function status(url) {
  if (!statusCache.has(url)) statusCache.set(url, (await fetch(url)).status);
  return statusCache.get(url);
}

const names = (process.env.NAV_BROWSERS ?? 'chromium').split(',');
for (const bName of names) {
  let browser;
  try {
    browser = await BROWSERS[bName].launch();
  } catch (e) {
    console.log(`(omitido ${bName}: ${String(e.message).split('\n')[0]})`);
    continue;
  }
  for (const [vName, viewport] of Object.entries(VIEWPORTS)) {
    for (const banner of ['abierto', 'cerrado']) {
      const ctx = await browser.newContext({ viewport, locale: 'es-ES' });
      if (banner === 'cerrado') {
        await ctx.addInitScript(() =>
          localStorage.setItem(
            'nl_consent',
            JSON.stringify({ v: 1, terceros: false, ts: Date.now() }),
          ),
        );
      }
      await ctx.route('https://calendar.google.com/**', (r) =>
        r.fulfill({ status: 200, contentType: 'text/html', body: '<p>simulado</p>' }),
      );
      const page = await ctx.newPage();
      const tag = `[${bName} ${vName} banner ${banner}]`;

      for (const path of PAGES) {
        await page.goto(SITE + path);
        await page.evaluate(() =>
          document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-visible')),
        );

        // --- A) Inventario (solo una vez por página y navegador) ---------------------------
        if (banner === 'cerrado') {
          const links = await page.$$eval('a', (as) =>
            as.map((a) => ({
              href: a.getAttribute('href') ?? '',
              abs: a.href,
              target: a.target,
              rel: a.rel,
              name: (a.getAttribute('aria-label') || a.textContent || '').trim(),
            })),
          );
          for (const l of links) {
            report(Boolean(l.name), `${tag} ${path}: enlace con nombre (${l.href})`);
            if (l.target === '_blank') {
              report(
                /noopener/.test(l.rel) && /noreferrer/.test(l.rel),
                `${tag} ${path}: ${l.href} con target=_blank lleva noopener noreferrer`,
              );
            }
            if (l.href.startsWith('#') || l.href.startsWith('/')) {
              const u = new URL(l.abs);
              if (u.origin !== SITE) continue;
              if (u.pathname !== new URL(page.url()).pathname || !u.hash) {
                const st = await status(SITE + u.pathname);
                report(st === 200, `${tag} ${path}: ${l.href} → ${st}`);
              }
              if (u.hash) {
                const id = u.hash.slice(1);
                const target = u.pathname === new URL(page.url()).pathname ? page : null;
                if (target) {
                  const exists = await page.evaluate(
                    (i) =>
                      !!document.getElementById(i) &&
                      document.getElementById(i).offsetParent !== null,
                    id,
                  );
                  report(exists, `${tag} ${path}: ancla #${id} existe y es visible`);
                } else {
                  const html = await (await fetch(SITE + u.pathname)).text();
                  report(html.includes(`id="${id}"`), `${tag} ${path}: ancla ${l.href} existe`);
                }
              }
            } else {
              report(
                EXTERNOS.some((re) => re.test(l.href)),
                `${tag} ${path}: enlace externo con formato correcto (${l.href})`,
              );
              if (/^https:/.test(l.href))
                report(
                  l.target === '_blank' || /aepd|policies/.test(l.href),
                  `${tag} ${path}: ${l.href} abre en pestaña nueva`,
                );
            }
          }
          const buttons = await page.$$eval('button', (bs) =>
            bs
              .filter((b) => b.offsetParent !== null)
              .map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim()),
          );
          buttons.forEach((n) => report(Boolean(n), `${tag} ${path}: botón con nombre «${n}»`));
        }

        // --- B) Ningún botón ni enlace tapado en su punto de toque --------------------------
        const heights = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < heights; y += Math.round(viewport.height * 0.8)) {
          await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y);
          await page.waitForTimeout(400); // fin de transiciones (barra móvil: 300 ms)
          const covered = await page.evaluate(() => {
            const out = [];
            const vw = innerWidth;
            const vh = innerHeight;
            // Punto de toque: centro del primer rectángulo (un enlace en dos líneas tiene dos).
            const rectOf = (el) => el.getClientRects()[0] ?? el.getBoundingClientRect();
            for (const el of document.querySelectorAll('a, button, summary')) {
              const r = rectOf(el);
              if (!r.width || !r.height) continue;
              // Respuestas de FAQ cerradas: no se pueden tocar hasta abrirlas.
              if (el.closest('details:not([open])') && !el.closest('summary')) continue;
              const style = getComputedStyle(el);
              if (style.visibility === 'hidden') continue;
              const cx = r.left + r.width / 2;
              const cy = r.top + r.height / 2;
              if (cx < 0 || cy < 0 || cx > vw || cy > vh) continue;
              if (el.closest('[inert], .marquee')) continue;
              const hit = document.elementFromPoint(cx, cy);
              if (!hit || el === hit || el.contains(hit)) continue;
              // Tapado por un elemento fijo (cabecera, barra o banner): no se puede tocar aquí,
              // pero es normal mientras pasa por debajo. Se informa solo si lo que tapa NO es
              // fijo (un solapamiento real de maquetación).
              let n = hit;
              let fixed = false;
              while (n && n !== document.body) {
                if (getComputedStyle(n).position === 'fixed') fixed = true;
                n = n.parentElement;
              }
              if (!fixed)
                out.push(
                  `${el.tagName} «${(el.textContent || '').trim().slice(0, 40)}» tapado por ${hit.tagName}.${hit.className}`,
                );
            }
            // Los elementos fijos no se tapan entre sí.
            const fijos = [
              '[data-header] a',
              '[data-sticky] a',
              '#cookie-banner button',
              '#cookie-banner a',
            ];
            for (const sel of fijos) {
              for (const el of document.querySelectorAll(sel)) {
                const r = rectOf(el);
                if (!r.width || getComputedStyle(el).visibility === 'hidden') continue;
                if (el.closest('.is-hidden,[hidden]')) continue;
                const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                if (hit && el !== hit && !el.contains(hit))
                  out.push(
                    `${sel} «${(el.textContent || '').trim()}» tapado por ${hit.tagName}.${hit.className}`,
                  );
              }
            }
            return out;
          });
          for (const c of covered) report(false, `${tag} ${path} y=${y}: ${c}`);
          if (!covered.length) report(true, `${tag} ${path} y=${y}: nada tapado`);
        }
      }

      // --- C) Cada CTA «Reservar…» deja #reservar bajo la cabecera ----------------------------
      if (banner === 'cerrado') {
        await page.goto(SITE + '/');
        const n = await page.locator('a[href="#reservar"], a[href="/#reservar"]').count();
        for (let i = 0; i < n; i++) {
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          await page.waitForTimeout(100);
          const a = page.locator('a[href="#reservar"], a[href="/#reservar"]').nth(i);
          const label = (await a.textContent())?.trim().replace(/\s+/g, ' ');
          if (!(await a.evaluate((el) => el.offsetParent !== null))) continue;
          await a.scrollIntoViewIfNeeded();
          await page.waitForTimeout(250);
          if (!(await a.isVisible())) continue;
          await a.click();
          await settle(page);
          const { top, header } = await page.evaluate(() => ({
            top: document.getElementById('reservar-title').getBoundingClientRect().top,
            header: document.querySelector('[data-header]').getBoundingClientRect().bottom,
          }));
          report(
            top >= header && top < header + 120,
            `${tag} CTA «${label}» deja #reservar bajo la cabecera (título a ${Math.round(top)} px, cabecera ${Math.round(header)} px)`,
          );
        }
      }
      await ctx.close();
    }
  }
  await browser.close();
}

console.log(`\n${oks} comprobaciones correctas, ${problems.length} problemas.`);
server.kill();
process.exit(problems.length ? 1 : 0);
