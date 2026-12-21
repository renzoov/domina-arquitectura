import type { EventoDeIntegracion } from '@pedidos/contratos';
import type { EventoDePedido } from '../dominio/eventos';
import type { Pedido } from '../dominio/pedido';

// #region traductor
/** Del evento de dominio al contrato: los tipos del modelo se quedan adentro, y se agrega lo que otros módulos necesitan. */
export function aEventoDeIntegracion(e: EventoDePedido, p: Pedido): EventoDeIntegracion {
  const base = { version: 1 as const, pedidoId: e.pedidoId, ocurrioEn: e.ocurrioEn.toISOString() };
  const restauranteId = p.restaurante.id;
  const lineas = p.resumenDeLineas.map(({ platoId, nombre, cantidad }) => ({ platoId, nombre, cantidad }));
  switch (e.tipo) {
    case 'PedidoRealizado': return { ...base, tipo: e.tipo, restauranteId, clienteId: p.clienteId, restaurante: p.restaurante.nombre, lineas,
      envioCentavos: p.envio.centavos, descuentoCentavos: p.descuento.centavos, totalCentavos: p.total.centavos };
    case 'PedidoAceptado': {
      const { calle, latitud, longitud } = p.direccion;
      return { ...base, tipo: e.tipo, restauranteId, clienteId: p.clienteId, estimadoPara: e.estimadoPara.toISOString(), lineas, notas: p.notas, origen: p.restaurante.ubicacion, destino: { calle, latitud, longitud } };
    }
    case 'PedidoRechazado': return { ...base, tipo: e.tipo, restauranteId, clienteId: p.clienteId, motivo: e.motivo, reembolsarCentavos: e.reembolsar.centavos };
    case 'PedidoCancelado': return { ...base, tipo: e.tipo, restauranteId, motivo: e.motivo, reembolsarCentavos: e.reembolsar.centavos };
    case 'CancelacionPedida': return { ...base, tipo: e.tipo, restauranteId, motivo: e.motivo };
    case 'CancelacionRechazada': return { ...base, tipo: e.tipo, restauranteId, clienteId: p.clienteId };
  }
}
// #endregion traductor
