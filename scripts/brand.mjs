/**
 * Genera el logo y todos los recursos de marca a partir de formas simples:
 *
 * - src/assets/brand/*.svg   Logo completo (apilado), horizontal y monograma, versión clara
 *                            (para fondos oscuros) y oscura (para fondos claros).
 * - public/favicon.svg, favicon.ico (16/32/48), favicon-32.png, apple-touch-icon.png,
 *   icon-192.png, icon-512.png, icon-maskable-512.png
 * - public/og.jpg            Imagen Open Graph 1200×630.
 *
 * El texto «new life» y los titulares de la imagen OG se convierten a trazados con opentype.js
 * (Outfit 800, licencia OFL), así los SVG no dependen de ninguna fuente instalada.
 *
 * Uso: npm run brand
 */
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import opentype from 'opentype.js';
import sharp from 'sharp';

const ROOT = process.cwd();
const BRAND = join(ROOT, 'src/assets/brand');
const PUBLIC = join(ROOT, 'public');
await mkdir(BRAND, { recursive: true });
await mkdir(PUBLIC, { recursive: true });

const C = {
  bg: '#061218',
  surface: '#0B1B24',
  accent: '#1CC8D8',
  accentDark: '#0A7F8D',
  ink: '#0B1A22',
  light: '#F2F8FA',
  muted: '#9FB3BB',
};

const fontPath = (w) =>
  join(ROOT, `node_modules/@fontsource/outfit/files/outfit-latin-${w}-normal.woff`);
const load = (file) => opentype.parse(readFileSync(file).buffer);
const outfit800 = load(fontPath(800));
const outfit700 = load(fontPath(700));
const inter = load(join(ROOT, 'node_modules/@fontsource/inter/files/inter-latin-500-normal.woff'));

/** Texto a trazado: devuelve { d, width } con la línea base en y=0 y x=0 a la izquierda. */
function textPath(font, text, size, letterSpacing = 0) {
  let x = 0;
  const parts = [];
  const glyphs = font.stringToGlyphs(text);
  glyphs.forEach((g, i) => {
    parts.push(g.getPath(x, 0, size).toPathData(2));
    x += (g.advanceWidth / font.unitsPerEm) * size + letterSpacing;
    const next = glyphs[i + 1];
    if (next) x += (font.getKerningValue(g, next) / font.unitsPerEm) * size;
  });
  return { d: parts.join(''), width: x - letterSpacing };
}

// --- Monograma: «NL» geométrica con una línea de pulso que cruza las letras -------------------
// Caja de 140×96. Trazos redondeados de 11 px; el pulso «recorta» las letras con una máscara para
// que se lea limpio a cualquier tamaño y sobre cualquier fondo.
const MONO_W = 140;
const MONO_H = 96;
const LETTERS = 'M15 80V16L55 80V16M93 16V80H127';
const PULSE = 'M3 50H67L72 30L80 70L85 50H137';

