# Pendientes

Lo que falta para cerrar la web. `npm run pending` lista lo que queda en el código (textos por
validar, contenido de ejemplo y fotos que faltan).

| Dato o archivo | Dónde se usa | Quién lo da | Estado |
| --- | --- | --- | --- |
| Carpeta `_brief/` (flyer y retrato) | Logo, colores, retrato | Cliente | **No estaba en el repositorio.** Logo y colores se hicieron a partir de la descripción del flyer |
| Nombre visible del fundador | `src/config.ts` → `fundador.nombre` (Mi historia, JSON-LD, `alt` del retrato, llms.txt) | Cliente | **Confirmado: «Iván Millán».** En los datos legales figura el titular completo (César Iván Millán Luna) |
| Titular legal (nombre, NIF, domicilio) | `src/config.ts` → `legal` (aviso legal, privacidad, footer) | Cliente | **Recibido** (César Iván Millán Luna · 47289417Z · C/ Fraternidad, n.º 2, 45600 Talavera de la Reina). Revisar que «(Toledo)» y el formato del domicilio son correctos |
| Fotos del fundador | `src/assets/fundador/retrato.webp` (hero) y `espalda.webp` (Mi historia) | Cliente | Recibidas. Las de antes y después siguen siendo marcadores de ejemplo (solo local y Preview) |
| Fotos reales de antes y hoy (con autorización) | `src/assets/fundador/antes.jpg` y `despues.jpg` | Cliente | Faltan. En local y Preview se ven marcadores «Ejemplo»; en producción la pieza no aparece |
| Testimonios reales con autorización por escrito | `src/content/testimonios.ts` (`ejemplo: false`) | Cliente | Faltan. Hay 8 de ejemplo, ocultos en producción |
| Texto [VALIDAR] · Enfoque: «Por internet no puede funcionar» | `src/content/home.ts` | Cliente | Por aprobar |
| Texto [VALIDAR] · Programa: línea de temas (alcohol, cocaína y otras drogas) | `src/content/home.ts` | Cliente | Por aprobar |
| Texto [VALIDAR] · Mi historia (primera persona) | `src/content/home.ts` | Cliente | Por aprobar |
| Texto [VALIDAR] · FAQ «¿De verdad puede funcionar online?» | `src/content/faq.ts` | Cliente | Por aprobar |
| Texto [VALIDAR] · FAQ «¿Sirve para el alcohol, la cocaína y otras drogas?» | `src/content/faq.ts` | Cliente | Por aprobar |
| Logo original en vectorial (si existe) | `src/assets/brand/` (lo genera `npm run brand`) | Cliente | El logo actual es una recreación propia; si hay original, se sustituye |
| Verificación de Google Search Console y Bing | Variables `PUBLIC_GSC_VERIFICATION` y `PUBLIC_BING_VERIFICATION` en Vercel | Cliente / quien gestione el dominio | Pendiente (alternativa: verificar por DNS) |
| Dominio `newlifesalud.com` en Vercel (apex + `www` → apex) | Vercel → Settings → Domains | Quien gestione el DNS | Pendiente de comprobar |
| Revisión legal de las políticas | `/aviso-legal`, `/privacidad`, `/cookies` | Asesoría del cliente | Recomendado, sobre todo por los datos de salud |
| Prueba en WebKit / iPhone real (Safari e Instagram) | Toda la web, sobre todo el calendario y la barra móvil | Equipo | No se pudo hacer en el entorno de QA (WebKit no instalado). Ver `QA-REPORT.md` |
| Despliegue en Vercel conectado a `main` | Vercel | Quien gestione Vercel | GitHub no muestra despliegues de Vercel en los commits: comprobar la conexión |
