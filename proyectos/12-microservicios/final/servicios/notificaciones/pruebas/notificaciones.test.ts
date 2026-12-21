import { randomUUID } from 'node:crypto';
import type { Mensaje } from '@pedidos/contratos';
import { BusEnMemoria } from '@pedidos/plataforma/bus-en-memoria';
import { baseDePrueba } from '@pedidos/plataforma/migrar';
import { relojDelSistema } from '@pedidos/plataforma/reloj';
import { eq } from 'drizzle-orm';
import { afterAll, expect, it } from 'vitest';
import { correoEnSombra, crearNotificaciones, migraciones, type Aviso, type Correo } from '../src/aplicacion';
import { sombra } from '../src/esquema';

const log = { info() {}, error() {} }, db = await baseDePrueba(migraciones);
afterAll(() => db.$client.end());
function servicio(correo: Correo) {
  const bus = new BusEnMemoria(log);
  crearNotificaciones({ db, bus, log, reloj: relojDelSistema, correo });
  return (mensaje: Mensaje, id: string = randomUUID()) => bus.publicar({ id, correlacion: mensaje.pedidoId, causa: null, profundidad: 0, mensaje });
}
const asignado = (): Extract<Mensaje, { tipo: 'RepartidorAsignado' }> => ({ tipo: 'RepartidorAsignado', version: 1, pedidoId: randomUUID(), restauranteId: randomUUID(), clienteId: randomUUID(), repartidor: 'Rosa', ocurrioEn: new Date().toISOString() });

it('un mensaje repetido es un solo correo; y si el correo falla, se puede reintentar', async () => {
  const enviados: Aviso[] = [];
  let falla = true;
  const llega = servicio({ async enviar(a) { if (falla) { falla = false; throw new Error('sin correo'); } enviados.push(a); } }), m = asignado();
  await expect(llega(m, 'reparto:1')).rejects.toThrow();
  await llega(m, 'reparto:1');
  await llega(m, 'reparto:1');
  expect(enviados.map((a) => a.texto)).toEqual(['Rosa va en camino']);
});

// #region prueba-sombra
it('en la sombra anota lo que enviaría, con la misma clave con la que se va a comparar', async () => {
  const m = asignado();
  await servicio(correoEnSombra(db))(m);
  expect(await db.select().from(sombra).where(eq(sombra.clienteId, m.clienteId))).toEqual([{ clave: `${m.pedidoId}:Rosa va en camino`, clienteId: m.clienteId, texto: 'Rosa va en camino' }]);
});
// #endregion prueba-sombra
