/**
 * Fotos opcionales del fundador. Si el archivo existe en src/assets/fundador/ se usa; si no, la
 * web muestra su alternativa (composición de marca o marcadores de ejemplo).
 *
 * - retrato.(jpg|jpeg|png|webp)  Retrato del fundador (sección «Mi historia»).
 * - antes.(…) y despues.(…)      Fotos reales de antes y hoy (con autorización).
 */
import type { ImageMetadata } from 'astro';

const fotos = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/fundador/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

function buscar(nombre: string): ImageMetadata | undefined {
  const clave = Object.keys(fotos).find((ruta) =>
    new RegExp(`/${nombre}\\.(jpe?g|png|webp|avif)$`, 'i').test(ruta),
  );
  return clave ? fotos[clave]?.default : undefined;
}

export const RETRATO = buscar('retrato');
export const ANTES = buscar('antes');
export const DESPUES = buscar('despues');
