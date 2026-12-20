import { porEscribir } from '../compartido/por-escribir';
import type { NuevoPedido, Pedido } from '../negocio/tipos';

// Vas a necesitar `db` (./conexion) y las tablas `pedidos` y `lineasDePedido` (./esquema).
// Las filas no salen de esta capa: tradúcelas a `Pedido` antes de devolverlas.

/** Guarda el pedido y sus líneas en una sola transacción. */
export async function guardar(nuevo: NuevoPedido): Promise<Pedido> {
  return porEscribir('guardar un pedido');
}

/** Devuelve null si no existe. */
export async function buscarPorId(id: string): Promise<Pedido | null> {
  return porEscribir('buscar un pedido');
}

export async function cambiarEstado(id: string, estado: Pedido['estado']): Promise<void> {
  porEscribir('cambiar el estado de un pedido');
}

/** Del más nuevo al más viejo. */
export async function listarPorCliente(clienteId: string): Promise<Pedido[]> {
  return porEscribir('listar los pedidos de un cliente');
}
