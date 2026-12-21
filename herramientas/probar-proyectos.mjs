// Ejecuta las pruebas unitarias y de arquitectura de los proyectos descargables. Las de integración, que necesitan PostgreSQL, corren en GitHub.
//
//   node herramientas/probar-proyectos.mjs                    → todos
//   node herramientas/probar-proyectos.mjs 02-clean 14-front  → solo los que empiezan así
//   node herramientas/probar-proyectos.mjs --en-cloudflare    → todos, pero solo si esto es la compilación de Cloudflare Pages
//
// Si alguna no pasa, termina con error y el sitio no se publica.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROYECTOS = join(dirname(fileURLToPath(import.meta.url)), '..', 'proyectos');
const A_LA_VEZ = 2;        // cada proyecto ya reparte sus pruebas entre varios procesos

const argumentos = process.argv.slice(2);
if (argumentos.includes('--en-cloudflare') && !process.env.CF_PAGES) {
  console.log('Pruebas de los proyectos: se ejecutan en Cloudflare. Para hacerlo aquí: npm run probar-proyectos');
  process.exit(0);
}
const elegidos = argumentos.filter((a) => !a.startsWith('--'));
const pendientes = readdirSync(PROYECTOS).filter((n) => existsSync(join(PROYECTOS, n, 'final', 'package.json')) && (!elegidos.length || elegidos.some((e) => n.startsWith(e))));
if (!pendientes.length) { console.error('✘ No hay ningún proyecto que probar'); process.exit(1); }

function ejecutar(carpeta, orden) {
  return new Promise((listo) => {
    let salida = '';
    const p = spawn(orden, { cwd: carpeta, shell: true, env: { ...process.env, CI: 'true' } });
    p.stdout.on('data', (d) => { salida += d; });
    p.stderr.on('data', (d) => { salida += d; });
    p.on('error', (e) => listo({ bien: false, salida: String(e) }));
    p.on('close', (codigo) => listo({ bien: codigo === 0, salida }));
  });
}

async function probar(nombre) {
  const carpeta = join(PROYECTOS, nombre, 'final'), { packageManager, scripts } = JSON.parse(readFileSync(join(carpeta, 'package.json'), 'utf8'));
  const pnpm = `npx --yes ${packageManager}`, inicio = Date.now();
  // `test` ya incluye las de arquitectura, menos en el proyecto que las tiene en `arq`.
  for (const orden of ['install --frozen-lockfile', 'test', ...(scripts.arq ? ['arq'] : [])]) {
    const { bien, salida } = await ejecutar(carpeta, `${pnpm} ${orden}`);
    if (!bien) { console.error(`\n✘ ${nombre}: falló «pnpm ${orden}»\n${salida.slice(-6000)}`); return false; }
  }
  console.log(`✔ ${nombre}: ${Math.round((Date.now() - inicio) / 1000)} s`);
  return true;
}

const fallidos = [];
await ejecutar(PROYECTOS, `npx --yes ${JSON.parse(readFileSync(join(PROYECTOS, pendientes[0], 'final', 'package.json'), 'utf8')).packageManager} --version`);      // se descarga una vez, antes de repartir
await Promise.all(Array.from({ length: A_LA_VEZ }, async () => {
  for (let n; (n = pendientes.shift());) if (!(await probar(n))) fallidos.push(n);
}));
if (fallidos.length) { console.error(`\n✘ No pasaron: ${fallidos.sort().join(', ')}`); process.exit(1); }
