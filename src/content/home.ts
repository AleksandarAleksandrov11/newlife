/**
 * Textos de la página principal, sección a sección.
 * Los textos marcados con «// VALIDAR» los tiene que aprobar el cliente (ver PENDIENTES.md).
 * Regla: ningún precio, en ninguna parte.
 */

export const NAV = [
  { href: '#programa', texto: 'Programa' },
  { href: '#como-funciona', texto: 'Cómo funciona' },
  { href: '#historia', texto: 'Mi historia' },
  { href: '#dudas', texto: 'Dudas' },
] as const;

export const HERO = {
  titulo: 'Tu nueva vida',
  tituloAcento: 'empieza hoy.',
  subtitulo:
    'Un programa online para dejar las adicciones y los malos hábitos, con acompañamiento real de principio a fin. No vas a estar solo.',
  garantias: ['20 minutos', 'Gratis', 'Sin compromiso', 'Confidencial'],
  secundario: { texto: 'Ver cómo funciona', href: '#como-funciona' },
  chip: 'Primera llamada gratuita · 20 min',
  pie: 'Fundador de New Life',
} as const;

export const RECONOCES = {
  titulo: 'Si has llegado hasta aquí, quizá ya lo has intentado casi todo.',
  intro: 'Estos pensamientos aparecen muy a menudo antes de pedir ayuda.',
  pensamientos: [
    'Ya lo he intentado todo y nada me funciona.',
    'Estuve en un centro y no me funcionó.',
    'No me creo que se pueda salir de esto por internet.',
    'No tengo los recursos.',
    'A veces pienso que necesito ayuda, pero creo que puedo salir solo.',
  ],
  cierre:
    'Son pensamientos muy comunes y no significan que no tengas solución. Significa que te falta un plan hecho a tu medida y alguien a tu lado cada día.',
} as const;

export const ENFOQUE = {
  titulo: 'Tres ideas que conviene revisar.',
  ideas: [
    {
      mito: 'Salir solo es lo normal',
      texto:
        'Dejarlo es difícil, y casi nadie lo consigue sin apoyo. Pedir ayuda no es debilidad: es lo que de verdad funciona.',
    },
    {
      mito: 'Dejar la sustancia es llegar a la meta',
      texto:
        'Es solo el primer paso. Lo que hace que dure es aprender a vivir sin ella, a gestionar lo que llegue y a querer la vida que estás construyendo.',
    },
    {
      mito: 'Por internet no puede funcionar',
      // VALIDAR
      texto:
        'Un programa online es tan cercano como lo sea quien lo lleva: seguimiento diario, llamadas y alguien que responde. Y lo haces desde casa, sin parar tu vida.',
    },
  ],
  destacado:
    'No nos centramos solo en que dejes las adicciones. Nos centramos en que, cuando las hayas dejado, seas feliz con tu nueva vida.',
} as const;

export const PROGRAMA = {
  titulo: 'Qué incluye el programa.',
  subtitulo: 'Todo lo que necesitas para cambiar de hábitos, con alguien al lado.',
  incluye: [
    {
      icono: 'calendar-days',
      titulo: 'Programa semanal',
      texto: 'De lunes a domingo. Cada día sabes qué toca.',
    },
    {
      icono: 'sprout',
      titulo: 'Ejercicios diarios de crecimiento personal',
      texto: 'Pequeñas tareas que construyen hábitos nuevos.',
    },
    {
      icono: 'chart-line',
      titulo: 'Seguimiento de hábitos',
      texto: 'Ves tu avance y corriges a tiempo.',
    },
    {
      icono: 'notebook-pen',
      titulo: 'Diario personal de evolución',
      texto: 'Para ponerle palabras a lo que sientes y ver cuánto has cambiado.',
    },
    {
      icono: 'clipboard-check',
      titulo: 'Evaluación semanal',
      texto: 'Cada semana revisamos cómo vas y ajustamos el plan.',
    },
    {
      icono: 'sunrise',
      titulo: 'Material motivacional',
      texto: 'Para los días en los que cuesta más.',
    },
  ],
  pilares: [
    { icono: 'handshake', titulo: 'Acompañamiento', texto: 'personalizado, de principio a fin' },
    { icono: 'shield-check', titulo: 'Apoyo profesional', texto: 'continuo cuando hace falta' },
    {
      icono: 'sprout',
      titulo: 'Herramientas',
      texto: 'para una vida sin adicciones y con hábitos saludables',
    },
  ],
  // VALIDAR
  temas: 'Trabajamos adicciones y malos hábitos, como el alcohol, la cocaína y otras drogas.',
} as const;

