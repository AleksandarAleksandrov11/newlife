/**
 * Consentimiento de cookies.
 * - `nl_consent` = {v, terceros, ts}: la elección del banner (Aceptar / Rechazar). Caduca a los
 *   12 meses o si cambia la versión.
 * - `nl_calendario` = "1": la persona pulsó «Cargar calendario». Vale solo para el calendario.
 */

const CONSENT_KEY = 'nl_consent';
const CALENDAR_KEY = 'nl_calendario';
const VERSION = 1;
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
export const CONSENT_EVENT = 'nl:consent';

export type Consent = { v: number; terceros: boolean; ts: number };

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Almacenamiento bloqueado: la elección vale solo para esta página.
  }
}

let memoria: Consent | null = null;

export function getConsent(): Consent | null {
  const raw = read(CONSENT_KEY);
  if (!raw) return memoria;
  try {
    const d = JSON.parse(raw) as Partial<Consent>;
    if (
      d?.v !== VERSION ||
      typeof d.terceros !== 'boolean' ||
      typeof d.ts !== 'number' ||
      Date.now() - d.ts > MAX_AGE_MS
    ) {
      return null;
    }
    return { v: d.v, terceros: d.terceros, ts: d.ts };
  } catch {
    return null;
  }
}

export function saveConsent(terceros: boolean): Consent {
  const consent: Consent = { v: VERSION, terceros, ts: Date.now() };
  memoria = consent;
  write(CONSENT_KEY, JSON.stringify(consent));
  // Rechazar también retira el permiso que se dio solo para el calendario.
  if (!terceros) write(CALENDAR_KEY, null);
  document.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: consent }));
  return consent;
}

let calendarioMemoria = false;

export function allowCalendar(): void {
  calendarioMemoria = true;
  write(CALENDAR_KEY, '1');
}

export function calendarAllowed(): boolean {
  return getConsent()?.terceros === true || calendarioMemoria || read(CALENDAR_KEY) === '1';
}

export function onConsentChange(callback: (consent: Consent) => void): void {
  document.addEventListener(CONSENT_EVENT, (e) => callback((e as CustomEvent<Consent>).detail));
}
