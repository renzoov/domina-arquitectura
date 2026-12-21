// Enlaza la primera aparición de cada término del glosario en una lección (docs/decisiones.md, «Código en
// las lecciones»). Es un plugin del procesador de Markdown, así que las lecciones se escriben sin enlaces.
// No toca títulos, tablas, enlaces ni código, y una lección no enlaza el término que ella misma explica.
import { fileURLToPath } from 'node:url';
import { defineMdastPlugin, type MdastContent, type MdastNode, type PluginFactoryContext } from 'satteri';
import { GLOSARIO } from '../data/glosario.ts';
import { slugTermino } from './slug-termino.ts';

interface Regla {
  /** Expresión que reemplaza a la forma por defecto (el término y su plural) */
  forma?: string;
  /** Solo en las lecciones cuya ruta empieza así: para palabras que en otros temas significan otra cosa */
  solo?: string[];
  /** Nunca en estas rutas */
  menos?: string[];
}

const REGLAS: Record<string, Regla> = {
  'Actor': { forma: 'actor(?:es)?', solo: ['hexagonal'] },
  'ADR (registro de decisión de arquitectura)': { forma: 'ADR' },
  'Active Record': { forma: 'active record' },
  'API pública de un módulo': { forma: 'APIs? públicas?', solo: ['monolito-modular', 'microservicios', 'eventos', 'cqrs', 'pruebas-y-evolucion'] },
  'Backend for Frontend (BFF)': { forma: 'BFF|backend for frontend' },
  'Bounded context (contexto delimitado)': { forma: 'bounded contexts?|contextos? delimitados?' },
  'Capa': { solo: ['n-capas', 'clean', 'onion', 'hexagonal', 'vertical-slice'] },
  'Circuit breaker (cortacircuitos)': { forma: 'circuit breakers?|cortacircuitos' },
  'Clean Architecture': { forma: 'clean architecture', menos: ['clean'] },
  'Cola de mensajes': { forma: 'colas? de mensajes(?! (?:muertos|fallidos))' },
  'Cola de mensajes fallidos': { forma: 'colas? de mensajes (?:muertos|fallidos)|dead letter queue' },
  'Comando': { solo: ['cqrs', 'event-sourcing', 'eventos', 'ddd'] },
  'Componente': { solo: ['clean/principios-de-base'] },
  // «consulta» también es un verbo: solo cuenta con un artículo delante
  'Consulta': { forma: '(?<=(?:una|la|las|cada|unas) )consultas?', solo: ['cqrs'] },
  'CQRS': { forma: 'CQRS', menos: ['cqrs'] },
  'Diagrama C4': { forma: 'modelo C4|diagramas? C4|C4' },
  'Domain-Driven Design (DDD)': { forma: 'DDD|domain-driven design', menos: ['ddd'] },
  'Dominio': { menos: ['escalabilidad', 'frontend', 'microservicios'] },
  'Escalabilidad': { menos: ['escalabilidad'] },
  'Escalar horizontalmente': { forma: 'escalar horizontalmente|escalado horizontal' },
  'Event sourcing': { forma: 'event sourcing', menos: ['event-sourcing'] },
  'Event storming': { forma: 'event storming' },
  'Feature-Sliced Design': { forma: 'feature-sliced design|FSD' },
  'Función de aptitud': { forma: 'funci(?:ón|ones) de aptitud' },
  'Gran bola de barro': { forma: '(?:gran )?bola de barro' },
  'Hexagonal (puertos y adaptadores)': { forma: 'arquitectura hexagonal|hexagonal|puertos y adaptadores', menos: ['hexagonal'] },
  'Idempotencia': { forma: 'idempotencia|idempotentes?' },
  // Fuera de Event Sourcing, «instantánea» suele ser un adjetivo
  'Instantánea': { solo: ['event-sourcing'] },
  'Inversión de dependencias': { forma: 'inversión de dependencias' },
  'Ley de Conway': { forma: 'ley de Conway' },
  'Límite de peticiones': { forma: 'límites? de peticiones|rate limiting' },
  'Microservicio': { menos: ['microservicios'] },
  'Micro-frontends': { forma: 'micro-?frontends?', menos: ['frontend/micro-frontends'] },
  'Monolito modular': { forma: 'monolitos? modular(?:es)?', menos: ['monolito-modular'] },
  'MVC': { forma: 'MVC' },
  'N-capas': { forma: 'N-capas', menos: ['n-capas'] },
  'Onion (cebolla)': { forma: 'Onion', menos: ['onion'] },
  // En otros temas la orquestación es la de los contenedores
  'Orquestación': { forma: 'orquestación', solo: ['eventos', 'microservicios/datos', 'cqrs', 'event-sourcing'] },
  'Outbox (bandeja de salida)': { forma: 'outbox|bandejas? de salida' },
  'Particionado (sharding)': { forma: 'particionado|sharding', menos: ['n-capas'] },
  'Proyección': { forma: 'proyecci(?:ón|ones)', solo: ['event-sourcing', 'cqrs', 'eventos'] },
  // «el puerto 5432» es otro puerto
  'Puerto': { forma: 'puertos?(?! \\d)', solo: ['hexagonal', 'onion', 'clean', 'vertical-slice', 'pruebas-y-evolucion'] },
  'Raíz del agregado': { forma: 'ra(?:íz|íces) del? agregados?|aggregate root' },
  // En los demás temas «repositorio» suele ser el de Git
  'Repositorio': { forma: 'repositorios?(?! de (?:git|código))', menos: ['microservicios', 'frontend', 'pruebas-y-evolucion', 'event-sourcing'] },
  'Screaming architecture': { forma: 'screaming architecture' },
  'Serverless': { forma: 'serverless' },
  'Sin estado': { forma: 'sin estado', solo: ['escalabilidad', 'microservicios'] },
  'Strangler fig (higuera estranguladora)': { forma: 'strangler fig|higuera estranguladora' },
  'Subdominio': { solo: ['ddd', 'monolito-modular', 'microservicios'] },
  'Teorema CAP': { forma: 'teorema CAP' },
  'Throughput (rendimiento)': { forma: 'throughput' },
  'Trade-off (compromiso)': { forma: 'trade-offs?' },
  'Upcasting': { forma: 'upcasting' },
  'Value object (objeto de valor)': { forma: 'value objects?|objetos? de valor' },
};
for (const es of Object.keys(REGLAS)) if (!GLOSARIO.some((t) => t.es === es)) throw new Error(`enlaces-glosario: «${es}» no está en el glosario`);

