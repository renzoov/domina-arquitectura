import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { afterAll } from 'vitest';
import { crearApp } from '../src/app';
import { leerConfig } from '../src/configuracion';
import type { EstadoDelPedido } from '../src/dominio/estado';
import { conectar } from '../src/infraestructura/db';
import type { Deps } from '../src/infraestructura/deps';
import { cupones, lineas, pedidos, platos, restaurantes, usosDeCupon } from '../src/infraestructura/esquema';
import { relojDelSistema } from '../src/infraestructura/reloj';

export const ENVIO = 200;
const MEDIODIA = new Date('2027-01-10T18:00Z');   // las 13:00 en Lima

// #region preparar
/** La app de verdad contra PostgreSQL. Solo se reemplaza lo que no controlamos: el mapa, el aviso y la hora. */
export function prepararApp(cambios: Partial<Deps> = {}) {
  const db = conectar(leerConfig().DATABASE_URL);
  afterAll(() => db.$client.end());
  const avisos: string[] = [];
  const app = crearApp({
    db,
    distancias: { entre: async () => 1 },
    notificador: { avisarNuevoPedido: async (id) => { avisos.push(`nuevo ${id}`); }, avisarCancelacion: async (id) => { avisos.push(`cancelado ${id}`); } },
    reloj: relojDelSistema('America/Lima', () => MEDIODIA),
    log: { info() {}, warn() {} },
    ...cambios,
  });
  const pedir = (metodo: string, ruta: string, quien: Record<string, string>, cuerpo?: unknown) =>
    app.request(`/api${ruta}`, { method: metodo, headers: { ...quien, 'content-type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  return { db, pedir, avisos, sembrar: sembrador(db) };
}
export const comoCliente = (id: string) => ({ 'x-cliente-id': id });
// #endregion preparar

// #region sembrar
/** Cada prueba siembra lo suyo, con identificadores nuevos: no se estorban ni hay que vaciar tablas. */
function sembrador(db: ReturnType<typeof conectar>) {
  const restaurante = async (cambios: Partial<typeof restaurantes.$inferInsert> = {}) => {
    const id = randomUUID(), platoId = randomUUID();
    await db.insert(restaurantes).values({
      id, nombre: 'Pizzería La Esquina', abre: 12 * 60, cierra: 23 * 60, minimoCentavos: 2_000, latitud: -12.11, longitud: -77.03,
      minutosDePreparacion: 25, tarifaPorKmCentavos: 120, ...cambios,
    });
    await db.insert(platos).values({ id: platoId, restauranteId: id, nombre: 'Pizza margarita', precioCentavos: 1_200 });
    return { restauranteId: id, platoId };
  };
  return {
    restaurante,
    async pedido({ clienteId = randomUUID() as string, subtotalCentavos = 2_500, estado = 'pendiente' as EstadoDelPedido, creadoEn = MEDIODIA, restauranteId = '' } = {}) {
      const id = randomUUID();
      const r = restauranteId || (await restaurante()).restauranteId;
      await db.insert(pedidos).values({
        id, clienteId, restauranteId: r, estado, subtotalCentavos, envioCentavos: ENVIO, totalCentavos: subtotalCentavos + ENVIO,
        destinoLatitud: -12.12, destinoLongitud: -77.03, creadoEn,
      });
      await db.insert(lineas).values({ pedidoId: id, platoId: randomUUID(), nombre: 'Pizza margarita', cantidad: 1, precioCentavos: subtotalCentavos });
      return { pedidoId: id, clienteId };
    },
    async cupon({ descuentoCentavos = 500, minimoCentavos = 1_000, valeHasta = new Date('2027-02-01') } = {}) {
      const codigo = `C${randomUUID().slice(0, 8)}`.toUpperCase();
      await db.insert(cupones).values({ codigo, descuentoCentavos, minimoCentavos, valeHasta });
      return codigo;
    },
    usosDe: async (codigo: string, clienteId: string) =>
      (await db.select().from(usosDeCupon).where(and(eq(usosDeCupon.codigo, codigo), eq(usosDeCupon.clienteId, clienteId)))).length,
  };
}
// #endregion sembrar
