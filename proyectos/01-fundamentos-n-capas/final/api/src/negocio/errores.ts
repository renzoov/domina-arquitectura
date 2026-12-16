import { aHora, formatearDolares, TEXTO_DEL_ESTADO, type EstadoDelPedido } from '@pedidos/compartido';

// #region errores
export class ErrorDeNegocio extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = new.target.name;
  }
}

export class NoEncontrado extends ErrorDeNegocio {}

export class RestauranteNoEncontrado extends NoEncontrado {
  constructor(id: string) { super(`No existe el restaurante ${id}.`); }
}

export class PedidoNoEncontrado extends NoEncontrado {
  constructor(id: string) { super(`No existe el pedido ${id}.`); }
}

export class RestauranteCerrado extends ErrorDeNegocio {
  constructor(readonly abre: number) { super(`El restaurante está cerrado. Abre a las ${aHora(abre)}.`); }
}

export class NoLlegaAlMinimo extends ErrorDeNegocio {
  constructor(readonly falta: number) { super(`Faltan ${formatearDolares(falta)} para llegar al mínimo de compra.`); }
}

export class PlatoNoDisponible extends ErrorDeNegocio {
  constructor(platoId: string) { super(`El plato ${platoId} no está en el menú de este restaurante.`); }
}

export class NoSePuedeCancelar extends ErrorDeNegocio {
  constructor(estado: EstadoDelPedido) { super(`El pedido ya está ${TEXTO_DEL_ESTADO[estado]} y no se puede cancelar.`); }
}
// #endregion errores
