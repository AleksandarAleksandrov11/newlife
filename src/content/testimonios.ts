/**
 * Testimonios.
 *
 * TODOS LOS DE ESTE ARCHIVO SON DE EJEMPLO (`ejemplo: true`): nombres inventados, sin cifras, sin
 * diagnósticos y sin promesas. Llevan la etiqueta visible «Ejemplo» y NO se publican en producción
 * (ver MOSTRAR_EJEMPLOS en src/config.ts). Para publicar testimonios reales: sustitúyelos por
 * testimonios reales con autorización por escrito y pon `ejemplo: false` en cada uno.
 */

export interface Testimonio {
  texto: string; // máx. 220 caracteres
  nombre: string; // nombre de pila + inicial
  contexto: string; // p. ej. «Hizo el programa». Sin diagnósticos.
  ejemplo: boolean;
}

export const TESTIMONIOS_DATOS: Testimonio[] = [
  {
    texto:
      'Lo que más me ayudó fue no sentirme solo. Cuando tenía un mal día, había alguien al otro lado que me respondía.',
    nombre: 'Javier M.',
    contexto: 'Hizo el programa',
    ejemplo: true,
  },
  {
    texto:
      'Llegué a la primera llamada sin creerme nada. Salí con la sensación de que por fin alguien me escuchaba sin juzgarme.',
    nombre: 'Laura G.',
    contexto: 'Hizo el programa',
    ejemplo: true,
  },
  {
    texto:
      'Tener cada día claro qué tocaba me quitó mucha ansiedad. No era hacerlo perfecto, era hacerlo cada día.',
    nombre: 'Sergio R.',
    contexto: 'Hizo el programa',
    ejemplo: true,
  },
  {
    texto:
      'Como madre, me sirvió entender cómo acompañar sin agobiar. Nos dieron pautas que todavía usamos en casa.',
    nombre: 'Carmen L.',
    contexto: 'Familiar de una persona que hizo el programa',
    ejemplo: true,
  },
  {
    texto:
      'El diario me costó al principio. Ahora leo las primeras semanas y veo todo lo que ha cambiado.',
    nombre: 'Daniel P.',
    contexto: 'Hizo el programa',
    ejemplo: true,
  },
  {
    texto:
      'Había probado otras cosas antes. Aquí el plan se adaptó a mi vida y no al revés, y eso marcó la diferencia para mí.',
    nombre: 'Marta S.',
    contexto: 'Hizo el programa',
    ejemplo: true,
  },
  {
    texto:
      'Hablar con alguien que había pasado por lo mismo me dio una confianza que no había sentido antes.',
    nombre: 'Rubén A.',
    contexto: 'Hizo el programa',
    ejemplo: true,
  },
  {
    texto:
      'Las evaluaciones de cada semana me ayudaron a ver los avances pequeños, que son los que al final suman.',
    nombre: 'Andrea V.',
    contexto: 'Hizo el programa',
    ejemplo: true,
  },
];
