import { randomUUID } from 'node:crypto';
import type { Externos } from '@pedidos/monolito';
import { PasarelaSimulada } from '@pedidos/pagos';
import type { Bus } from '@pedidos/plataforma/bus';
import { BusEnMemoria } from '@pedidos/plataforma/bus-en-memoria';
import { afterAll } from 'vitest';
import { platos, restaurantes } from '../../monolito/src/modulos/menu/interno/esquema';
import { cupones } from '../../monolito/src/modulos/pedidos/interno/infraestructura/esquema';
import { repartidores } from '../../servicios/reparto/src/esquema';
import { armar } from '../src/armar';
import { abrir, cerrar, urls } from '../src/bases';

/** Como la simulada, pero confirma cuando la prueba lo pide. Así se puede elegir el orden de las cosas. */
class PasarelaDePrueba extends PasarelaSimulada {
  readonly cobros: { clave: string; pagoId: string; intento: number }[] = [];
  readonly reembolsos: { pagoId: string; montoCentavos: number }[] = [];
  readonly claves: string[] = [];
  caida = false;
  rechazaReembolsos = false;
  override async iniciarCobro(c: { clave: string; pagoId: string; intento: number }) { this.cobros.push(c); }
  override async reembolsar(r: { clave: string; pagoId: string; montoCentavos: number }) {
    this.claves.push(r.clave);
    if (this.caida) throw new Error('sin respuesta');
    if (this.rechazaReembolsos) return { motivo: 'tarjeta_vencida' };
    this.reembolsos.push(r);
    return super.reembolsar(r);
  }
}

// #region preparar
/** Los servicios juntos, cada uno con su base. Los mensajes se reparten cuando la prueba llama a `despachar`. */
export function prepararSistema({ busDe, ...cambios }: Partial<Externos> & { busDe?: (servicio: string) => Bus } = {}) {
  const bases = abrir(urls());
  afterAll(() => cerrar(bases));
  const log = cambios.log ?? { info() {}, error() {} }, enMemoria = new BusEnMemoria(log);
  const pasarela = new PasarelaDePrueba('', 'secreto-de-prueba'), correos: { clienteId: string; texto: string }[] = [];
  const s = armar({
    bases, busDe: busDe ?? (() => enMemoria), pasarela, log, correo: { enviar: async ({ clienteId, texto }) => { correos.push({ clienteId, texto }); } },
    reloj: cambios.reloj ?? { ahora: () => new Date('2026-12-14T18:00Z') },           // lunes, las 13:00 en Lima
    monolito: { distancias: { entre: async () => 1 }, ...cambios },
  });
  const pedir = async (metodo: string, ruta: string, quien: Record<string, string> = {}, cuerpo?: unknown) =>
    s.entrada(`/api${ruta}`).request(`/api${ruta}`, { method: metodo, headers: { ...quien, 'content-type': 'application/json' }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  /** Hasta que a nadie le quede nada por contar, porque un mensaje puede provocar otro. Después, las pantallas se ponen al día. */
  const despachar = async () => {
    while (await s.monolito.despachar() + await s.reparto.despachar() + await s.pagos.despachar() + await s.pagos.hablarConLaPasarela() > 0);
    await Promise.all([s.monolito.proyectar(), s.pagos.proyectar()]);
  };
  const webhook = async (cuerpo: string, firma = pasarela.firmar(cuerpo)) => s.pagos.app.request('/api/pagos/webhook', { method: 'POST', headers: { 'x-firma': firma }, body: cuerpo });
  return {
    ...s, app: s.monolito.app, db: bases.monolito, dbPagos: bases.pagos, dbReparto: bases.reparto, pedir, despachar, pasarela, correos, webhook,
    asignarPendientes: s.reparto.asignarPendientes, revisarTiempos: s.monolito.revisarTiempos, prepararCierre: s.monolito.prepararCierre,
  };
}
// #endregion preparar
export type Sistema = ReturnType<typeof prepararSistema>;

/** Un restaurante, un plato de US$ 10.00, un cliente y un repartidor nuevos, lejos de los de otras pruebas. */
export async function escenario(sistema: Sistema, { conRepartidor = true } = {}) {
  const { db, dbReparto, pedir, pasarela, webhook, despachar } = sistema;
  const [restauranteId, platoId, clienteId, repartidorId] = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  const lugar = { latitud: Math.random() * 80, longitud: Math.random() * 170 };
  await dbReparto.update(repartidores).set({ libre: false });              // que no se cuele uno de otra prueba
  if (conRepartidor) await dbReparto.insert(repartidores).values({ id: repartidorId, nombre: 'Rosa', ...lugar });
  await db.insert(restaurantes).values({
    id: restauranteId, nombre: 'La Esquina', zona: 'America/Lima', franjas: [{ dia: 1, abre: 12 * 60, cierra: 23 * 60 }], minimoCentavos: 1_500, tarifaPorKmCentavos: 100, ...lugar,
  });
  await db.insert(platos).values({ id: platoId, restauranteId, nombre: 'Pizza', precioCentavos: 1_000 });
  const cliente = { 'x-cliente-id': clienteId }, restaurante = { 'x-restaurante-id': restauranteId }, repartidor = { 'x-repartidor-id': repartidorId };
  const realizar = async (cambios: object = {}, clave: string = randomUUID()) =>
    pedir('POST', '/pedidos', { ...cliente, 'idempotency-key': clave }, { restauranteId, platos: [{ platoId, cantidad: 2 }], direccion: { calle: 'Av. Larco 123', ...lugar }, ...cambios });
  return {
    lugar, restauranteId, platoId, clienteId, cliente, restaurante, repartidor, realizar,
    nuevoPedido: async () => (await (await realizar()).json() as { pedidoId: string }).pedidoId,
    ver: async (id: string) => await (await pedir('GET', `/seguimiento/${id}`, cliente)).json() as { pasos: { nombre: string; en: string }[]; pago: string; cierre: string | null; cancelando: boolean; repartidor: string | null; estimadoPara: string },
    pantalla: async () => await (await pedir('GET', '/cocina/pantalla', restaurante)).json() as { comandaId: string; pedidoId: string; estado: string; platos: string[]; notas: string | null; repartidor: string | null }[],
    aceptar: (id: string) => pedir('POST', `/pedidos/${id}/aceptar`, restaurante, { minutos: 40 }),
    async cocinar(comandaId: string, ...pasos: ('aceptar' | 'iniciar' | 'lista')[]) {
      for (const paso of pasos) { await pedir('POST', `/cocina/comandas/${comandaId}/${paso}`, restaurante); await despachar(); }
    },
    /** Paga, y la pasarela confirma o rechaza. */
    async pagar(id: string, aprobado = true) {
      await pedir('POST', `/pedidos/${id}/pagar`, cliente);
      await despachar();
      const intento = pasarela.cobros.findLast((c) => c.pagoId === id)?.intento;
      const cuerpo = JSON.stringify({ order: id, attempt: intento, charge: `ref_${id}`, ...(aprobado ? { status: 'approved' } : { status: 'declined', decline_code: 'insufficient_funds' }) });
      await webhook(cuerpo);
      await webhook(cuerpo);                                          // las pasarelas repiten el aviso
      await despachar();
    },
    reembolsado: (id: string) => pasarela.reembolsos.filter((r) => r.pagoId === id).map((r) => r.montoCentavos),
    cupon: async () => {
      const codigo = `C${randomUUID().slice(0, 8)}`.toUpperCase();
      await db.insert(cupones).values({ codigo, fijoCentavos: 500, minimoCentavos: 1_000, valeHasta: new Date('2099-01-01') });
      return codigo;
    },
  };
}
