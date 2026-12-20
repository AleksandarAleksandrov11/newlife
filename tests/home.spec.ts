import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  ESCRITORIO,
  MOVIL,
  PAGINAS,
  conConsentimiento,
  esperarScroll,
  registrarConsola,
  registrarExternas,
  simularCalendario,
} from './helpers';

test.describe('Consentimiento y calendario', () => {
  test('no se pide nada a Google antes de consentir y el banner aparece', async ({ page }) => {
    const externas = registrarExternas(page);
    await page.goto('/');
    await expect(page.locator('#cookie-banner')).toBeVisible();
    await page.locator('#reservar').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(page.locator('#reservar iframe')).toHaveCount(0);
    expect(externas.filter((u) => /google|gstatic/.test(u))).toEqual([]);
  });

  test('Aceptar carga el calendario y se recuerda', async ({ page }) => {
    await simularCalendario(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Aceptar' }).click();
    await expect(page.locator('#cookie-banner')).toBeHidden();
    const iframe = page.locator('#reservar iframe');
    await expect(iframe).toHaveAttribute('src', /calendar\.google\.com\/calendar\/appointments/);
    await iframe.scrollIntoViewIfNeeded();
    await expect(page.frameLocator('#reservar iframe').getByText('Agenda simulada')).toBeVisible();
    await page.reload();
    await expect(page.locator('#cookie-banner')).toBeHidden();
    await expect(page.locator('#reservar iframe')).toHaveCount(1);
  });

  test('Rechazar no carga el calendario; «Cargar calendario» sí y se recuerda', async ({
    page,
  }) => {
    await simularCalendario(page);
    const externas = registrarExternas(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Rechazar' }).click();
    await page.locator('#reservar').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await expect(page.locator('#reservar iframe')).toHaveCount(0);
    expect(externas.filter((u) => /google/.test(u))).toEqual([]);
    await page.getByRole('button', { name: 'Cargar calendario' }).click();
    await expect(page.locator('#reservar iframe')).toHaveCount(1);
    await page.reload();
    await expect(page.locator('#reservar iframe')).toHaveCount(1);
  });

  test('«Configurar cookies» reabre el banner y rechazar quita el calendario', async ({ page }) => {
    await simularCalendario(page);
    await conConsentimiento(page, true);
    await page.goto('/');
    await expect(page.locator('#reservar iframe')).toHaveCount(1);
    await page.getByRole('link', { name: 'Configurar cookies' }).click();
    await expect(page.locator('#cookie-banner')).toBeVisible();
    await page.getByRole('button', { name: 'Rechazar' }).click();
    await expect(page.locator('#reservar iframe')).toHaveCount(0);
    expect(page.url()).not.toContain('/cookies');
  });

  test('el enlace alternativo del calendario está siempre y abre en pestaña nueva', async ({
    page,
  }) => {
    await page.goto('/');
    for (const name of ['Abrir en Google Calendar', '¿Prefieres abrirlo en otra pestaña?']) {
      const a = page.getByRole('link', { name: new RegExp(name.replace(/[?¿]/g, '.')) });
      await expect(a).toHaveAttribute('href', 'https://calendar.app.google/291TSe6vczVoEZAn7');
      await expect(a).toHaveAttribute('target', '_blank');
      await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});

for (const [nombre, viewport] of [
  ['móvil', MOVIL],
  ['escritorio', ESCRITORIO],
] as const) {
  test.describe(`Navegación (${nombre})`, () => {
    test.use({ viewport });

    test('todos los CTA «Reservar» dejan #reservar bajo la cabecera', async ({ page }) => {
      await conConsentimiento(page, false);
      await page.goto('/');
      const ctas = await page
        .locator('a[href="#reservar"]')
        .evaluateAll((els) =>
          els.map((el, i) => ({ i, visible: (el as HTMLElement).offsetParent !== null })),
        );
      expect(ctas.length).toBeGreaterThanOrEqual(7);
      for (const { i, visible } of ctas) {
        if (!visible) continue;
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(150);
        const a = page.locator('a[href="#reservar"]').nth(i);
        if (!(await a.isVisible())) continue;
        await a.scrollIntoViewIfNeeded();
        await a.click();
        await esperarScroll(page);
        const { top, header } = await page.evaluate(() => ({
          top: document.getElementById('reservar-title')!.getBoundingClientRect().top,
          header: document.querySelector('[data-header]')!.getBoundingClientRect().bottom,
        }));
        expect(top, `CTA ${i}`).toBeGreaterThanOrEqual(header);
        expect(top, `CTA ${i}`).toBeLessThan(header + 120);
      }
    });

    test('el menú lleva a cada sección sin que la cabecera tape el título', async ({ page }) => {
      await conConsentimiento(page, false);
      await page.goto('/');
      for (const id of ['programa', 'como-funciona', 'historia', 'dudas']) {
        await page.evaluate(() => window.scrollTo(0, 0));
        // En móvil no hay menú: se usa el del footer.
        const link =
          nombre === 'escritorio'
            ? page.locator(`header nav a[href="#${id}"]`)
            : page.locator(`footer nav a[href="#${id}"]`);
        await link.click();
        await esperarScroll(page);
        const { top, header } = await page.evaluate((s) => {
          const h = document.querySelector(`#${s} h2`)!;
          return {
            top: h.getBoundingClientRect().top,
            header: document.querySelector('[data-header]')!.getBoundingClientRect().bottom,
          };
        }, id);
        expect(top, id).toBeGreaterThanOrEqual(header);
      }
    });

    test('sin scroll horizontal en ninguna página', async ({ page }) => {
      for (const p of PAGINAS) {
        await page.goto(p);
        const sw = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(sw, p).toBeLessThanOrEqual(viewport.width);
      }
    });
  });
}

test.describe('Barra CTA móvil', () => {
  test.use({ viewport: MOVIL });

  test('aparece al navegar, se oculta en #reservar y no tapa el footer', async ({ page }) => {
    await conConsentimiento(page, false);
    await page.goto('/');
    const bar = page.locator('[data-sticky]');
    await expect(bar).toHaveClass(/is-hidden/);
    await page.locator('#programa').scrollIntoViewIfNeeded();
    await expect(bar).not.toHaveClass(/is-hidden/);
    await expect(bar).toContainText('Reservar primera llamada gratuita');
    await expect(bar).toContainText('20 min · Gratis · Sin compromiso');
    await page.locator('#reservar-title').scrollIntoViewIfNeeded();
    await expect(bar).toHaveClass(/is-hidden/);
    // Al final de la página el body reserva el alto de la barra.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const pad = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.body).paddingBottom),
    );
    expect(pad).toBeGreaterThanOrEqual(70);
  });

  test('con el banner de cookies abierto la barra queda encima, sin solaparse', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator('#programa').scrollIntoViewIfNeeded();
    const bar = page.locator('[data-sticky] a');
    await expect(bar).toBeVisible();
    await page.waitForTimeout(600); // fin de la transición de entrada
    const b = (await page.locator('#cookie-banner').boundingBox())!;
    const s = (await bar.boundingBox())!;
    expect(s.y + s.height).toBeLessThanOrEqual(b.y + 1);
  });

  test('no existe en escritorio', async ({ page }) => {
    await page.setViewportSize(ESCRITORIO);
    await page.goto('/');
    await expect(page.locator('[data-sticky]')).toBeHidden();
  });
});

test.describe('FAQ', () => {
  test('abre y cierra con ratón y teclado', async ({ page }) => {
    await conConsentimiento(page, false);
    await page.goto('/');
    const first = page.locator('#dudas details').first();
    const summary = first.locator('summary');
    await summary.click();
    await expect(first).toHaveAttribute('open', '');
    await summary.click();
    await expect(first).not.toHaveAttribute('open', '');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('open', '');
    await page.keyboard.press('Space');
    await expect(first).not.toHaveAttribute('open', '');
  });
});

test.describe('Carrusel de testimonios', () => {
  test('se mueve a la izquierda y se pausa con el ratón, el foco y el botón', async ({ page }) => {
    await conConsentimiento(page, false);
    await page.goto('/');
    const track = page.locator('.marquee-track');
    await page.locator('#testimonios-title').evaluate((el) => el.scrollIntoView());
    const x = () =>
      track.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);
    const a = await x();
    await page.waitForTimeout(700);
    const b = await x();
    expect(b).toBeLessThan(a);
    // La animación recorre exactamente la mitad (las dos copias miden lo mismo).
    const [w1, w2] = await page
      .locator('.marquee-group')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
    expect(Math.abs(w1! - w2!)).toBeLessThan(0.5);
    await page.locator('.marquee').hover();
    const c = await x();
    await page.waitForTimeout(500);
    expect(await x()).toBeCloseTo(c, 0);
    await page.mouse.move(0, 0);
    await page.getByRole('button', { name: 'Pausar el carrusel' }).click();
    const d = await x();
    await page.waitForTimeout(500);
    expect(await x()).toBeCloseTo(d, 0);
    await expect(page.getByRole('button', { name: 'Reanudar el carrusel' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('con menos movimiento queda estático y con scroll manual', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: MOVIL });
    const page = await ctx.newPage();
    await page.goto('/');
    const marquee = page.locator('.marquee');
    const anim = await page
      .locator('.marquee-track')
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe('none');
    expect(await marquee.evaluate((el) => getComputedStyle(el).overflowX)).toBe('auto');
    expect(await marquee.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await expect(page.locator('.marquee-group[data-copia="1"]')).toBeHidden();
    await ctx.close();
  });
});

test.describe('Sin JavaScript', () => {
  test('la web se lee entera y los CTA llevan a #reservar', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: MOVIL });
    const page = await ctx.newPage();
    await page.goto('/');
    for (const id of ['inicio', 'programa', 'como-funciona', 'historia', 'dudas', 'reservar']) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    const op = await page
      .locator('[data-reveal]')
      .evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
    expect(op).toBe(0);
    await page.locator('[data-cta="hero"]').click();
    await page.waitForTimeout(600);
    expect(page.url()).toContain('#reservar');
    await expect(
      page.getByRole('link', { name: /Abrir en Google Calendar/ }).first(),
    ).toBeVisible();
    // La barra móvil se ve y el body reserva su alto (sin JS también).
    await expect(page.locator('[data-sticky]')).toBeVisible();
    const pad = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.body).paddingBottom),
    );
    expect(pad).toBeGreaterThanOrEqual(70);
    await expect(page.locator('#cookie-banner')).toBeHidden();
    await ctx.close();
  });
});

test.describe('Calidad de todas las páginas', () => {
  for (const ruta of PAGINAS) {
    test(`${ruta}: sin errores de consola, un h1 y axe sin infracciones`, async ({ page }) => {
      const consola = registrarConsola(page);
      await simularCalendario(page);
      await page.goto(ruta);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('h1')).toHaveCount(1);
      // Con todo visible (las animaciones de entrada no cuentan como bajo contraste).
      await page.evaluate(() =>
        document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-visible')),
      );
      await page.waitForTimeout(900);
      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`),
      ).toEqual([]);
      expect(consola).toEqual([]);
    });
  }

  test('404 responde con código 404', async ({ request }) => {
    const res = await request.get('/no-existe');
    expect(res.status()).toBe(404);
    expect(await res.text()).toContain('Esta página no existe');
  });
});