/** «Cola de mensajes» → «colas? de mensajes», «Agregado» → «agregados?», «Latencia» → «latencias?» */
const formaPorDefecto = (es: string) => es.split(' ').map((p, _, todas) => {
  if (/^(de|del|en|la|y)$/.test(p) || /s$/.test(p)) return p;
  if (/ón$/.test(p)) return `${p.slice(0, -2)}(?:ón|ones)`;
  return /[aeiouáéíóú]$/i.test(p) ? `${p}s?` : todas.length > 1 || /[lrdn]$/.test(p) ? `${p}(?:es)?` : p;
}).join(' ');

const TERMINOS = GLOSARIO.map((t) => {
  const regla = REGLAS[t.es] ?? {};
  return { ...t, regla, url: `/glosario#${slugTermino(t.es)}`, forma: regla.forma ?? formaPorDefecto(t.es) };
}).sort((a, b) => b.es.length - a.es.length); // «capa anticorrupción» antes que «capa»

const bajo = (ruta: string, prefijos: string[]) => prefijos.some((p) => ruta === p || ruta.startsWith(`${p}/`));

const NO_TOCAR = new Set(['heading', 'link', 'linkReference', 'table']);

export function enlacesGlosario({ fileURL }: PluginFactoryContext) {
  const archivo = fileURL ? fileURLToPath(fileURL).replaceAll('\\', '/') : '';
  const ruta = archivo.match(/\/lecciones\/(.+)\.mdx$/)?.[1];
  if (!ruta) return null;

  const porEnlazar = new Map(TERMINOS
    .filter((t) => t.leccion !== ruta && (!t.regla.solo || bajo(ruta, t.regla.solo)) && !(t.regla.menos && bajo(ruta, t.regla.menos)))
    .map((t, i) => [`t${i}`, t]));

  return defineMdastPlugin({
    name: 'enlaces-glosario',
    text(nodo, ctx) {
      if (!porEnlazar.size || !nodo.value) return;
      for (let p: MdastNode | undefined = ctx.parent(nodo); p; p = ctx.parent(p)) if (NO_TOCAR.has(p.type)) return;
      const partes: MdastContent[] = [];
      let resto = nodo.value;
      while (porEnlazar.size) {
        const buscar = new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${[...porEnlazar].map(([k, t]) => `(?<${k}>${t.forma})`).join('|')})(?![\\p{L}\\p{N}_-])`, 'iu');
        const m = buscar.exec(resto);
        if (!m) break;
        const clave = Object.keys(m.groups!).find((k) => m.groups![k] !== undefined)!;
        const t = porEnlazar.get(clave)!;
        porEnlazar.delete(clave);
        if (m.index) partes.push({ type: 'text', value: resto.slice(0, m.index) });
        partes.push({ type: 'link', url: t.url, title: t.def, children: [{ type: 'text', value: m[0] }] });
        resto = resto.slice(m.index + m[0].length);
      }
      if (!partes.length) return;
      if (resto) partes.push({ type: 'text', value: resto });
      ctx.replaceNode(nodo, partes);
    },
  });
}
