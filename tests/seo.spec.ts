import { expect, test } from '@playwright/test';
import { FAQ } from '../src/content/faq';
import { PAGINAS } from './helpers';

const SITE = 'https://newlifesalud.com';

test('canonical, robots, Open Graph y hreflang en cada página', async ({ request }) => {
  for (const ruta of PAGINAS) {
    const html = await (await request.get(ruta)).text();
    const canonical = ruta === '/' ? `${SITE}/` : `${SITE}${ruta}`;
    expect(html, ruta).toContain(`<link rel="canonical" href="${canonical}">`);
    expect(html).toContain(`hreflang="es" href="${canonical}"`);
    expect(html).toContain(`hreflang="x-default" href="${canonical}"`);
    expect(html).toContain('content="index, follow');
    expect(html).toContain('<html lang="es"');
    expect(html).toContain('property="og:image" content="https://newlifesalud.com/og.jpg"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).not.toMatch(/noindex/);
  }
});

test('title y description de la home dentro de los límites', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const title = html.match(/<title>(.*?)<\/title>/)![1]!;
  const desc = html.match(/<meta name="description" content="(.*?)"/)![1]!;
  expect(title).toBe('New Life · Programa online para dejar las adicciones');
  expect(title.length).toBeLessThanOrEqual(60);
  expect(desc.length).toBeLessThanOrEqual(155);
});

test('JSON-LD válido, sin tipos médicos, sin precio ni reseñas, y FAQ igual a la visible', async ({
  page,
}) => {
  await page.goto('/');
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(raw!);
  const graph = data['@graph'] as Array<Record<string, unknown>>;
  const tipos = graph.map((n) => n['@type']);
  expect(tipos).toEqual(['Organization', 'WebSite', 'WebPage', 'Person', 'Service', 'FAQPage']);
  expect(raw).not.toMatch(/Medical|Physician|aggregateRating|"review|"price/i);
  const faq = graph.find((n) => n['@type'] === 'FAQPage') as { mainEntity: { name: string }[] };
  const visibles = await page.locator('#dudas summary').allTextContents();
  expect(faq.mainEntity.map((q) => q.name)).toEqual(visibles.map((t) => t.trim()));
  expect(faq.mainEntity).toHaveLength(FAQ.length);
});

test('sitemap, robots y llms.txt', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const p of ['/', '/aviso-legal', '/privacidad', '/cookies'])
    expect(sitemap).toContain(`<loc>${SITE}${p}</loc>`);
  expect(sitemap).toContain('<lastmod>');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  expect(robots).not.toMatch(/Disallow: \/\s/);
  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain('# New Life');
});

test('favicons, manifest e imagen OG se sirven con las medidas correctas', async ({ request }) => {
  for (const f of [
    '/favicon.ico',
    '/favicon.svg',
    '/apple-touch-icon.png',
    '/icon-192.png',
    '/icon-512.png',
  ]) {
    expect((await request.get(f)).status(), f).toBe(200);
  }
  const manifest = await (await request.get('/site.webmanifest')).json();
  expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  const og = await request.get('/og.jpg');
  const buf = await og.body();
  // Medidas del JPEG (marcador SOF0/SOF2).
  let i = 2;
  let size: [number, number] | null = null;
  while (i < buf.length) {
    const marker = buf.readUInt16BE(i);
    const len = buf.readUInt16BE(i + 2);
    if (marker === 0xffc0 || marker === 0xffc2) {
      size = [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
      break;
    }
    i += 2 + len;
  }
  expect(size).toEqual([1200, 630]);
});

test('cabeceras de seguridad', async ({ request }) => {
  const res = await request.get('/');
  const h = res.headers();
  expect(h['content-security-policy']).toContain('frame-src https://calendar.google.com');
  expect(h['content-security-policy']).toContain("script-src 'self';");
  expect(h['strict-transport-security']).toContain('max-age=63072000');
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(h['x-frame-options']).toBe('SAMEORIGIN');
  expect(h['permissions-policy']).toContain('camera=()');
});

test('reglas de contenido: sin precios ni promesas prohibidas, sin Meta ni Google Analytics', async ({
  request,
}) => {
  for (const ruta of PAGINAS) {
    const html = (await (await request.get(ruta)).text()).replace(/<[^>]+>/g, ' ');
    expect(html, ruta).not.toMatch(/\d\s*(€|euros?\b)|€\s*\d/i);
    expect(html, ruta).not.toMatch(
      /\bcura\b|\bcurar\b|garantizad|100\s*%\s*efectiv|milagro|revolucionari|infalible/i,
    );
  }
  const home = await (await request.get('/')).text();
  expect(home).not.toMatch(/fbq|connect\.facebook|googletagmanager|gtag\(|utm_/);
  expect(home).not.toMatch(/<form/);
});
