// pnpm arq · las reglas de arquitectura. Sale con error si hay algo nuevo.
import { explicar, juzgar, seDetiene, type Excepcion } from './juzgar';
import { leerJson, recorrer, REGLAS, type Violacion } from './raiz';

const lineaBase = leerJson<Violacion[]>('.dependency-cruiser-known-violations.json');
const j = juzgar(recorrer().summary.violations, lineaBase, leerJson<Excepcion[]>('arquitectura/excepciones.json'), new Date().toISOString().slice(0, 10));

for (const v of j.nuevas) console.error(explicar(v, REGLAS.find((r) => r.name === v.rule.name)?.comment));
for (const v of j.yaArregladas) console.error(`✗ Ya está arreglado: ${v.from} (${v.rule.name}). Sácalo de la línea base, y no podrá volver.`);
for (const e of j.vencidas) console.error(`✗ Venció la excepción de ${e.archivo} (${e.regla}), del ${e.vence}: ${e.motivo}`);

const porRegla = Map.groupBy(j.avisos, (v) => v.rule.name);
for (const [regla, vs] of porRegla) console.log(`· ${regla}: ${vs.length} por resolver (${[...new Set(vs.map((v) => v.from.split('/').at(-1)))].join(', ')})`);
console.log(`${seDetiene(j) ? '✗' : '✔'} ${REGLAS.length} reglas · ${j.nuevas.length} violaciones nuevas · ${lineaBase.length} en la línea base`);
process.exitCode = seDetiene(j) ? 1 : 0;
