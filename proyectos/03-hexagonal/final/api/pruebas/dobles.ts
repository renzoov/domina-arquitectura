// Los adaptadores de la prueba: tan sencillos que se leen de un vistazo.
import type { Pedido } from '../src/aplicacion/dominio/pedido';
import type { Restaurante } from '../src/aplicacion/dominio/restaurante';
import type { CatalogoDeRestaurantes } from '../src/aplicacion/puertos/salida/catalogo-de-restaurantes';
import type { EstimadorDeEntrega } from '../src/aplicacion/puertos/salida/estimador-de-entrega';
import type { GeneradorDeIds } from '../src/aplicacion/puertos/salida/generador-de-ids';
import type { Notificador } from '../src/aplicacion/puertos/salida/notificador';
import type { Reloj } from '../src/aplicacion/puertos/salida/reloj';
import type { Registro } from '../src/compartido/registro';

// #region dobles
export class NotificadorEspia implements Notificador {
  readonly nuevos: string[] = [];
  readonly cancelaciones: string[] = [];
  async avisarNuevoPedido(p: Pedido) { this.nuevos.push(p.id); }
  async avisarCancelacion(p: Pedido) { this.cancelaciones.push(p.id); }
}

/** new RelojFijo('23:30') siempre dice que son las 23:30. */
export class RelojFijo implements Reloj {
  constructor(private readonly hora: string) {}
  minutosDelDia() {
    const [h = 0, m = 0] = this.hora.split(':').map(Number);
    return h * 60 + m;
  }
}
// #endregion dobles

export class CatalogoDeRestaurantesEnMemoria implements CatalogoDeRestaurantes {
  constructor(private readonly restaurantes: Restaurante[]) {}
  async buscarPorId(id: string) { return this.restaurantes.find((r) => r.id === id) ?? null; }
  async todos() { return this.restaurantes; }
}

export class IdsEnOrden implements GeneradorDeIds {
  private n = 0;
  nuevo() { return `p-${++this.n}`; }
}

export const viajeDe = (minutos: number, aproximado = false): EstimadorDeEntrega => ({ estimar: async () => ({ minutos, aproximado }) });

export class RegistroQueAnota implements Registro {
  readonly errores: Record<string, unknown>[] = [];
  error(datos: Record<string, unknown>) { this.errores.push(datos); }
}
