import { comando } from '../../../infraestructura/pipeline';
import { porEscribir } from '../../../infraestructura/por-escribir';
import { esquemaRealizar, type RespuestaRealizar } from './peticion';
export const realizarPedido = comando('realizar-pedido', esquemaRealizar, async (_p, _deps): Promise<RespuestaRealizar> => {
  // 1. Carga el restaurante (datos.ts). Si no está: RestauranteNoEncontrado.
  // 2. Crea el pedido con Pedido.nuevo: él revisa el horario y el mínimo.
  // 3. Pregunta la distancia, calcula el envío con CalculadoraDeEnvio y fíjalo en el pedido.
  // 4. Guarda (datos.ts), avisa al restaurante y responde.
  return porEscribir('realizar-pedido');
}, { transaccion: false });   // espera al mapa: abre la suya en guardarPedido, cuando ya tiene todo
