import { Pedido } from '../../../aplicacion/dominio/pedido';
import type { RepositorioDePedidos } from '../../../aplicacion/puertos/salida/repositorio-de-pedidos';

// #region repositorio-en-memoria
/** Como una base de datos: guarda y entrega copias. Si un caso de uso olvida guardar, aquí también se nota. */
const copia = (p: Pedido) => Pedido.reconstruir(p);

export class RepositorioDePedidosEnMemoria implements RepositorioDePedidos {
  private readonly datos = new Map<string, Pedido>();

  async buscarPorId(id: string) {
    const p = this.datos.get(id);
    return p ? copia(p) : null;
  }
  async guardar(pedido: Pedido) { this.datos.set(pedido.id, copia(pedido)); }

  /** Ayuda para las pruebas: lleva un pedido a cocina por el camino de siempre, el de la entidad. */
  async marcarEnCocina(id: string) {
    const pedido = (await this.buscarPorId(id))!;
    pedido.pasarACocina();
    await this.guardar(pedido);
  }
}
// #endregion repositorio-en-memoria
