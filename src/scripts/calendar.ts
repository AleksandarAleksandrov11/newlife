/**
 * Calendario de Google incrustado. El <iframe> solo se crea si hay permiso:
 * cookies aceptadas en el banner o clic en «Cargar calendario» (que se recuerda).
 * Si después se rechazan las cookies, se quita el iframe.
 */
import { allowCalendar, calendarAllowed, onConsentChange } from './consent';

const card = document.querySelector<HTMLElement>('[data-calendar]');
const placeholder = card?.querySelector<HTMLElement>('[data-calendar-placeholder]');
const loadBtn = card?.querySelector<HTMLButtonElement>('[data-calendar-load]');

function load(): void {
  if (!card || card.querySelector('iframe')) return;
  const iframe = document.createElement('iframe');
  iframe.src = card.dataset.src ?? '';
  iframe.title = card.dataset.title ?? 'Calendario';
  iframe.loading = 'lazy';
  iframe.setAttribute('frameborder', '0');
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  if (placeholder) placeholder.hidden = true;
  card.classList.add('is-loaded');
  card.append(iframe);
}

function unload(): void {
  if (!card) return;
  card.querySelector('iframe')?.remove();
  card.classList.remove('is-loaded');
  if (placeholder) placeholder.hidden = false;
}

if (card) {
  if (loadBtn) loadBtn.hidden = false;
  loadBtn?.addEventListener('click', () => {
    allowCalendar();
    load();
    card.querySelector('iframe')?.focus();
  });
  if (calendarAllowed()) load();
  onConsentChange((c) => {
    if (c.terceros) load();
    else unload();
  });
}
