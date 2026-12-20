/**
 * En producción (VERCEL_ENV=production) no puede publicarse nada marcado como ejemplo:
 * ni testimonios inventados ni fotos de antes y después de muestra.
 * Este test compila un build de producción aparte (dist-prod) y revisa su HTML.
 */
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { TESTIMONIOS_DATOS } from '../src/content/testimonios';

function htmls(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return htmls(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

test.describe.configure({ mode: 'serial' });

test('el HTML de producción no contiene contenido de ejemplo', async () => {
  test.setTimeout(180_000);
  execSync('npx astro build', {
    env: { ...process.env, VERCEL_ENV: 'production', OUT_DIR: 'dist-prod', ASTRO_ADAPTER: 'node' },
    stdio: 'ignore',
  });
  const files = htmls('dist-prod');
  expect(files.length).toBeGreaterThanOrEqual(5);
  for (const f of files) {
    const html = readFileSync(f, 'utf8');
    expect(html, f).not.toContain('data-ejemplo');
    expect(html, f).not.toMatch(/tag-ejemplo|Foto de ejemplo|Retrato pendiente/);
    expect(html, f).not.toContain('id="testimonios"');
    for (const t of TESTIMONIOS_DATOS.filter((x) => x.ejemplo)) {
      expect(html, f).not.toContain(t.texto.slice(0, 40));
    }
    // Sin anclas rotas hacia secciones ocultas.
    for (const [, id] of html.matchAll(/href="\/?#([\w-]+)"/g)) {
      const index = readFileSync(join('dist-prod', 'client', 'index.html'), 'utf8');
      expect(index, `#${id}`).toContain(`id="${id}"`);
    }
  }
  // La analítica de Vercel solo se activa en producción.
  const index = readFileSync(join('dist-prod', 'client', 'index.html'), 'utf8');
  expect(index).toContain('data-analytics');
});
