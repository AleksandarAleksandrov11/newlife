/** Punto de entrada común a todas las páginas. */
import './ui';
import './cookie-banner';
import './calendar';

// Analítica (no crítica): tras el evento load y en un momento libre, solo en producción.
if (document.documentElement.hasAttribute('data-analytics')) {
  const run = () => void import('./insights');
  const start = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2000 });
    else setTimeout(run, 200);
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}
