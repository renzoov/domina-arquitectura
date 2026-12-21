import { ErrorDeDominio } from './error-de-dominio';

// #region ids
declare const marca: unique symbol;
type Marca<T, M extends string> = T & { readonly [marca]: M };

export class IdInvalido extends ErrorDeDominio {
  readonly codigo = 'id_invalido';
  constructor(tipo: string) { super(`${tipo} no tiene la forma esperada`); }
}

const id = <M extends string>(tipo: M) => ({
  nuevo: () => crypto.randomUUID() as Marca<string, M>,
  desde(texto: string) {
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(texto)) throw new IdInvalido(tipo);
    return texto as Marca<string, M>;      // el único cast permitido
  },
});

/** Para el compilador son tipos distintos: no se puede pasar un ClienteId donde va un PedidoId. En ejecución, un texto. */
export type PedidoId = Marca<string, 'PedidoId'>;
export const PedidoId = id('PedidoId');
export type ClienteId = Marca<string, 'ClienteId'>;
export const ClienteId = id('ClienteId');
export type RestauranteId = Marca<string, 'RestauranteId'>;
export const RestauranteId = id('RestauranteId');
export type PlatoId = Marca<string, 'PlatoId'>;
export const PlatoId = id('PlatoId');
// #endregion ids
