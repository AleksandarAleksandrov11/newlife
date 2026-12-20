/**
 * Configuración central de la web: contacto, fundador, enlaces, calendario y datos legales.
 * Cambiando este archivo se actualiza toda la web (cabecera, footer, SEO, JSON-LD y legales).
 */

const env = import.meta.env;

/** Variable de entorno con valor por defecto: una variable vacía también usa el valor por defecto. */
const fromEnv = (value: unknown, fallback: string): string => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text || fallback;
};

/**
 * Entorno de Vercel en el momento del build: "production", "preview" o "development".
 * En local no existe. Se lee de process.env porque Vercel no la expone como PUBLIC_.
 */
const vercelEnv = typeof process !== 'undefined' ? (process.env.VERCEL_ENV ?? '') : '';

/** true solo en el build de producción de Vercel. */
export const IS_PRODUCTION = vercelEnv === 'production';

/**
 * El contenido marcado como ejemplo (testimonios y fotos de antes y después inventados) solo se
 * muestra en local y en Preview. En producción se oculta entero.
 */
export const MOSTRAR_EJEMPLOS = !IS_PRODUCTION;

/** Marcador visible para los datos que faltan. `npm run pending` los lista. */
export const PENDIENTE = 'PENDIENTE';

const AGENDA_ID =
  'AcZssZ2irMldp64Dwu9cuYZvp1bBNrGIgEY5bIrFDTbptA9uDAsjxfOVE24A2IDHFx1ZCeZXDvTOKWwL';

export const CONFIG = {
  /** Dominio de la web. En Vercel se fija con la variable SITE_URL. */
  siteUrl: fromEnv(env.SITE_URL, 'https://newlifesalud.com').replace(/\/+$/, ''),
  marca: 'New Life',
  eslogan: 'Salud · Mente · Cuerpo · Hábitos · Libertad',

  fundador: {
    /**
     * Nombre visible en la web. Titular legal: César Iván Millán Luna. El onboarding dice «César»
     * e Instagram «Iván Millán». Se cambia solo aquí.
     */
    nombre: 'Iván Millán',
    rol: 'Fundador de New Life',
    credencial: 'Coaching experto en adicciones y acompañamiento personal.',
  },

  contacto: {
    email: 'New.life.oficial3@gmail.com',
    telefono: '+34 694 57 38 02',
    telefonoE164: '+34694573802',
    whatsapp: 'https://wa.me/34694573802',
  },

  instagram: [
    { usuario: '@newlife.oficial_', url: 'https://www.instagram.com/newlife.oficial_/' },
    {
      usuario: '@cesarmillan.adicciones',
      url: 'https://www.instagram.com/cesarmillan.adicciones/',
    },
  ],

  calendario: {
    nombre: 'Reunión Inicial Gratuita',
    /** Enlace corto: abre la agenda en el navegador (enlace alternativo y <noscript>). */
    enlace: 'https://calendar.app.google/291TSe6vczVoEZAn7',
    agendaId: AGENDA_ID,
    /** URL de incrustación para el <iframe>. */
    embed: `https://calendar.google.com/calendar/appointments/schedules/${AGENDA_ID}?gv=true`,
  },

  llamada: {
    minutos: 20,
  },

  verificacion: {
    google: fromEnv(env.PUBLIC_GSC_VERIFICATION, ''),
    bing: fromEnv(env.PUBLIC_BING_VERIFICATION, ''),
  },

  legal: {
    /** Nombre completo del titular de la web. */
    titular: 'César Iván Millán Luna',
    nombreComercial: 'New Life',
    nif: '47289417Z',
    domicilio: 'C/ Fraternidad, n.º 2, 45600 Talavera de la Reina (Toledo)',
    pais: 'España',
    telefono: '+34 694 57 38 02',
    email: 'New.life.oficial3@gmail.com',
    actividad:
      'Programa online de acompañamiento para dejar las adicciones y los malos hábitos, cambio de hábitos y crecimiento personal',
    dominio: 'newlifesalud.com',
    ultimaActualizacion: '20 de diciembre de 2026',
  },
} as const;

export const SEO = {
  title: 'New Life · Programa online para dejar las adicciones',
  description:
    'Programa online personalizado para dejar las adicciones y los malos hábitos, con acompañamiento real y orientación familiar. Reserva tu primera llamada gratuita.',
  ogAlt:
    'New Life. Tu nueva vida empieza hoy. Programa online para dejar las adicciones y los malos hábitos.',
} as const;

/** El único CTA de la web. */
export const CTA = {
  texto: 'Reservar mi primera llamada gratuita',
  textoCorto: 'Llamada gratuita',
  textoBarra: 'Reservar primera llamada gratuita',
  microlinea: '20 min · Gratis · Sin compromiso',
  href: '#reservar',
} as const;
