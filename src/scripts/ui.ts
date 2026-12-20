/**
 * Comportamientos de la interfaz: cabecera sólida al hacer scroll, barra CTA móvil,
 * aparición suave al hacer scroll y botón de pausa del carrusel.
 */

const root = document.documentElement;

// --- Aparición al hacer scroll -----------------------------------------------------------------
// Lo que ya está a la vista se marca visible en la misma tarea en la que se activa .js: sin parpadeo.
const reveals = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
const vh = window.innerHeight;
for (const el of reveals) {
  if (el.getBoundingClientRect().top < vh) el.classList.add('is-visible');
}
root.classList.add('js');

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  reveals.filter((el) => !el.classList.contains('is-visible')).forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-visible'));
}

// --- Cabecera --------------------------------------------------------------------------------
const header = document.querySelector<HTMLElement>('[data-header]');
if (header) {
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

// --- Barra CTA móvil: oculta mientras el CTA del hero o #reservar están a la vista ----------
const sticky = document.querySelector<HTMLElement>('[data-sticky]');
if (sticky) {
  document.body.classList.add('has-sticky');
  const targets = [
    document.querySelector('[data-cta="hero"]'),
    document.getElementById('reservar'),
  ].filter((el): el is Element => Boolean(el));
  if (targets.length && 'IntersectionObserver' in window) {
    const visibles = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visibles.add(e.target);
        else visibles.delete(e.target);
      }
      const hide = visibles.size > 0;
      sticky.classList.toggle('is-hidden', hide);
      sticky.toggleAttribute('inert', hide);
    });
    targets.forEach((t) => io.observe(t));
  }
}

// --- Carrusel: botón de pausa (WCAG 2.2.2) ------------------------------------------------
const marquee = document.querySelector<HTMLElement>('[data-marquee]');
const toggle = document.querySelector<HTMLButtonElement>('[data-marquee-toggle]');
if (marquee && toggle) {
  toggle.addEventListener('click', () => {
    const paused = marquee.classList.toggle('is-paused');
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Reanudar el carrusel' : 'Pausar el carrusel';
  });
}