export const PASOS = {
  titulo: 'Cómo funciona.',
  subtitulo: 'Cuatro pasos, a tu ritmo y con alguien al lado en cada uno.',
  pasos: [
    {
      titulo: 'Una llamada gratuita de 20 minutos.',
      texto:
        'Para conocernos de tú a tú. Me cuentas en qué momento estás y te explico cómo puedo ayudarte, y cuáles son los planes. Sin compromiso.',
    },
    {
      titulo: 'Un plan hecho a tu medida.',
      texto:
        'Con tu historia, diseñamos el programa: hábitos, rutinas, disciplina y, si hace falta, apoyo profesional.',
    },
    {
      titulo: 'Acompañamiento día a día.',
      texto:
        'Entre cinco y seis meses con seguimiento diario y una evaluación cada semana. No vas a estar solo en ningún momento.',
    },
    {
      titulo: 'Tu nueva vida.',
      texto:
        'Aprendes a disfrutar de una vida sin malos hábitos y a manejar lo que llegue sin recurrir a las sustancias.',
    },
  ],
} as const;

export const FAMILIA = {
  antetitulo: 'Para familias',
  titulo: 'Cuando una persona cae, la familia cae con ella. Por eso también te acompañamos a ti.',
  texto:
    'Ofrecemos orientación y guía para toda la familia, porque el cambio es más fuerte en equipo. Participamos siempre que la persona lo quiera.',
  frase: 'Construyendo juntos una vida más saludable.',
  boton: 'Soy familiar y quiero hablar',
} as const;

export const HISTORIA = {
  antetitulo: 'Mi historia',
  titulo: 'Quien te acompaña ha pasado por ahí.',
  // VALIDAR
  parrafos: [
    'Yo también estuve perdido. Me costó salir y lo conseguí con un método.',
    'No voy a contarte aquí toda mi vida, porque cada persona tiene la suya y a cada uno le funciona algo distinto. Por eso este programa es estructurado y personalizado al cien por cien.',
    'Lo que sí te digo es que se sale, y que después se puede vivir bien.',
  ],
  antesDespues: {
    titulo: 'El cambio también se ve.',
    antes: 'Antes',
    despues: 'Hoy',
  },
} as const;

export const TESTIMONIOS = {
  titulo: 'Lo que cuentan quienes dieron el paso.',
} as const;

export const RESERVAR = {
  titulo: 'Reserva tu primera llamada gratuita.',
  subtitulo:
    '20 minutos para conocernos, gratis y sin compromiso. Elige el día y la hora que mejor te vengan.',
  queTitulo: 'Qué pasa en la llamada',
  puntos: [
    'Me cuentas cómo estás y qué quieres cambiar.',
    'Te explico cómo puedo ayudarte y cómo sería el programa.',
    'Te cuento los planes. Decides tú, sin presión.',
  ],
  calendarioTitulo: 'Agenda de New Life para reservar la primera llamada gratuita',
  cargar: 'Cargar calendario',
  aviso:
    'El calendario es de Google y puede usar cookies. Se carga solo si lo pides o si aceptas las cookies.',
  abrir: 'Abrir en Google Calendar',
  abrirPestana: '¿Prefieres abrirlo en otra pestaña?',
  micro: 'Es gratuito y confidencial.',
} as const;

export const FOOTER = {
  eslogan: 'Disciplina hoy, resultados mañana.',
  lema: 'Aprende a disfrutar de tu nueva vida sin malos hábitos.',
  avisoSalud:
    'New Life es un programa de acompañamiento, hábitos y crecimiento personal. No sustituye a la atención médica ni psicológica. Si tomas medicación o sigues un tratamiento, no lo dejes sin hablar con tu médico.',
  avisoEmergencia:
    'En una emergencia, llama al 112. Si tienes pensamientos de hacerte daño, llama al 024 (atención a la conducta suicida, gratuito y 24 horas).',
} as const;

export const FOTOS = {
  ventana: 'Silueta de una persona sentada sola junto a una ventana, en penumbra',
  agobio: 'Silueta de una persona con la cabeza apoyada en la mano junto a unas persianas',
  amanecer: 'Silueta de una persona sobre una cima, mirando el amanecer',
  cima: 'Silueta de una persona de pie sobre una roca con montañas al fondo',
  familia: 'Dos personas caminando de la mano por un sendero al atardecer, vistas de espaldas',
  espalda: 'Iván Millán, fundador de New Life, visto de espaldas con la camiseta del logo',
} as const;

export const CIERRE = {
  titulo: 'El primer paso son 20 minutos.',
  texto: 'Una llamada gratuita, sin compromiso, para conocernos.',
} as const;
