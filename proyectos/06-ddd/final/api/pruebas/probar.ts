import { randomUUID } from 'node:crypto';
import { afterAll } from 'vitest';
import { crearApp, type Externos } from '../src/app';
import { conectar } from '../src/compartido/infraestructura/db';
import { leerConfig } from '../src/configuracion';
import { platos, restaurantes } from '../src/contextos/menu/esquema';
import { CobradorPorPasarela } from '../src/contextos/pagos/anticorrupcion/pasarela';
import { pasarelaSimulada, type ClienteDeLaPasarela } from '../src/contextos/pagos/anticorrupcion/proveedor';
import { cupones } from '../src/contextos/pedidos/infraestructura/esquema';

// #region preparar
/** El sistema entero contra PostgreSQL. Solo se reemplaza lo de afuera: el mapa, la pasarela, los avisos y la hora. */
export function prepararSistema(cambios: Partial<Externos> = {}) {
  const db = conectar(leerConfig().DATABASE_URL);
  afterAll(() => db.$client.end());
  const avisos: { a: object; mensaje: string }[] = [], enLaPasarela: string[] = [];
  const pasarela: ClienteDeLaPasarela = {
    createPaymentIntent: (p) => { enLaPasarela.push(`cobro ${p.metadata.pedidoId} ${p.amount}`); return pasarelaSimulada.createPaymentIntent(p); },
    createRefund: async (p) => { enLaPasarela.push(`reembolso ${p.payment_intent.replace('pi_', '')} ${p.amount}`); },
  };
  const { app, publicar } = crearApp({
    db, reloj: { ahora: () => new Date('2026-12-14T18:00Z') },       // lunes, las 13:00 en Lima
    distancias: { entre: async () => 1 },
    cobrador: new CobradorPorPasarela(pasarela),
    notificador: { avisar: async (a, mensaje) => { avisos.push({ a, mensaje }); } },
    log: { info() {}, warn() {} }, ...cambios,
  });
  const pedir = (metodo: string, ruta: string, quien: Record<string, string>, cuerpo?: unknown) =>
    app.request(`/api${ruta}`, { method: metodo, headers: { ...quien, 'content-type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  return { db, pedir, publicar, avisos, enLaPasarela };
}
// #endregion preparar

export type Sistema = ReturnType<typeof prepararSistema>;
export const DIRECCION = { calle: 'Av. Larco 123', latitud: -12.12, longitud: -77.03 };

/** Un restaurante con un plato de US$ 10.00 y un cliente nuevos: ninguna prueba estorba a otra. */
export async function escenario({ db, pedir }: Sistema) {
  const restauranteId = randomUUID(), platoId = randomUUID(), clienteId = randomUUID();
  await db.insert(restaurantes).values({
    id: restauranteId, nombre: 'La Esquina', zona: 'America/Lima', franjas: [{ dia: 1, abre: 12 * 60, cierra: 23 * 60 }],
    minimoCentavos: 1_500, tarifaPorKmCentavos: 100, latitud: -12.11, longitud: -77.03,
  });
  await db.insert(platos).values({ id: platoId, restauranteId, nombre: 'Pizza', precioCentavos: 1_000 });
  const cliente = { 'x-cliente-id': clienteId }, restaurante = { 'x-restaurante-id': restauranteId };
  return {
    clienteId, restauranteId, platoId, cliente, restaurante,
    realizar: async (cantidad = 2) => {
      const r = await pedir('POST', '/pedidos', cliente, { restauranteId, platos: [{ platoId, cantidad }], direccion: DIRECCION });
      return (await r.json() as { pedidoId: string }).pedidoId;
    },
    ver: async (pedidoId: string) => await (await pedir('GET', `/pedidos/${pedidoId}`, cliente)).json() as { estado: string; pagado: boolean; totalCentavos: number; cupon: string | null },
    comandas: async () => await (await pedir('GET', '/mi-restaurante/comandas', restaurante)).json() as { id: string; estado: string; platos: unknown }[],
    cupon: async () => {
      const codigo = `C${randomUUID().slice(0, 8)}`.toUpperCase();
      await db.insert(cupones).values({ codigo, fijoCentavos: 500, minimoCentavos: 1_000, valeHasta: new Date('2099-01-01') });
      return codigo;
    },
  };
}
