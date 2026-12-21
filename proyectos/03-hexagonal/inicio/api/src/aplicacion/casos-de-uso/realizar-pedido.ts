import { porEscribir } from '../dominio/por-escribir';
import type { PeticionRealizar } from '../puertos/entrada/gestionar-pedidos';
import type { CatalogoDeRestaurantes } from '../puertos/salida/catalogo-de-restaurantes';
import type { Cobrador } from '../puertos/salida/cobrador';
import type { GeneradorDeIds } from '../puertos/salida/generador-de-ids';
import type { Notificador } from '../puertos/salida/notificador';
import type { Reloj } from '../puertos/salida/reloj';
import type { RepositorioDePedidos } from '../puertos/salida/repositorio-de-pedidos';

// Lección «El núcleo detrás de los puertos». Es el de Clean con dos puertos más: el cobrador y el notificador.
export class RealizarPedido {
  constructor(
    private readonly restaurantes: CatalogoDeRestaurantes,
    private readonly pedidos: RepositorioDePedidos,
    private readonly cobrador: Cobrador,
    private readonly notificador: Notificador,
    private readonly reloj: Reloj,
    private readonly ids: GeneradorDeIds,
  ) {}

  /**
   * 1. Busca el restaurante (RestauranteNoEncontrado) y comprueba que esté abierto a la hora del reloj (RestauranteCerrado).
   * 2. Arma las líneas con los precios del MENÚ, crea el pedido y comprueba el mínimo (NoLlegaAlMinimo).
   * 3. Cobra. Si no se aprueba, PagoRechazado con el motivo, y no se guarda nada.
   * 4. Guarda, y solo después avisa del nuevo pedido.
   */
  async ejecutar(p: PeticionRealizar): Promise<{ pedidoId: string; totalCentavos: number }> {
    return porEscribir('RealizarPedido');
  }
}
