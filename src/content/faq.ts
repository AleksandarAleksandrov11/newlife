/**
 * Preguntas frecuentes. Se usan en la sección #dudas y en el JSON-LD FAQPage.
 * Regla: ninguna cifra de precio.
 */

export interface Pregunta {
  pregunta: string;
  respuesta: string;
}

export const FAQ_TITULO = 'Preguntas frecuentes.';
export const FAQ_SUBTITULO = 'Lo que más nos preguntan antes de la primera llamada.';

export const FAQ: Pregunta[] = [
  {
    pregunta: '¿Cómo es la primera llamada?',
    respuesta:
      'Dura 20 minutos, es gratuita y no te compromete a nada. Es para conocernos: hablamos de tu momento, resolvemos tus dudas y te explico cómo sería el programa para ti y cuáles son los planes.',
  },
  {
    pregunta: '¿De verdad puede funcionar online?',
    // VALIDAR
    respuesta:
      'Sí, si es personal y constante. Tienes seguimiento diario y una evaluación cada semana, y siempre hay alguien al otro lado.',
  },
  {
    pregunta: 'Ya lo he intentado antes, incluso en un centro. ¿Tiene sentido?',
    respuesta:
      'Mucha gente llega así. Aquí el programa se diseña a partir de tu historia, y no solo se trabaja dejar la adicción, sino cómo vivir después.',
  },
  {
    pregunta: '¿Cuánto cuesta?',
    respuesta:
      'Es un programa de pago. Los planes y las condiciones te los explico en la primera llamada, con total transparencia y sin compromiso.',
  },
  {
    pregunta: '¿Es confidencial?',
    respuesta:
      'Sí. Tratamos tu información con total confidencialidad. Puedes ver los detalles en la política de privacidad.',
  },
  {
    pregunta: '¿Cuánto dura el programa?',
    respuesta: 'De forma orientativa, entre cinco y seis meses. Se adapta a cada persona.',
  },
  {
    pregunta: '¿Puede participar mi familia?',
    respuesta: 'Sí, siempre que tú quieras. Ofrecemos orientación y acompañamiento a la familia.',
  },
  {
    pregunta: '¿Sirve para el alcohol, la cocaína y otras drogas?',
    // VALIDAR
    respuesta:
      'Trabajamos adicciones y malos hábitos. En la llamada valoramos en qué punto estás. Si tu caso necesita atención médica o presencial, te lo diremos con honestidad.',
  },
  {
    pregunta: '¿Esto sustituye a un tratamiento médico o psicológico?',
    respuesta:
      'No. Es un programa de acompañamiento, hábitos y crecimiento personal. Si tomas medicación o sigues un tratamiento, no lo dejes sin hablar con tu médico.',
  },
  {
    pregunta: '¿Y si ahora mismo estoy en una situación de emergencia?',
    respuesta:
      'Llama al 112. Si tienes pensamientos de hacerte daño, llama al 024, la línea de atención a la conducta suicida, gratuita y disponible las 24 horas.',
  },
];