function monogram(color, id, x = 0, y = 0, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
  <mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${MONO_W}" height="${MONO_H}">
    <rect width="${MONO_W}" height="${MONO_H}" fill="#fff"/>
    <path d="${PULSE}" fill="none" stroke="#000" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  </mask>
  <path d="${LETTERS}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" mask="url(#${id})"/>
  <path d="${PULSE}" fill="none" stroke="${color}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
</g>`;
}

const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
${body}
</svg>
`;

// «new life» en cursiva: Outfit 800 inclinada 12°.
const SKEW = Math.tan((12 * Math.PI) / 180);
function wordmark(color, size, x, baseline) {
  const t = textPath(outfit800, 'new life', size, -size * 0.01);
  // skewX desplaza hacia la derecha lo que está por encima de la línea base: se compensa.
  return {
    width: t.width,
    svg: `<path d="${t.d}" fill="${color}" transform="translate(${x} ${baseline}) skewX(-12)"/>`,
  };
}

// Logo completo apilado (monograma encima, «new life» debajo), como en el flyer.
function stacked(monoColor, textColor, id) {
  const size = 46;
  const probe = textPath(outfit800, 'new life', size, -size * 0.01);
  const W = Math.ceil(Math.max(probe.width + size * 0.73 * SKEW, MONO_W)) + 8;
  const monoX = (W - MONO_W) / 2;
  const baseline = MONO_H + 14 + size * 0.73;
  const textX = (W - probe.width) / 2 + (size * 0.73 * SKEW) / 2;
  const H = Math.ceil(baseline + size * 0.06);
  const body = monogram(monoColor, id, monoX, 0) + wordmark(textColor, size, textX, baseline).svg;
  return svg(W, H, body, 'New Life');
}

// Logo horizontal (para la cabecera): monograma a la izquierda y «new life» a la derecha.
function horizontal(monoColor, textColor, id) {
  const size = 50;
  const scale = 0.62;
  const monoW = MONO_W * scale;
  const monoH = MONO_H * scale;
  const t = textPath(outfit800, 'new life', size, -size * 0.01);
  const gap = 14;
  const capH = size * 0.73;
  const H = Math.ceil(monoH);
  const baseline = H / 2 + capH / 2 - 1;
  const W = Math.ceil(monoW + gap + t.width + capH * SKEW + 2);
  const body =
    monogram(monoColor, id, 0, 0, scale) + wordmark(textColor, size, monoW + gap, baseline).svg;
  return svg(W, H, body, 'New Life');
}

const files = {
  'logo-claro.svg': stacked(C.accent, C.light, 'nl-a'),
  'logo-oscuro.svg': stacked(C.accentDark, C.ink, 'nl-b'),
  'logo-horizontal-claro.svg': horizontal(C.accent, C.light, 'nl-c'),
  'logo-horizontal-oscuro.svg': horizontal(C.accentDark, C.ink, 'nl-d'),
  'monograma.svg': svg(MONO_W, MONO_H, monogram(C.accent, 'nl-e'), 'New Life'),
  'monograma-oscuro.svg': svg(MONO_W, MONO_H, monogram(C.accentDark, 'nl-f'), 'New Life'),
};
for (const [name, content] of Object.entries(files)) {
  await writeFile(join(BRAND, name), content);
}

// --- Iconos ------------------------------------------------------------------------------------
// Fondo azul petróleo redondeado con el monograma turquesa centrado.
function appIcon(size, { radius = 0.22, pad = 0.18 } = {}) {
  const inner = size * (1 - pad * 2);
  const scale = inner / MONO_W;
  const x = (size - MONO_W * scale) / 2;
  const y = (size - MONO_H * scale) / 2;
  const r = size * radius;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
<rect width="${size}" height="${size}" rx="${r}" fill="${C.bg}"/>
${monogram(C.accent, 'nl-i', x, y, scale)}
</svg>`;
}

await writeFile(join(PUBLIC, 'favicon.svg'), appIcon(64, { pad: 0.1 }));
const png = (s, opts) =>
  sharp(Buffer.from(appIcon(s, opts)))
    .png()
    .toBuffer();

await writeFile(join(PUBLIC, 'favicon-32.png'), await png(32, { pad: 0.08 }));
await writeFile(join(PUBLIC, 'apple-touch-icon.png'), await png(180, { radius: 0, pad: 0.16 }));
await writeFile(join(PUBLIC, 'icon-192.png'), await png(192));
await writeFile(join(PUBLIC, 'icon-512.png'), await png(512));
await writeFile(join(PUBLIC, 'icon-maskable-512.png'), await png(512, { radius: 0, pad: 0.24 }));

// favicon.ico con PNG de 16, 32 y 48 px (formato ICO con entradas PNG).
const icoSizes = [16, 32, 48];
const icoImgs = await Promise.all(icoSizes.map((s) => png(s, { pad: 0.06, radius: 0.18 })));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icoSizes.length, 4);
let offset = 6 + 16 * icoSizes.length;
const dir = icoSizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt8(0, 2);
  e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(icoImgs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += icoImgs[i].length;
  return e;
});
await writeFile(join(PUBLIC, 'favicon.ico'), Buffer.concat([header, ...dir, ...icoImgs]));

await writeFile(
  join(PUBLIC, 'site.webmanifest'),
  JSON.stringify(
    {
      name: 'New Life · Programa online para dejar las adicciones',
      short_name: 'New Life',
      lang: 'es',
      start_url: '/',
      display: 'standalone',
      background_color: C.bg,
      theme_color: C.bg,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ) + '\n',
);

// --- Imagen Open Graph 1200×630 --------------------------------------------------------------
{
  const W = 1200;
  const H = 630;
  const left = 88;
  const eyebrow = textPath(inter, 'SALUD · MENTE · CUERPO · HÁBITOS · LIBERTAD', 22, 3.2);
  const l1 = textPath(outfit800, 'Tu nueva vida', 104, -2);
  const l2 = textPath(outfit800, 'empieza hoy.', 104, -2);
  const sub = textPath(
    outfit700,
    'Programa online para dejar las adicciones y los malos hábitos',
    30,
  );
  const cta = textPath(inter, 'Primera llamada gratuita · 20 minutos · newlifesalud.com', 24);
  const logo = horizontal(C.accent, C.light, 'nl-og').replace(
    /<\/?svg[^>]*>|<title>.*<\/title>/g,
    '',
  );
  const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <radialGradient id="sun" cx="0.84" cy="0.86" r="0.62">
    <stop offset="0" stop-color="${C.accent}" stop-opacity="0.42"/>
    <stop offset="0.45" stop-color="${C.accent}" stop-opacity="0.10"/>
    <stop offset="1" stop-color="${C.accent}" stop-opacity="0"/>
  </radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<rect width="${W}" height="${H}" fill="url(#sun)"/>
<path d="M640 630 L820 470 L900 520 L1010 420 L1200 560 L1200 630 Z" fill="${C.surface}"/>
<path d="M760 630 L930 520 L1040 580 L1120 540 L1200 590 L1200 630 Z" fill="#081820"/>
<g transform="translate(${left} 64)">${logo}</g>
<path d="${eyebrow.d}" fill="${C.accent}" transform="translate(${left} 214)"/>
<path d="${l1.d}" fill="${C.light}" transform="translate(${left} 326)"/>
<path d="${l2.d}" fill="${C.accent}" transform="translate(${left} 430)"/>
<path d="${sub.d}" fill="${C.light}" transform="translate(${left} 500)"/>
<path d="${cta.d}" fill="${C.muted}" transform="translate(${left} 560)"/>
</svg>`;
  await writeFile(join(BRAND, 'og.svg'), og);
  await sharp(Buffer.from(og)).jpeg({ quality: 86, mozjpeg: true }).toFile(join(PUBLIC, 'og.jpg'));
}

console.log('Recursos de marca generados en src/assets/brand y public/.');
