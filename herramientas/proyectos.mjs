// Arma los proyectos descargables a partir de proyectos/<ruta>/.
//
//   final/    el proyecto completo
//   inicio/   SOLO los archivos que cambian respecto del final; el punto de partida es final + inicio encima.
//             Así las dos versiones no se separan cuando el proyecto cambia.
//
//   node herramientas/proyectos.mjs                          → public/descargas/<ruta>-{inicio,final}.zip
//   node herramientas/proyectos.mjs --carpeta <ruta> <dest>  → copia el punto de partida en una carpeta
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PROYECTOS = join(RAIZ, 'proyectos');
const SALIDA = join(RAIZ, 'public', 'descargas');
const FUERA = new Set(['node_modules', 'dist', 'coverage', '.env', '.DS_Store']);

function leer(carpeta) {
  const archivos = new Map();
  const recorrer = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (FUERA.has(e.name)) continue;
      const ruta = join(dir, e.name);
      if (e.isDirectory()) recorrer(ruta);
      else archivos.set(relative(carpeta, ruta).split(sep).join('/'), readFileSync(ruta));
    }
  };
  recorrer(carpeta);
  return archivos;
}

const versiones = {
  final: (ruta) => leer(join(PROYECTOS, ruta, 'final')),
  inicio: (ruta) => new Map([...leer(join(PROYECTOS, ruta, 'final')), ...leer(join(PROYECTOS, ruta, 'inicio'))]),
};

/** Un .zip mínimo: entradas comprimidas, índice y cierre. Fecha fija, para que el mismo contenido dé el mismo archivo. */
function comprimir(archivos, prefijo) {
  const HORA = 0, FECHA = ((2026 - 1980) << 9) | (1 << 5) | 1, UTF8 = 0x0800;
  const cuerpos = [], indice = [];
  let posicion = 0;
  for (const nombre of [...archivos.keys()].sort()) {
    const datos = archivos.get(nombre), comprimido = deflateRawSync(datos, { level: 9 });
    const ruta = Buffer.from(`${prefijo}/${nombre}`, 'utf8');
    const comun = Buffer.alloc(26);
    comun.writeUInt16LE(20, 0); comun.writeUInt16LE(UTF8, 2); comun.writeUInt16LE(8, 4);
    comun.writeUInt16LE(HORA, 6); comun.writeUInt16LE(FECHA, 8); comun.writeUInt32LE(crc32(datos), 10);
    comun.writeUInt32LE(comprimido.length, 14); comun.writeUInt32LE(datos.length, 18); comun.writeUInt16LE(ruta.length, 22);
    const local = Buffer.concat([Buffer.from('PK\x03\x04', 'latin1'), comun, ruta, comprimido]);
    const fin = Buffer.alloc(14);
    fin.writeUInt32LE(posicion, 10);
    indice.push(Buffer.concat([Buffer.from('PK\x01\x02', 'latin1'), Buffer.from([20, 0]), comun, fin.subarray(0, 14), ruta]));
    cuerpos.push(local);
    posicion += local.length;
  }
  const central = Buffer.concat(indice), cierre = Buffer.alloc(22);
  cierre.write('PK\x05\x06', 'latin1');
  cierre.writeUInt16LE(indice.length, 8); cierre.writeUInt16LE(indice.length, 10);
  cierre.writeUInt32LE(central.length, 12); cierre.writeUInt32LE(posicion, 16);
  return Buffer.concat([...cuerpos, central, cierre]);
}

const [opcion, ruta, destino] = process.argv.slice(2);
if (opcion === '--carpeta') {
  for (const [nombre, datos] of versiones.inicio(ruta)) {
    mkdirSync(dirname(join(destino, nombre)), { recursive: true });
    writeFileSync(join(destino, nombre), datos);
  }
  console.log(`✔ ${ruta}/inicio en ${destino}`);
} else {
  mkdirSync(SALIDA, { recursive: true });
  for (const nombre of readdirSync(PROYECTOS).filter((n) => existsSync(join(PROYECTOS, n, 'final')))) {
    for (const version of ['inicio', 'final']) {
      const archivos = versiones[version](nombre), zip = comprimir(archivos, `${nombre}-${version}`);
      writeFileSync(join(SALIDA, `${nombre}-${version}.zip`), zip);
      console.log(`✔ ${nombre}-${version}.zip: ${archivos.size} archivos, ${Math.round(zip.length / 1024)} KB`);
    }
  }
}
