import type { Ubicacion } from '../../dominio/ubicacion';

// #region gestionar-pedidos
// Lo que la aplicación ofrece para cambiar pedidos. Datos simples: ni req, ni res, ni entidades.
export interface PeticionRealizar {
  clienteId: string;
  restauranteId: string;
  platos: { platoId: string; cantidad: number }[];
  destino: Ubicacion;
}

export interface GestionarPedidos {
  realizar(p: PeticionRealizar): Promise<{ pedidoId: string; totalCentavos: number }>;
  cancelar(pedidoId: string, clienteId: string): Promise<void>;
}
// #endregion gestionar-pedidos
