# Plan de trabajo · newlifesalud.com

Landing informativa de una sola página para **New Life**, programa online para dejar las adicciones
y los malos hábitos. Objetivo único: que la persona (o un familiar) **reserve una primera llamada
gratuita de 20 minutos** con el Google Calendar incrustado.

## Punto de partida

- Repositorio vacío (solo `README.md`), remoto `origin` en GitHub conectado a Vercel. Se trabaja en
  `main` y se empuja tras cada commit que compila.
- **La carpeta `_brief/` no existe en el repositorio**: no hay flyer ni retrato del fundador. Se
  trabaja con la descripción del flyer de este encargo (colores, tipografía, eslogan, pack) y se
  dejan marcadores. Queda anotado en `PENDIENTES.md`.
- Referencia técnica: `vsl-rehabilitywod` (clonada en solo lectura fuera del repo). Se reutiliza su
  stack, `qa-server`, `nav-audit`, cabeceras de `vercel.json` y la estructura de las legales. No se
  copia nada de formularios, Apps Script, Meta, UTM ni `noindex`.

## Decisiones

| Tema | Decisión |
| --- | --- |
| Framework | Astro 5 estático + TypeScript strict, Tailwind v4 vía `@tailwindcss/vite` |
| Adaptador | `@astrojs/vercel` en Vercel; `@astrojs/node` solo para el servidor de QA local |
| Tipografía | **Outfit** (titulares, 700-800) + **Inter** (cuerpo), autoalojadas con Fontsource y respaldo de métrica ajustada |
| Imágenes de ambiente | Sin acceso a bancos de fotos desde este entorno. Se generan ilustraciones de ambiente (amanecer, montaña, persona de espaldas) sin caras reconocibles, y como respaldo degradados de marca. Origen anotado en `CREDITS.md` |
| Retrato del fundador | No está en `_brief/`. Mientras falte, la sección muestra una composición de marca (monograma) en vez de una foto inventada |
| Contenido de ejemplo | Testimonios y antes/después con `ejemplo: true`, etiqueta visible «Ejemplo», y **ocultos en producción** (`VERCEL_ENV === 'production'`). Test que falla si el HTML de producción contiene ejemplos |
| Calendario | Iframe de la agenda de Google cargado solo tras consentimiento (banner o botón «Cargar calendario»). Enlace alternativo siempre visible |
| Medición | Solo Vercel Web Analytics y Speed Insights, en producción, sin cookies |
| Precios | Ninguno en ninguna parte |
| Nombre del fundador | Solo en `src/config.ts` (`fundador.nombre`, por defecto «Iván Millán») |

## Fases

1. Lectura y plan (este documento).
2. Andamiaje: Astro, Tailwind, ESLint, Prettier, Playwright, `vercel.json`, `qa-server`.
3. Sistema de diseño (tokens) y logo SVG (monograma NL con línea de pulso + «new life»), favicons,
   manifest e imagen Open Graph.
4. Secciones en orden: Header, barra CTA móvil, Hero, Claves, ¿Te suena?, Enfoque, Programa, Cómo
   funciona, Familias, Mi historia (+ Antes/Después), Testimonios, FAQ, Reservar, Footer.
5. Legal (aviso legal, privacidad, cookies), banner de cookies, SEO técnico (sitemap, robots,
   llms.txt, JSON-LD), medición.
6. QA: build, check, lint, nav-audit, matriz de capturas Chromium/WebKit/Firefox, axe, Lighthouse,
   cabeceras, test de producción sin ejemplos.
7. `QA-REPORT.md` y README.

## Intención de búsqueda y mapa de palabras clave

| Palabra clave | Intención | Dónde se trabaja |
| --- | --- | --- |
| dejar las adicciones | Informativa / solución | `<title>`, H1 de apoyo (subtítulo), Hero, Enfoque |
| programa online para dejar las adicciones | Transaccional (servicio) | `<title>`, meta description, Hero, Programa, JSON-LD `Service` |
| ayuda con adicciones online | Transaccional | Enfoque («Por internet no puede funcionar»), FAQ 2 |
| dejar el alcohol | Informativa / solución | Programa (línea de temas), FAQ 8 |
| dejar la cocaína | Informativa / solución | Programa (línea de temas), FAQ 8 |
| dejar las drogas | Informativa / solución | Programa, FAQ 8 |
| cambiar de hábitos | Informativa | Programa (subtítulo), Cómo funciona paso 2 |
| coaching de adicciones | Navegacional / confianza | Mi historia (credencial), JSON-LD `Person` |
| orientación familiar adicciones | Informativa (familiares) | Familias, FAQ 7 |
| primera llamada gratuita | Transaccional | CTA, Cómo funciona paso 1, Reservar, FAQ 1 |
| adicciones sin ingresar | Comparativa | Enfoque y FAQ 3 (sin promesas: «otra vía», no sustituye a nadie) |

## Riesgos y cómo se cubren

- **Testimonios inventados publicados**: ocultos en producción + test automático.
- **Promesas de salud**: lista de palabras prohibidas revisada en el QA («cura», «garantizado»,
  «100 % efectivo»…), avisos 112 / 024 en FAQ y footer.
- **Cookies de Google sin consentimiento**: el iframe no existe en el HTML; se inserta por JS solo
  tras consentir. Test que comprueba que no hay peticiones a Google antes.
- **Iframe del calendario**: comprobado que la URL de incrustación responde 200 sin
  `X-Frame-Options`; se prueba la carga real sin reservar.
