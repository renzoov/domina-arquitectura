import { Dinero } from '@pedidos/compartido';
import { eq } from 'drizzle-orm';
import type { Deps } from '../../compartido/infraestructura/deps';
import { clientes, enviados } from './interno/esquema';

export interface Correo { enviar(aviso: { clienteId: string; texto: string }): Promise<void> }
/** Por consola. Para enviar correos de verdad, escribe otro con la misma función. */
export const correoPorConsola: Correo = { async enviar({ clienteId, texto }) { console.log(`[correo] ${clienteId}: ${texto}`); } };

// #region notificaciones
/** Traduce hechos a mensajes. Ningún otro módulo sabe que existe. */
export const crearNotificaciones = ({ bus, db, correo }: Pick<Deps, 'db' | 'bus' | 'log' | 'reloj'> & { correo: Correo }) => ({
  suscribir() {
    const avisar = async (pedidoId: string, clienteId: string, texto: string, clave = `${pedidoId}:${texto}`) => {
      const nuevo = await db.insert(enviados).values({ clave }).onConflictDoNothing().returning();
      if (nuevo.length === 0) return;                                // ya se envió
      try { await correo.enviar({ clienteId, texto }); }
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
  },
});
// #endregion notificaciones
