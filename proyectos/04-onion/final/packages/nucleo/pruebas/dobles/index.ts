// Un doble con estado por cada interfaz del núcleo, escrito una vez y usado en todas las pruebas.
import type {
  CatalogoDeRestaurantes, Distancias, GeneradorDeIds, Notificador, Reloj, RepositorioDeCupones, RepositorioDePedidos, UnidadDeTrabajo,
} from '../../src/aplicacion/interfaces';
import { DistanciaNoDisponible } from '../../src/dominio/errores';
import { Pedido, type Restaurante, type Ubicacion } from '../../src/dominio/modelo';

export { CuponesEnMemoria } from './cupones-en-memoria';

/** Guarda y devuelve copias, como una base: si un servicio olvida guardar, la prueba lo nota. */
export class PedidosEnMemoria implements RepositorioDePedidos {
  private readonly datos = new Map<string, Pedido>();
  get cuantos() { return this.datos.size; }
  async buscarPorId(id: string) {
    const p = this.datos.get(id);
    return p ? Pedido.reconstruir(p) : null;
  }
  async guardar(pedido: Pedido) { this.datos.set(pedido.id, Pedido.reconstruir(pedido)); }
}

export class RestaurantesEnMemoria implements CatalogoDeRestaurantes {
  private readonly datos: Restaurante[];
  constructor(...datos: Restaurante[]) { this.datos = datos; }
  async buscarPorId(id: string) { return this.datos.find((r) => r.id === id) ?? null; }
  async todos() { return this.datos; }
}

/** Los kilómetros que la prueba pida, y las ubicaciones por las que se preguntó. */
export class DistanciasFijas implements Distancias {
  readonly preguntas: [Ubicacion, Ubicacion][] = [];
  constructor(private km: number | 'caidas' = 2) {}
  caer() { this.km = 'caidas'; }
  async entre(origen: Ubicacion, destino: Ubicacion) {
    this.preguntas.push([origen, destino]);
    if (this.km === 'caidas') throw new DistanciaNoDisponible();
    return this.km;
  }
}

/** new RelojFijo('2027-01-10', '13:00'): la fecha, para los cupones; la hora, para el restaurante. */
export class RelojFijo implements Reloj {
  constructor(private readonly fecha = '2027-01-10', private readonly hora = '13:00') {}
  ahora() { return new Date(this.fecha); }
  minutosDelDia() {
    const [h = 0, m = 0] = this.hora.split(':').map(Number);
    return h * 60 + m;
  }
}

export class NotificadorEspia implements Notificador {
  readonly nuevos: string[] = [];
  readonly cancelaciones: string[] = [];
  async avisarNuevoPedido(p: Pedido) { this.nuevos.push(p.id); }
  async avisarCancelacion(p: Pedido) { this.cancelaciones.push(p.id); }
}

export class IdsEnOrden implements GeneradorDeIds {
  private n = 0;
  nuevo() { return `p-${++this.n}`; }
}

/** Sin transacción de verdad: que la base deshaga las dos cosas se prueba en el borde, contra PostgreSQL. */
export class UnidadDirecta implements UnidadDeTrabajo {
  constructor(private readonly repositorios: { pedidos: RepositorioDePedidos; cupones: RepositorioDeCupones }) {}
  ejecutar<T>(trabajo: (r: { pedidos: RepositorioDePedidos; cupones: RepositorioDeCupones }) => Promise<T>) { return trabajo(this.repositorios); }
}
