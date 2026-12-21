// pnpm --filter @pedidos/api ensayo:caida · con todo levantado, mata una copia mientras hay gente pidiendo, y cuenta qué pasó.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';

const BASE = process.env.BASE ?? 'http://localhost:8080', uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const docker = (...a: string[]) => execFileSync('docker', a, { encoding: 'utf8' }).trim();
const copias = () => docker('ps', '-q', '--filter', 'label=com.docker.compose.project=pedidos-escalabilidad', '--filter', 'label=com.docker.compose.service=app').split('\n').filter(Boolean);

// #region ensayo
const atendio = new Map<string, number>(), clientes: string[] = [], cortadas: string[] = [];
let lecturasFallidas = 0, reintentos = 0;

/** Como la app: si la respuesta se corta a la mitad, la pide otra vez. */
async function mirarLaCarta() {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(`${BASE}/api/menu/restaurantes/${uuid(1)}`, { signal: AbortSignal.timeout(5_000) });
      await r.text();
      if (!r.ok) throw new Error(`contestó ${r.status}`);
      const copia = r.headers.get('x-copia') ?? '?';
      atendio.set(copia, (atendio.get(copia) ?? 0) + 1);
      return;
    } catch (e) { cortadas.push(String((e as Error).cause ?? e)); }
  }
  lecturasFallidas++;
}

/** Como la app: si no hubo respuesta, vuelve a preguntar con la misma clave. */
async function pedir() {
  const cliente = randomUUID(), clave = randomUUID();
  clientes.push(cliente);
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`${BASE}/api/pedidos`, {
      method: 'POST', signal: AbortSignal.timeout(5_000), headers: { 'content-type': 'application/json', 'x-cliente-id': cliente, 'idempotency-key': clave },
      body: JSON.stringify({ restauranteId: uuid(1), platos: [{ platoId: uuid(11), cantidad: 2 }], direccion: { calle: 'Av. Larco 400', latitud: -12.1191, longitud: -77.0311 } }),
    }).catch(() => null);
    if (r?.ok) return;
    reintentos++;
    await esperar(300 * 2 ** i);
  }
}

const enCurso: Promise<void>[] = [], [victima] = copias();
if (!victima) throw new Error('No hay copias. Primero: docker compose --profile completo up --build');
for (let i = 0; i < 300; i++) {                                       // quince segundos
  enCurso.push(mirarLaCarta());
  if (i % 4 === 0) enCurso.push(pedir());
  if (i === 100) { console.log(`Se apaga de golpe la copia ${victima}`); docker('kill', victima); }
  if (i === 200) { console.log('Y vuelve'); docker('start', victima); }
  await esperar(50);
}
await Promise.all(enCurso);
await esperar(3_000);                                                 // que se pongan al día las pantallas

const cuantos = await Promise.all(clientes.map(async (id) => (await (await fetch(`${BASE}/api/pedidos`, { headers: { 'x-cliente-id': id } })).json() as unknown[]).length));
const perdidos = cuantos.filter((n) => n === 0).length, repetidos = cuantos.filter((n) => n > 1).length;
// #endregion ensayo
console.table([...atendio].map(([copia, veces]) => ({ copia, veces })));
console.log({ cortadas, lecturasFallidas, pedidos: clientes.length, reintentos, perdidos, repetidos });
if (lecturasFallidas + perdidos + repetidos > 0) process.exit(1);
