/**
 * Lista lo que falta antes de dar la web por cerrada:
 * - marcadores PENDIENTE en src/,
 * - textos // VALIDAR (los tiene que aprobar el cliente),
 * - contenido de ejemplo (ejemplo: true) que aún no se ha sustituido,
 * - fotos opcionales que faltan en src/assets/fundador/.
 *
 * Uso: npm run pending
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC = join(ROOT, 'src');

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (/\.(ts|astro|mjs|css)$/.test(entry.name)) yield p;
  }
}

const pendientes = [];
const validar = [];
let ejemplos = 0;

for await (const file of walk(SRC)) {
  const lines = (await readFile(file, 'utf8')).split('\n');
  lines.forEach((line, i) => {
    const where = `${relative(ROOT, file)}:${i + 1}`;
    if (/'PENDIENTE'|"PENDIENTE"/.test(line) && !/export const PENDIENTE/.test(line))
      pendientes.push(`${where}  ${line.trim()}`);
    if (/^\s*\/\/ VALIDAR/.test(line)) {
      const next = lines
        .slice(i + 1, i + 4)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      validar.push(`${where}  ${next.slice(0, 110)}…`);
    }
    if (/^\s*ejemplo:\s*true/.test(line)) ejemplos++;
  });
}

const fotos = await readdir(join(SRC, 'assets/fundador')).catch(() => []);
const falta = ['retrato', 'espalda', 'antes', 'despues'].filter(
  (n) => !fotos.some((f) => new RegExp(`^${n}\\.(jpe?g|png|webp|avif)$`, 'i').test(f)),
);

console.log(`\nMarcadores PENDIENTE (${pendientes.length})`);
pendientes.forEach((l) => console.log('  ' + l));
console.log(`\nTextos por validar con el cliente (${validar.length})`);
validar.forEach((l) => console.log('  ' + l));
console.log(`\nContenido de ejemplo sin sustituir: ${ejemplos} elementos con ejemplo: true`);
console.log(
  `\nFotos que faltan en src/assets/fundador/: ${falta.length ? falta.join(', ') : 'ninguna'}\n`,
);
