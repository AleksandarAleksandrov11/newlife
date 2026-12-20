/**
 * Datos estructurados (un solo @graph). Sin tipos médicos, sin precios, sin reseñas ni
 * aggregateRating. Todo sale de config.ts y content/, así que coincide con lo visible.
 */
import { CONFIG, SEO } from '../config';
import { FAQ } from '../content/faq';
import { PROGRAMA } from '../content/home';

export function buildJsonLd(): Record<string, unknown> {
  const url = `${CONFIG.siteUrl}/`;
  const org = `${url}#organizacion`;
  const web = `${url}#web`;
  const page = `${url}#pagina`;
  const person = `${url}#fundador`;
  const service = `${url}#programa-servicio`;
  const sameAs = CONFIG.instagram.map((i) => i.url);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': org,
        name: 'New Life',
        url,
        logo: {
          '@type': 'ImageObject',
          url: `${CONFIG.siteUrl}/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: `${CONFIG.siteUrl}/og.jpg`,
        slogan: 'Disciplina hoy, resultados mañana.',
        email: CONFIG.contacto.email,
        telephone: CONFIG.contacto.telefonoE164,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          telephone: CONFIG.contacto.telefonoE164,
          email: CONFIG.contacto.email,
          areaServed: 'ES',
          availableLanguage: 'es',
        },
        founder: { '@id': person },
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': web,
        url,
        name: 'New Life',
        inLanguage: 'es-ES',
        publisher: { '@id': org },
      },
      {
        '@type': 'WebPage',
        '@id': page,
        url,
        name: SEO.title,
        description: SEO.description,
        inLanguage: 'es-ES',
        isPartOf: { '@id': web },
        about: { '@id': service },
        primaryImageOfPage: { '@type': 'ImageObject', url: `${CONFIG.siteUrl}/og.jpg` },
      },
      {
        '@type': 'Person',
        '@id': person,
        name: CONFIG.fundador.nombre,
        jobTitle: 'Fundador de New Life. Coaching experto en adicciones y acompañamiento personal',
        worksFor: { '@id': org },
        sameAs: [CONFIG.instagram[1]?.url].filter(Boolean),
      },
      {
        '@type': 'Service',
        '@id': service,
        name: 'Programa online para dejar las adicciones y los malos hábitos',
        serviceType: 'Programa online de acompañamiento, cambio de hábitos y crecimiento personal',
        description:
          'Programa online personalizado de cinco a seis meses (orientativo) para dejar las adicciones y los malos hábitos, con acompañamiento día a día, evaluación semanal y orientación familiar.',
        provider: { '@id': org },
        areaServed: { '@type': 'Country', name: 'España', identifier: 'ES' },
        availableLanguage: 'es',
        availableChannel: {
          '@type': 'ServiceChannel',
          name: 'Online',
          serviceUrl: `${url}#reservar`,
          servicePhone: CONFIG.contacto.telefonoE164,
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Qué incluye el programa',
          itemListElement: PROGRAMA.incluye.map((i) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: i.titulo, description: i.texto },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#dudas`,
        isPartOf: { '@id': page },
        mainEntity: FAQ.map((q) => ({
          '@type': 'Question',
          name: q.pregunta,
          acceptedAnswer: { '@type': 'Answer', text: q.respuesta },
        })),
      },
    ],
  };
}
