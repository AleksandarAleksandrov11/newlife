import type { APIRoute } from 'astro';
import { CONFIG } from '../config';

/** Fecha de la última revisión del contenido (actualízala al cambiar textos). */
const LASTMOD = '2026-12-20';

const PAGINAS = [
  { path: '/', priority: '1.0', changefreq: 'monthly' },
  { path: '/aviso-legal', priority: '0.2', changefreq: 'yearly' },
  { path: '/privacidad', priority: '0.2', changefreq: 'yearly' },
  { path: '/cookies', priority: '0.2', changefreq: 'yearly' },
];

export const GET: APIRoute = () => {
  const urls = PAGINAS.map(
    (p) => `  <url>
    <loc>${CONFIG.siteUrl}${p.path}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
  ).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
