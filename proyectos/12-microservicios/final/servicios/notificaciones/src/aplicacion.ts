import { Dinero } from '@pedidos/compartido';
import type { Deps } from '@pedidos/plataforma/deps';
import { metricasDeHttp } from '@pedidos/plataforma/metricas';
import { aplicacionBase, type Servicio } from '@pedidos/plataforma/servicio';
import { eq } from 'drizzle-orm';
import type { Correo } from './correo';
import { clientes, enviados } from './esquema';

export { correoEnSombra, correoPorConsola, type Aviso, type Correo } from './correo';
export { migraciones } from './migraciones';

// #region notificaciones
/** Traduce hechos a mensajes. Ningún otro servicio sabe que existe, y no publica nada. */
export function crearNotificaciones({ bus, db, correo, metricas = metricasDeHttp() }: Deps & { correo: Correo; metricas?: ReturnType<typeof metricasDeHttp> }): Servicio {
  const avisar = async (pedidoId: string, clienteId: string, texto: string, clave = `${pedidoId}:${texto}`) => {
    const nuevo = await db.insert(enviados).values({ clave }).onConflictDoNothing().returning();
    if (nuevo.length === 0) return;                                // ya se envió
    try { await correo.enviar({ clave, clienteId, texto }); }
    catch (e) { await db.delete(enviados).where(eq(enviados.clave, clave)); throw e; }      // que se reintente
  };
  bus.al('PedidoRealizado', 'notificaciones', async (e) => { await db.insert(clientes).values({ pedidoId: e.pedidoId, clienteId: e.clienteId }).onConflictDoNothing(); });
  bus.al('PedidoAceptado', 'notificaciones', (e) => avisar(e.pedidoId, e.clienteId, 'Tu pedido fue aceptado'));
  bus.al('PedidoRechazado', 'notificaciones', (e) => avisar(e.pedidoId, e.clienteId, 'El restaurante no pudo aceptar tu pedido'));
  bus.al('RepartidorAsignado', 'notificaciones', (e) => avisar(e.pedidoId, e.clienteId, `${e.repartidor} va en camino`));
  bus.al('EntregaCompletada', 'notificaciones', (e) => avisar(e.pedidoId, e.clienteId, '¡Buen provecho!'));
  bus.al('CancelacionRechazada', 'notificaciones', (e) => avisar(e.pedidoId, e.clienteId, 'La cocina ya había empezado: tu pedido sigue en marcha'));
  bus.al('ReembolsoHecho', 'notificaciones', async (e) => {
    const [cliente] = await db.select().from(clientes).where(eq(clientes.pedidoId, e.pedidoId));
    if (cliente) await avisar(e.pedidoId, cliente.clienteId, `Te devolvimos ${Dinero.centavos(e.montoCentavos)}`, e.reembolsoId);
  });

  return { ...aplicacionBase(db, metricas), vueltas: [] };
}
// #endregion notificaciones
