import type { Page, Request } from '@playwright/test';

export const MOVIL = { width: 390, height: 844 };
export const ESCRITORIO = { width: 1440, height: 900 };

/** Simula el calendario: nunca se toca la agenda real en los tests. */
export async function simularCalendario(page: Page): Promise<void> {
  await page.route('https://calendar.google.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: '<!doctype html><html lang="es"><title>Agenda simulada</title><body><h1>Agenda simulada</h1></body></html>',
    }),
  );
}

/** Guarda una elección de cookies antes de cargar la página (sin banner). */
export async function conConsentimiento(page: Page, terceros: boolean): Promise<void> {
  await page.addInitScript((t) => {
    localStorage.setItem('nl_consent', JSON.stringify({ v: 1, terceros: t, ts: Date.now() }));
  }, terceros);
}

/** Peticiones que salen del servidor local. */
export function registrarExternas(page: Page): string[] {
  const externas: string[] = [];
  page.on('request', (req: Request) => {
    const url = req.url();
    if (!url.startsWith('http://127.0.0.1') && !url.startsWith('data:')) externas.push(url);
  });
  return externas;
}

/** Errores y avisos de consola (incluidas violaciones de CSP). */
export function registrarConsola(page: Page): string[] {
  const msgs: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') msgs.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => msgs.push(`pageerror: ${e.message}`));
  return msgs;
}

/** Espera a que termine el scroll suave. */
export async function esperarScroll(page: Page): Promise<number> {
  let last = -1;
  let same = 0;
  for (let i = 0; i < 80 && same < 5; i++) {
    await page.waitForTimeout(80);
    const y = await page.evaluate(() => Math.round(window.scrollY));
    same = y === last ? same + 1 : 0;
    last = y;
  }
  return last;
}

export const PAGINAS = ['/', '/aviso-legal', '/privacidad', '/cookies'];
