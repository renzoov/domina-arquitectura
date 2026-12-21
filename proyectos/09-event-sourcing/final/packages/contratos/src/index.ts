// Los eventos que cruzan entre módulos. Este paquete es lo único que comparten quien publica y quien escucha.
import { z } from 'zod';
import * as cocina from './cocina';
import * as pagos from './pagos';
import * as pedidos from './pedidos';
import * as reparto from './reparto';

export * from './cocina';
export * from './pagos';
export * from './pedidos';
export * from './reparto';

export const EventoDeIntegracion = z.discriminatedUnion('tipo', [
  pedidos.PedidoRealizadoV1, pedidos.PedidoAceptadoV1, pedidos.PedidoRechazadoV1, pedidos.PedidoCanceladoV1, pedidos.PagoTardioV1,
  pagos.PagoIniciadoV1, pagos.PagoConfirmadoV1, pagos.PagoRechazadoV1, pagos.ReembolsoHechoV1,
  cocina.ComandaCreadaV1, cocina.ComandaAceptadaV1, cocina.PreparacionIniciadaV1, cocina.ComandaListaV1, cocina.ComandaDescartadaV1,
  reparto.RepartidorAsignadoV1, reparto.EntregaCompletadaV1,
]);
export type EventoDeIntegracion = z.infer<typeof EventoDeIntegracion>;
