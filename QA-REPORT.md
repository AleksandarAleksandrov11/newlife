# Informe de QA · newlifesalud.com

Fecha: 20 de diciembre de 2026. Build revisado: último commit de `main`.

## Resumen

| Área | Resultado |
| --- | --- |
| Build, `astro check`, ESLint, Prettier | Sin errores ni avisos |
| Tests de Playwright (`npm test`) | **31/31 pasan** (Chromium) |
| Auditoría de navegación (`npm run qa:nav`) | **976 comprobaciones, 0 problemas** |
| Matriz de capturas (`npm run qa:screens`) | 14 tamaños + 6 casos especiales, sin desbordes ni alturas desiguales |
| axe-core (WCAG 2.2 A/AA) | 0 infracciones en `/`, `/aviso-legal`, `/privacidad`, `/cookies` |
| Lighthouse móvil (mediana de 3) | Rendimiento **99** · Accesibilidad **100** · Buenas prácticas **100** · SEO **100** |
| Lighthouse escritorio (mediana de 3) | **100 · 100 · 100 · 100** |
| Calendario real | Carga dentro de la web en móvil y escritorio, sin errores de CSP. **No se ha reservado nada** |
| Producción sin ejemplos | Test automático en verde (`tests/produccion.spec.ts`) |
| Despliegue en Vercel | **No verificado** (ver «Producción») |

## Navegadores

- **Chromium 1243** (Playwright 1.63): todo el QA automático y las capturas.
- **WebKit y Firefox: no probados.** No están instalados en el entorno donde se hizo el QA y
  allí no se pueden instalar. Los scripts los admiten: con los navegadores instalados
  (`npx playwright install webkit firefox`) se ejecutan con
  `QA_BROWSERS=chromium,webkit,firefox npm test`, `NAV_BROWSERS=chromium,webkit npm run qa:nav`
  y `SCREENS_BROWSERS=chromium,webkit npm run qa:screens`. **Pendiente: probar en un iPhone real
  (Safari e Instagram) antes de dar la web por cerrada**, sobre todo el calendario incrustado y la
  barra fija con la zona segura.

## Qué se probó

### A. Build y código
`npm run build` y `npm run build:qa` compilan. `astro check` 0 errores, ESLint y Prettier limpios.
Sin `console.error` ni `console.warn` en ninguna página (test por página) y sin peticiones fallidas.
El HTML no tiene ningún `<script>` en línea ejecutable (solo el JSON-LD), así que la CSP no
necesita `unsafe-inline` en scripts.

### B. Botones y enlaces (`scripts/nav-audit.mjs` y `tests/home.spec.ts`)
En móvil (390×844) y escritorio (1440×900), con el banner de cookies abierto y cerrado:
- Todo enlace interno devuelve 200 y toda ancla existe y es visible.
- `tel:`, `mailto:`, WhatsApp, Instagram y el enlace alternativo del calendario con el formato
  correcto; los que abren pestaña nueva llevan `rel="noopener noreferrer"`.
- Todos los botones y enlaces tienen nombre accesible.
- Ningún botón ni enlace queda tapado en su punto de toque por la cabecera, la barra móvil o el
  banner (recorriendo la página entera).
- Los 9 CTA a `#reservar` (cabecera, hero, secciones, familias, barra móvil, footer) dejan el
  título de la reserva justo bajo la cabecera.
- El menú (escritorio) y la navegación del footer (móvil) llevan a cada sección sin tapar su título.
- FAQ: abre y cierra con ratón y con teclado (Enter y Espacio). Es `<details>`: funciona sin JS.
- Cookies: Aceptar, Rechazar y «Configurar cookies» funcionan; la elección se recuerda; con
  Aceptar se carga el calendario, con Rechazar no (y se quita si ya estaba); «Cargar calendario»
  lo carga solo para el calendario y se recuerda.
- **No se hace ninguna petición a Google antes de consentir** (test que registra todas las
  peticiones externas).
- Carrusel: se mueve a la izquierda, las dos copias miden lo mismo (bucle sin salto al 50 %),
  se pausa con el ratón, con el foco y con el botón «Pausar el carrusel». Con
  `prefers-reduced-motion` queda estático, con scroll manual y `scroll-snap`.
- Sin JavaScript: todo el contenido visible, los CTA llevan a `#reservar`, la barra móvil se ve y
  el `body` reserva su alto; el enlace a Google Calendar sigue disponible.
- El calendario se intercepta en todos los tests de comportamiento (nunca se toca la agenda real).

### C. Diseño en todos los tamaños (`scripts/screens.mjs`)
Capturas de página entera en 320×568, 360×740, 375×667, 390×844, 414×896, 430×932, 667×375,
844×390, 768×1024, 820×1180, 1024×768, 1280×800, 1440×900 y 1920×1080 (`qa/screenshots/<tamaño>/`),
cada sección por separado en 390 y 1440, y las páginas legales y la 404. Casos especiales en
`qa/screenshots/especiales/`: zoom 125 % y 150 %, texto al 200 % (móvil y escritorio), modo
oscuro del sistema, alto contraste forzado, banner + barra móvil y el calendario real cargado.
Revisadas a la vista; comprobación automática de scroll horizontal, textos desbordados y tarjetas
de la misma fila con alturas distintas.

