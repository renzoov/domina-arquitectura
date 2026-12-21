// Errores de la aplicación: no son reglas del negocio, sino lo que puede salir mal al buscar algo.
import { ErrorDeNegocio } from '../dominio/errores';

export class PedidoNoEncontrado extends ErrorDeNegocio {
  readonly codigo = 'pedido_no_encontrado';
  constructor(readonly pedidoId: string) { super('No existe ese pedido'); }
}

export class RestauranteNoEncontrado extends ErrorDeNegocio {
  readonly codigo = 'restaurante_no_encontrado';
  constructor(readonly restauranteId: string) { super('No existe ese restaurante'); }
}

/** El pedido existe, pero es de otro cliente. El adaptador HTTP responde como si no existiera. */
export class NoEsTuPedido extends ErrorDeNegocio {
  readonly codigo = 'no_es_tu_pedido';
  constructor(readonly pedidoId: string) { super('Ese pedido es de otro cliente'); }
}
