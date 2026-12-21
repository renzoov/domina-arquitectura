// Los casos de uso armados con dobles en memoria: para probar los adaptadores de entrada sin base.
import { CancelarPedido } from '../../src/aplicacion/cancelar-pedido';
import type { ConsultaDePedidos } from '../../src/aplicacion/listar-pedidos';
import { ListarPedidos } from '../../src/aplicacion/listar-pedidos';
import type { CatalogoDeRestaurantes, RepositorioDePedidos } from '../../src/aplicacion/puertos';
import { RealizarPedido } from '../../src/aplicacion/realizar-pedido';
import { VerPedido } from '../../src/aplicacion/ver-pedido';
import { polleria } from '../constructores';
import { NotificadorQueAnota } from './notificador-que-anota';
import { catalogoEnMemoria, idsFijos, relojFijo } from './puertos-simples';
import { RepositorioDePedidosEnMemoria } from './repositorio-de-pedidos-en-memoria';

interface Puertos { pedidos?: RepositorioDePedidos; restaurantes?: CatalogoDeRestaurantes }

export function casosConPuertosEnMemoria({ pedidos = new RepositorioDePedidosEnMemoria(), restaurantes = catalogoEnMemoria([polleria()]) }: Puertos = {}) {
  const consulta: ConsultaDePedidos = { resumenDelCliente: async () => [] };
  return {
    realizar: new RealizarPedido(restaurantes, pedidos, relojFijo('13:00'), idsFijos(crypto.randomUUID())),
    cancelar: new CancelarPedido(pedidos, new NotificadorQueAnota()),
    ver: new VerPedido(pedidos, restaurantes),
    listar: new ListarPedidos(consulta),
  };
}
