/**
 * Vercel Web Analytics y Speed Insights: sin cookies y sin datos personales.
 * Solo se cargan en producción (atributo data-analytics en <html>, ver Base.astro).
 */
import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';

inject({ mode: 'production', framework: 'astro' });
injectSpeedInsights({ framework: 'astro' });
