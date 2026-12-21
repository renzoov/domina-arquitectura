import type { RepositorioDePedidos } from '../../src/aplicacion/puertos';
import { Pedido } from '../../src/dominio/pedido';

// #region repositorio-en-memoria
const copia = (p: Pedido) => Pedido.reconstruir(p);   // como una base: guarda y entrega copias

export class RepositorioDePedidosEnMemoria implements RepositorioDePedidos {
  private readonly datos = new Map<string, Pedido>();
  constructor(iniciales: Pedido[] = []) { iniciales.forEach((p) => this.datos.set(p.id, copia(p))); }
  async buscarPorId(id: string) { const p = this.datos.get(id); return p ? copia(p) : null; }
  async delCliente(clienteId: string) { return [...this.datos.values()].filter((p) => p.clienteId === clienteId).map(copia); }
  async guardar(pedido: Pedido) { this.datos.set(pedido.id, copia(pedido)); }
}
// #endregion repositorio-en-memoria
