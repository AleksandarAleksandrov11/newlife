/**
 * Banner de cookies: se muestra en la primera visita, Aceptar / Rechazar, y se reabre desde
 * «Configurar cookies» (footer y política de cookies). Publica su alto en --cb-h para que la
 * barra CTA móvil se coloque encima sin solaparse.
 */
import { getConsent, saveConsent } from './consent';

const banner = document.getElementById('cookie-banner');
let returnFocus: HTMLElement | null = null;

function announce(open: boolean): void {
  const root = document.documentElement;
  root.dataset.cookieBanner = open ? 'open' : 'closed';
  const h = open && banner ? Math.ceil(banner.getBoundingClientRect().height) : 0;
  // En escritorio el banner flota en una esquina: la barra móvil no existe y no hace falta.
  const fullWidth = window.matchMedia('(max-width: 767.98px)').matches;
  if (h && fullWidth) root.style.setProperty('--cb-h', `${h}px`);
  else root.style.removeProperty('--cb-h');
  root.style.scrollPaddingBottom = h ? `${h + 90}px` : '';
}

function show(focus: boolean): void {
  if (!banner) return;
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  banner.hidden = false;
  announce(true);
  if (focus) banner.focus({ preventScroll: true });
}

function hide(): void {
  if (!banner || banner.hidden) return;
  const hadFocus = banner.contains(document.activeElement);
  banner.hidden = true;
  announce(false);
  if (hadFocus && returnFocus && returnFocus !== document.body && document.contains(returnFocus)) {
    returnFocus.focus({ preventScroll: true });
  }
}

banner?.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const action = target?.closest<HTMLElement>('[data-consent-action]')?.dataset.consentAction;
  if (action === 'accept') {
    saveConsent(true);
    hide();
  } else if (action === 'reject') {
    saveConsent(false);
    hide();
  }
});

// Esc cierra sin decidir (vuelve a salir en la siguiente visita).
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && banner && !banner.hidden) hide();
});

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target?.closest('[data-open-cookie-settings]')) return;
  event.preventDefault();
  show(true);
});

if (!getConsent()) show(false);
else announce(false);

// El alto cambia al cargar la fuente o al girar el móvil: se vuelve a publicar.
if (banner && 'ResizeObserver' in window) {
  new ResizeObserver(() => {
    if (!banner.hidden) announce(true);
  }).observe(banner);
}

window.addEventListener(
  'resize',
  () => {
    if (banner && !banner.hidden) announce(true);
  },
  { passive: true },
);
