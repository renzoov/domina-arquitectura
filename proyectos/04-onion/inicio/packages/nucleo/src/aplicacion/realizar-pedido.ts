import { porEscribir } from '../dominio/por-escribir';
import type { ArmarPedido } from './armar-pedido';
import type { Notificador, Reloj, UnidadDeTrabajo } from './interfaces';
import type { PeticionRealizar, RespuestaRealizar } from './tipos';

// Lección «La capa de aplicación»
export class RealizarPedido {
  constructor(
    private readonly armar: ArmarPedido,
    private readonly unidad: UnidadDeTrabajo,
    private readonly reloj: Reloj,
    private readonly notificador: Notificador,
  ) {}

  /**
   * 1. Arma el pedido (ArmarPedido ya trae el restaurante, el envío y el cupón).
   * 2. Comprueba que el restaurante esté abierto (RestauranteCerrado) y que el subtotal llegue al mínimo (NoLlegaAlMinimo).
   * 3. En la unidad de trabajo, guarda el pedido y, si hubo cupón, registra su uso: las dos cosas, o ninguna.
   * 4. Solo después, avisa.
   */
  async ejecutar(p: PeticionRealizar): Promise<RespuestaRealizar> {
    return porEscribir('RealizarPedido');
  }
}
