import { CalculadoraDeEnvio } from '../../../dominio/calculadora-de-envio';
import { RestauranteNoEncontrado } from '../../../dominio/errores';
import { Pedido } from '../../../dominio/pedido';
import { Ubicacion } from '../../../dominio/ubicacion';
import { comando } from '../../../infraestructura/pipeline';
import { cargarRestaurante, guardarPedido } from './datos';
import { esquemaRealizar, type RespuestaRealizar } from './peticion';

// #region handler
export const realizarPedido = comando('realizar-pedido', esquemaRealizar, async (p, { db, distancias, notificador, reloj }): Promise<RespuestaRealizar> => {
  const restaurante = await cargarRestaurante(db, p.restauranteId);
  if (!restaurante) throw new RestauranteNoEncontrado(p.restauranteId);

  const lineas = restaurante.lineas(p.platos);
  const pedido = Pedido.nuevo({ id: crypto.randomUUID(), restaurante, lineas, minutosDelDia: reloj.minutosDelDia() });
  const destino = Ubicacion.en(p.direccion.latitud, p.direccion.longitud);
  const km = await distancias.entre(restaurante.ubicacion, destino);
  pedido.fijarEnvio(new CalculadoraDeEnvio().costo(pedido.subtotal, restaurante, km));

  await guardarPedido(db, { pedido, lineas, destino, clienteId: p.clienteId, restauranteId: restaurante.id });
  await notificador.avisarNuevoPedido(pedido.id, restaurante.id);
  return { pedidoId: pedido.id, envioCentavos: pedido.envio.centavos, totalCentavos: pedido.total.centavos };
}, { transaccion: false });   // espera al mapa: abre la suya en guardarPedido, cuando ya tiene todo
// #endregion handler
