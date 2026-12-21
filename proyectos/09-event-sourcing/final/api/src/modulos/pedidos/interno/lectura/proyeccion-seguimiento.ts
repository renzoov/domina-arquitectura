import type { EventoDeIntegracion } from '@pedidos/contratos';
import { eq, sql } from 'drizzle-orm';
import type { Tx } from '../../../../compartido/infraestructura/db';
import { registroComun, type Proyeccion } from '../../../../compartido/infraestructura/proyecciones';
import { seguimiento, type FilaDeSeguimiento, type NombreDePaso } from './esquema';

type Cambio = Partial<FilaDeSeguimiento>;

// #region proyeccion-seguimiento
/** Los mismos eventos que la cocina, otra forma: aquí cada hecho agrega un paso, con la hora en que ocurrió. */
export async function aplicarSeguimiento(tx: Tx, e: EventoDeIntegracion): Promise<FilaDeSeguimiento | undefined> {
  const cambiar = async (cambio: Cambio | { pasos: ReturnType<typeof sql> }) =>
    (await tx.update(seguimiento).set(cambio).where(eq(seguimiento.pedidoId, e.pedidoId)).returning())[0];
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
    case 'PagoConfirmado': return cambiar({ pago: 'pagado' });
    case 'PagoRechazado': return cambiar({ pago: 'rechazado' });
    case 'PedidoCancelado': return cambiar({ cierre: 'cancelado' });
    case 'PedidoRechazado': return cambiar({ cierre: 'rechazado' });
    default: return undefined;
  }
}
// #endregion proyeccion-seguimiento

export const proyeccionDeSeguimiento: Proyeccion<EventoDeIntegracion> = { nombre: 'seguimiento', fuente: registroComun, aplicar: aplicarSeguimiento, vaciar: (tx) => tx.delete(seguimiento) };