### D. Rendimiento y accesibilidad
Lighthouse con su simulación por defecto (móvil con 4G lenta y CPU ×4):

| | Rend. | Acces. | Buenas pr. | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Móvil | 99 | 100 | 100 | 100 | 1,8 s | 0 ms | 0 |
| Escritorio | 100 | 100 | 100 | 100 | 0,4 s | 0 ms | 0 |

Informes en `qa/lighthouse/`. Peso total de la home: ~118 KB.

### E. SEO
`sitemap.xml` (con `lastmod`), `robots.txt` (con el sitemap y permitiendo rastreadores de
buscadores e IA) y `llms.txt` correctos. Canonical, `hreflang` `es` y `x-default`, `robots`
`index, follow` y Open Graph/Twitter en cada página. Un solo `h1`. JSON-LD (`Organization`,
`WebSite`, `WebPage`, `Person`, `Service`, `FAQPage`) válido, sin tipos médicos, sin precio y sin
reseñas; la FAQ del JSON-LD coincide con la visible. 404 con código 404. Favicons y manifest se
sirven; la imagen OG mide 1200×630. Title de 51 caracteres y description de 153.

### F. Seguridad y privacidad
Cabeceras comprobadas en el servidor de QA, que aplica `vercel.json`: HSTS, `nosniff`,
`Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy` y CSP.
Sin violaciones de CSP en consola (tampoco con el calendario real). Ninguna petición a Google antes
de consentir. Vercel Analytics y Speed Insights no usan cookies y solo se cargan en producción.
Ningún dato personal en URLs.

### G. Reglas de contenido (test automático)
Sin precios en ninguna página, sin «cura», «garantizado», «100 % efectivo», «milagro»,
«revolucionario» ni «infalible». Sin Meta Pixel, Google Analytics, UTM ni formularios. Aviso de
salud con 112 y 024 en la FAQ y en el footer.

## Problemas encontrados y cómo se arreglaron

| Problema | Arreglo |
| --- | --- |
| El logo inline perdía las letras: al quitar `width`/`height` del SVG se borraban también los del rectángulo de la máscara | Solo se tocan los atributos de la etiqueta `<svg>` raíz |
| La ilustración del hero perdía el sol y los degradados (ids duplicados entre la copia móvil oculta y la de escritorio) | Prop `uid` para ids únicos por instancia |
| Bandas de niebla con cortes duros en la ilustración | Degradado que se desvanece por arriba y por abajo |
| La barra móvil quedaba 2 px por debajo del banner de cookies (el banner crece al cargar la fuente) | `ResizeObserver` que vuelve a publicar el alto del banner |
| CLS de 0,04 en móvil: la barra se recolocaba con `bottom` al abrirse el banner | Se recoloca con `transform` (no cuenta como desplazamiento): CLS 0 |
| Los CTA dejaban el título de `#reservar` a media pantalla (márgenes de scroll sumados) | `scroll-margin-top` por sección, sin `scroll-padding` en `html` |
| Scroll horizontal con el texto al 200 % en móvil (palabras largas en rejillas) | Columnas `minmax(0, 1fr)`, rejilla de claves que pasa a una columna y `overflow-wrap: anywhere` |
| En móvil a una columna, tarjetas igualadas al alto de la más alta (huecos vacíos) | Alturas iguales solo cuando las tarjetas están en fila |
| Meta description de 161 caracteres | Acortada a 153 |
| Sin JS, el `body` no reservaba el hueco de la barra móvil | `body:has([data-sticky])` en CSS |

## Producción

- El repositorio no muestra estados de despliegue de Vercel en GitHub (ni *statuses* ni
  *deployments* en los commits de `main`), así que **no he podido comprobar que Vercel haya
  desplegado**. Revisa en Vercel que el proyecto está conectado a este repositorio y a la rama
  `main`.
- **`newlifesalud.com` apunta hoy a Wix** (responde con la página de error «ConnectYourDomain» de
  Wix). Hay que conectar el dominio en Vercel y cambiar el DNS (ver README).
- Cuando esté desplegado, conviene repetir en la URL real: cabeceras (`curl -I`), Lighthouse,
  que el calendario carga y que no aparece contenido de ejemplo.

## Pendiente

Ver `PENDIENTES.md`. Lo principal: WebKit/iPhone real, retrato y fotos reales, testimonios reales
con autorización, textos [VALIDAR], nombre visible del fundador, despliegue y dominio.

## Segunda vuelta de diseño (diciembre 2026)

- Hero a pantalla completa, sin etiquetas sobre la foto. Retrato reescalado ×2 en local (EDSR) y servido con calidad 90. Gemini no estaba disponible (cuota 0 de generación de imágenes).
- Cada sección tiene su fondo: rejilla, puntos, halos o foto. Animaciones ligadas al scroll con CSS (`animation-timeline`): barra de progreso, fotos que se descubren, halos que se desplazan y la línea de pasos que se rellena. Con «reducir movimiento», o en navegadores sin soporte, todo queda quieto y completo.
- Resultados en Chromium: 31/31 tests, revisión de enlaces con 990 comprobaciones y 0 problemas, axe sin infracciones. Lighthouse: móvil 99/100/100/100 (LCP 2,0 s), escritorio 100/100/100/100.
