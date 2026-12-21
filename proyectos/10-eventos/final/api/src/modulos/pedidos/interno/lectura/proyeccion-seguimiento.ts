import { EventEmitter } from 'node:events';
import type { Mensaje } from '@pedidos/contratos';
import { eq, sql } from 'drizzle-orm';
import type { Tx } from '../../../../compartido/infraestructura/db';
import { registroComun, type Proyeccion } from '../../../../compartido/infraestructura/proyecciones';
import { seguimiento, type FilaDeSeguimiento, type NombreDePaso } from './esquema';

type Cambio = Partial<FilaDeSeguimiento>;
type Pago = FilaDeSeguimiento['pago'];
/** El dinero de un pedido que ya se cerró se cuenta de otra manera. */
const segunElCierre = (cerrado: Pago, abierto: Pago | typeof seguimiento.pago) => sql<Pago>`case when ${seguimiento.cierre} is not null then ${cerrado} else ${abierto} end`;

// #region proyeccion-seguimiento
/** Los mismos eventos que la cocina, otra forma: aquí cada hecho agrega un paso, con la hora en que ocurrió. */
export async function aplicarSeguimiento(tx: Tx, e: Mensaje): Promise<FilaDeSeguimiento | undefined> {
  const cambiar = async (cambio: { [k in keyof Cambio]: Cambio[k] | ReturnType<typeof sql> }) =>
    (await tx.update(seguimiento).set({ ...cambio, version: sql`${seguimiento.version} + 1` }).where(eq(seguimiento.pedidoId, e.pedidoId)).returning())[0];
  const paso = (nombre: NombreDePaso, cambio: Cambio = {}) => {
    const nuevo = JSON.stringify([{ nombre, en: e.ocurrioEn }]);
    // si ese paso ya estaba, el evento se repitió: no se agrega
    return cambiar({ ...cambio, pasos: sql`case when ${seguimiento.pasos} @> ${nuevo}::jsonb then ${seguimiento.pasos} else ${seguimiento.pasos} || ${nuevo}::jsonb end` });
  };
  switch (e.tipo) {
    case 'PedidoRealizado': {
      const { pedidoId, clienteId, restaurante, envioCentavos, descuentoCentavos, totalCentavos } = e;
      return (await tx.insert(seguimiento).values({
        pedidoId, clienteId, restaurante, envioCentavos, descuentoCentavos, totalCentavos, realizadoEn: new Date(e.ocurrioEn),
        platos: e.lineas.map((l) => `${l.cantidad}× ${l.nombre}`), pasos: [{ nombre: 'recibido', en: e.ocurrioEn }],
      }).onConflictDoNothing().returning())[0];
    }
    case 'PedidoAceptado': return paso('aceptado', { estimadoPara: new Date(e.estimadoPara) });
    case 'PreparacionIniciada': return paso('en_cocina');
    case 'ComandaLista': return paso('listo');
    case 'RepartidorAsignado': return paso('en_camino', { repartidor: e.repartidor });
    case 'EntregaCompletada': return paso('entregado');
    case 'PagoIniciado': return cambiar({ pago: 'en_proceso' });
    case 'PagoConfirmado': return cambiar({ pago: segunElCierre('por_devolver', 'pagado') });
    case 'PagoRechazado': return cambiar({ pago: 'rechazado' });
    case 'CancelacionPedida': return cambiar({ cancelando: true });
    case 'CancelacionRechazada': return cambiar({ cancelando: false });
    case 'PedidoCancelado': return cambiar({ cierre: 'cancelado', cancelando: false, ...(e.reembolsarCentavos > 0 && { pago: 'por_devolver' }) });
    case 'PedidoRechazado': return cambiar({ cierre: 'rechazado', ...(e.reembolsarCentavos > 0 && { pago: 'por_devolver' }) });
    case 'ReembolsoHecho': return cambiar({ pago: segunElCierre('devuelto', seguimiento.pago) });
    default: return undefined;
  }
}
// #endregion proyeccion-seguimiento

/** Quien mira su pedido escucha en `cambios`, por el identificador del pedido. */
export const crearProyeccionDeSeguimiento = () => {
  const cambios = new EventEmitter().setMaxListeners(0);
  const proyeccion: Proyeccion<Mensaje, FilaDeSeguimiento> = {
    nombre: 'seguimiento', fuente: registroComun, aplicar: aplicarSeguimiento, vaciar: (tx) => tx.delete(seguimiento),
    avisar(fila) { cambios.emit(fila.pedidoId, fila); },
  };
  return { cambios, proyeccion };
};
