// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

// astro.config se evalúa antes de cargar .env: se lee a mano (Vercel lo pasa por process.env).
const fileEnv = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const SITE_URL = (process.env.SITE_URL || fileEnv.SITE_URL || 'https://newlifesalud.com').replace(
  /\/+$/,
  '',
);

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',
  // Para el test de "producción sin ejemplos" se compila en otra carpeta (OUT_DIR=dist-prod).
  ...(process.env.OUT_DIR ? { outDir: process.env.OUT_DIR } : {}),
  build: {
    // Todo el CSS en un archivo externo: sin <style> en línea y CSP más estricta.
    inlineStylesheets: 'never',
  },
  // @astrojs/vercel no admite `astro preview`. Para el QA local (ASTRO_ADAPTER=node) se compila
  // con @astrojs/node y se sirve con scripts/qa-server.mjs, que aplica vercel.json.
  adapter:
    process.env.ASTRO_ADAPTER === 'node'
      ? (await import('@astrojs/node')).default({ mode: 'middleware' })
      : vercel(),
  prefetch: false,
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Nunca incrustar recursos como data:/inline: así la CSP no necesita 'unsafe-inline'.
      assetsInlineLimit: 0,
      cssCodeSplit: false,
    },
  },
});
