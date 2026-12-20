import type { APIRoute } from 'astro';
import { CONFIG } from '../config';
import { FAQ } from '../content/faq';
import { PASOS, PROGRAMA } from '../content/home';

/** Resumen limpio de la web para modelos de lenguaje (https://llmstxt.org). Sin precios. */
export const GET: APIRoute = () => {
  const s = CONFIG.siteUrl;
  const body = `# New Life

> Programa online y personalizado para dejar las adicciones y los malos hábitos (alcohol, cocaína y otras drogas), con acompañamiento real día a día, cambio de hábitos, crecimiento personal y orientación para la familia. Lo dirige ${CONFIG.fundador.nombre}, que pasó por una adicción y salió de ella. Todo empieza con una primera llamada gratuita de ${CONFIG.llamada.minutos} minutos.

New Life no es un servicio sanitario y no sustituye a la atención médica ni psicológica. En una emergencia en España: 112. Si hay pensamientos suicidas: 024 (gratuito, 24 h).

## Qué incluye
${PROGRAMA.incluye.map((i) => `- ${i.titulo}: ${i.texto}`).join('\n')}
${PROGRAMA.pilares.map((p) => `- ${p}`).join('\n')}

## Cómo funciona
${PASOS.pasos.map((p, i) => `${i + 1}. ${p.titulo} ${p.texto}`).join('\n')}

Duración orientativa: entre cinco y seis meses. Es un programa de pago; los planes y las condiciones se explican en la primera llamada.

## Preguntas frecuentes
${FAQ.map((q) => `- ${q.pregunta} ${q.respuesta}`).join('\n')}

## Enlaces
- [Inicio](${s}/)
- [Reservar la primera llamada gratuita](${s}/#reservar)
- [Aviso legal](${s}/aviso-legal)
- [Política de privacidad](${s}/privacidad)
- [Política de cookies](${s}/cookies)

## Contacto
- Correo: ${CONFIG.contacto.email}
- Teléfono y WhatsApp: ${CONFIG.contacto.telefono}
${CONFIG.instagram.map((i) => `- Instagram: ${i.usuario} (${i.url})`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
