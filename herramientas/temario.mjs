// Genera src/data/temario.json a partir de docs/temario.md, que es la fuente de verdad del temario.
// Lee los encabezados «## N. Tema X · Título (versión)» (y el ramal opcional), sus «### Sección N · Título»
// y las lecciones numeradas de cada sección. Los títulos conservan *cursiva* y `código` en markdown.
//
// Uso: node herramientas/temario.mjs            (escribe el JSON)
//      node herramientas/temario.mjs --comprobar (falla si el JSON no está al día)

import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const FUENTE = 'docs/temario.md';
const DESTINO = 'src/data/temario.json';

/** Slug de cada tema, en el orden de la escalera (13 temas + el ramal). */
const SLUGS = ['n-capas', 'clean', 'hexagonal', 'onion', 'vertical-slice', 'ddd', 'monolito-modular', 'cqrs', 'event-sourcing', 'eventos', 'escalabilidad', 'microservicios', 'pruebas-y-evolucion', 'frontend'];

const aSlug = (t) => t.replace(/[*`]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ñ/g, 'n').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Palabras que no deben cerrar un slug */
const SUELTAS = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'de', 'del', 'y', 'o', 'que', 'en', 'a', 'al', 'con', 'por', 'para', 'su', 'sus', 'se', 'lo', 'vs', 'no', 'es']);

/**
 * Slug corto para la dirección de una sección o lección: se queda con lo que va antes de «:» o «?»
 * (si quedan al menos dos palabras), toma hasta `max` palabras y quita las palabras sueltas del final.
 */
function slugCorto(titulo, max) {
  const antes = titulo.replace(/^¿/, '').split(/[:?]/)[0];
  const base = aSlug(antes).split('-').length >= 2 ? antes : titulo;
  const p = aSlug(base).split('-').slice(0, max);
  while (p.length > 2 && SUELTAS.has(p[p.length - 1])) p.pop();
  return p.join('-');
}

const lineas = readFileSync(FUENTE, 'utf8').split(/\r?\n/);
const temas = [];
let tema = null;
let seccion = null;

for (const linea of lineas) {
  const t = linea.match(/^## \d+\. (?:Tema (\d+)|Ramal opcional) · (.+?)(?: \((.+)\))?$/);
  if (t) {
    tema = { n: t[1] ? Number(t[1]) : null, titulo: t[2].trim(), version: t[3] ?? '', secciones: [] };
    tema.slug = SLUGS[temas.length];
    temas.push(tema);
    seccion = null;
    continue;
  }
  if (/^## /.test(linea)) { tema = null; seccion = null; continue; }
  if (!tema) continue;
  const s = linea.match(/^### Sección (\d+) · (.+)$/);
  if (s) {
    seccion = { n: Number(s[1]), titulo: s[2].trim(), slug: '', lecciones: [] };
    seccion.slug = slugCorto(seccion.titulo, 6);
    tema.secciones.push(seccion);
    continue;
  }
  const l = linea.match(/^\d+\. (.+)$/);
  if (l && seccion) {
    const titulo = l[1].trim().replace(/\.$/, '');
    seccion.lecciones.push({ titulo, slug: slugCorto(titulo, 6) });
  }
}

// Comprobaciones: los slugs no se repiten dentro de su sección o tema, y los totales cuadran con el temario aprobado
if (temas.length !== SLUGS.length) throw new Error(`Se esperaban ${SLUGS.length} temas y hay ${temas.length}`);
for (const te of temas) {
  const ss = new Set();
  for (const se of te.secciones) {
    if (ss.has(se.slug)) throw new Error(`Slug de sección repetido en ${te.slug}: ${se.slug}`);
    ss.add(se.slug);
    const ls = new Set();
    for (const le of se.lecciones) {
      if (ls.has(le.slug)) le.slug += '-' + (se.lecciones.indexOf(le) + 1);
      ls.add(le.slug);
    }
  }
}
const nSecciones = temas.reduce((a, t) => a + t.secciones.length, 0);
const nLecciones = temas.reduce((a, t) => a + t.secciones.reduce((b, s) => b + s.lecciones.length, 0), 0);

const json = JSON.stringify({ secciones: nSecciones, lecciones: nLecciones, temas }, null, 1) + '\n';
if (process.argv.includes('--comprobar')) {
  if (!existsSync(DESTINO) || readFileSync(DESTINO, 'utf8') !== json) {
    console.error(`${DESTINO} no está al día con ${FUENTE}: ejecuta node herramientas/temario.mjs`);
    process.exit(1);
  }
  console.log(`temario al día: ${temas.length} temas, ${nSecciones} secciones, ${nLecciones} lecciones`);
} else {
  writeFileSync(DESTINO, json);
  console.log(`${DESTINO}: ${temas.length} temas, ${nSecciones} secciones, ${nLecciones} lecciones`);
}
