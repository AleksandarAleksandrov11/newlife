# New Life · newlifesalud.com

Landing informativa de una sola página (más legales y 404) de **New Life**, programa online para
dejar las adicciones y los malos hábitos. Un único objetivo: que la persona o un familiar
**reserve la primera llamada gratuita de 20 minutos** con el Google Calendar incrustado.

Se indexa en Google. No tiene formularios, base de datos, Meta Pixel, Google Analytics ni UTM.

## Stack

| Pieza      | Elección                                                                                     |
| ---------- | -------------------------------------------------------------------------------------------- |
| Framework  | Astro 5 estático, TypeScript `strict`                                                        |
| Estilos    | Tailwind CSS v4 (`@tailwindcss/vite`), tokens en `src/styles/global.css`                     |
| Despliegue | Vercel (`@astrojs/vercel`); `@astrojs/node` solo para el QA local                            |
| JS         | TypeScript sin framework (banner de cookies, calendario, cabecera, barra móvil, apariciones) |
| Fuentes    | Outfit (titulares) e Inter (texto), autoalojadas, con respaldo de métrica ajustada           |
| Iconos     | `@lucide/astro`                                                                              |
| Medición   | Vercel Web Analytics y Speed Insights (sin cookies), solo en producción                      |
| Calidad    | ESLint, Prettier, `astro check`, Playwright, axe-core, Lighthouse                            |

## Comandos

```bash
npm install
npm run dev            # desarrollo en http://localhost:4321
npm run build          # build para Vercel
npm run build:qa       # build con @astrojs/node para el QA local
npm run qa:server      # sirve el build de QA aplicando vercel.json (cabeceras, 404…)
npm test               # tests de Playwright (requiere build:qa)
npm run qa:nav         # auditoría de enlaces, anclas, CTA y elementos tapados
npm run qa:screens     # capturas en 14 tamaños + casos especiales → qa/screenshots
npm run qa:lighthouse  # Lighthouse móvil y escritorio → qa/lighthouse
npm run qa             # check + lint + formato + build:qa + tests + nav
npm run pending        # lista textos por validar, ejemplos y fotos que faltan
npm run brand          # regenera logo, favicons, iconos e imagen OG
```

## Estructura

```
src/config.ts           Contacto, fundador, calendario, datos legales, SEO y CTA
src/content/            Todos los textos: home.ts, faq.ts, testimonios.ts
src/components/         Una pieza por sección (Hero, Programa, Faq, Reservar…)
src/layouts/            Base (head, SEO, banner) y Legal
src/pages/              index, aviso-legal, privacidad, cookies, 404, sitemap.xml, robots.txt, llms.txt
src/scripts/            consent, cookie-banner, calendar, ui, insights
src/lib/                jsonld.ts (datos estructurados) y fotos.ts (fotos opcionales)
src/assets/brand/       Logo en SVG (generado por scripts/brand.mjs)
src/assets/fundador/    Retrato y fotos de antes/hoy (opcionales)
scripts/                brand, pending, qa-server, nav-audit, screens, lighthouse
tests/                  Playwright
qa/                     Capturas e informes de Lighthouse
```

## Variables de entorno

Ver `.env.example`. En Vercel:

| Variable                   | Para qué                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------ |
| `SITE_URL`                 | `https://newlifesalud.com` (canonical, sitemap, OG). Es también el valor por defecto |
| `PUBLIC_GSC_VERIFICATION`  | Opcional. Valor de la meta de verificación de Google Search Console                  |
| `PUBLIC_BING_VERIFICATION` | Opcional. Valor de la meta de verificación de Bing                                   |

`VERCEL_ENV` la pone Vercel sola. Con `production` se ocultan los ejemplos y se activa la analítica.

## Cómo cambiar cosas

- **Textos:** `src/content/home.ts` (secciones), `src/content/faq.ts` (preguntas, también van al
  JSON-LD) y `src/content/testimonios.ts`. Ningún componente tiene texto suelto. **Nunca pongas
  precios**: los planes se explican en la llamada.
- **Contacto, nombre del fundador, datos legales:** `src/config.ts`. El nombre visible del
  fundador está en `fundador.nombre`; los datos del titular en `legal`.
- **Retrato del fundador:** deja la foto en `src/assets/fundador/retrato.jpg` (vertical, 4:5,
  mínimo 960 px de ancho). Se optimiza sola en AVIF y WebP. Sin ella se muestra el logo.
- **Agenda de Calendar:** en `src/config.ts` → `calendario`: `enlace` (enlace corto que se abre en
  otra pestaña) y `agendaId` (el ID de la agenda; la URL de incrustación se construye sola). Si
  cambias de agenda, abre el enlace corto y copia el ID de la URL a la que redirige
  (`…/appointments/schedules/<ID>`).
- **Logo:** `npm run brand` lo regenera desde `scripts/brand.mjs`. Si el cliente tiene el original
  en vectorial, sustituye los SVG de `src/assets/brand/` y los iconos de `public/`.

## Testimonios y fotos de ejemplo → reales

Mientras no haya contenido real, los testimonios y las fotos de antes y hoy son **de ejemplo**:
llevan la etiqueta visible «Ejemplo», van marcados con `ejemplo: true` y **solo se ven en local y en
los despliegues Preview**. En producción la sección de testimonios y el bloque de antes/hoy no se
renderizan. El test `tests/produccion.spec.ts` falla si el HTML de producción contiene algo de
ejemplo.

Para publicar contenido real:

1. **Testimonios:** en `src/content/testimonios.ts`, sustituye los textos por testimonios reales
   **con autorización por escrito** (nombre de pila e inicial, sin diagnósticos ni cifras, máx. 220
   caracteres) y pon `ejemplo: false` en cada uno. Borra los que sigan siendo de ejemplo.
2. **Antes y hoy:** deja `antes.jpg` y `despues.jpg` (con autorización) en `src/assets/fundador/`.
   Con las dos fotos el bloque se muestra con ellas, también en producción.
3. `npm run pending` debe dejar de listarlos.

No añadas reseñas ni `aggregateRating` al JSON-LD.

## Dominio newlifesalud.com en Vercel

1. Vercel → proyecto → _Settings → Domains_: añade `newlifesalud.com` y `www.newlifesalud.com`.
2. En el DNS del dominio: registro `A` de `@` a `76.76.21.21` y `CNAME` de `www` a
   `cname.vercel-dns.com` (o los valores que muestre Vercel).
3. Marca `newlifesalud.com` como principal y `www` como redirección permanente (308) a él.
   `vercel.json` incluye además una redirección de `www` al apex como respaldo.
4. Variable `SITE_URL=https://newlifesalud.com` en _Production_.
5. Da de alta el dominio en Google Search Console y Bing (por DNS o con las variables de
   verificación) y envía `https://newlifesalud.com/sitemap.xml`.

## Seguridad y privacidad

`vercel.json` define HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`
y una CSP estricta (`script-src 'self'`, sin `unsafe-inline` en scripts; `frame-src` solo para
`calendar.google.com`). El iframe del calendario no está en el HTML: se crea solo tras aceptar las
cookies o pulsar «Cargar calendario».

Más detalle en `PLAN.md`, `PENDIENTES.md`, `CREDITS.md` y `QA-REPORT.md`.
