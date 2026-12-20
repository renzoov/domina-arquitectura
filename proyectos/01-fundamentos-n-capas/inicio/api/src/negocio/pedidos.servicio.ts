import { porEscribir } from '../compartido/por-escribir';
import type { DatosPedido, Pedido } from './tipos';

// Los errores con nombre ya están en ./errores. La hora se pide a `reloj.ahora()` (../compartido/reloj),
// nunca a `new Date()`: así las pruebas pueden fijarla.

/**
 * 1. Busca el restaurante y comprueba que esté abierto.
 * 2. Arma las líneas con los precios del MENÚ, no con los de la petición.
 * 3. Comprueba el mínimo de compra y guarda el pedido como pendiente.
 */
export async function realizarPedido(datos: DatosPedido): Promise<Pedido> {
  return porEscribir('realizar un pedido');
}

/** Solo si está pendiente, y solo si es de ese cliente. Un pedido ajeno se trata como si no existiera. */
export async function cancelarPedido(id: string, clienteId: string): Promise<Pedido> {
  return porEscribir('cancelar un pedido');
}

export async function verPedido(id: string, clienteId: string): Promise<Pedido> {
  return porEscribir('ver un pedido');
}

export async function listarPedidos(clienteId: string): Promise<Pedido[]> {
  return porEscribir('listar los pedidos');
}
