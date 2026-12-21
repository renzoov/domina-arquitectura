import type { CotizacionDto, ErrorDto, NuevoPedidoDto, PedidoCreadoDto, ResumenDePedidoDto, RestauranteDto, VistaDelPedidoDto } from '@pedidos/compartido';
import type { Carrito } from '../../nucleo/modelo/carrito';
import { CuponRechazado, ErrorDelServidor, NoLlegaAlMinimo, NoSePuedeCancelar, RestauranteCerrado } from '../../nucleo/errores';
import type { ApiDePedidos, EstadoParaMostrar } from '../../nucleo/interfaces';

// La dirección de entrega queda fuera de este tema: siempre es la misma, en Miraflores, Lima.
export const DESTINO = { latitud: -12.1191, longitud: -77.0311 };

// #region api-http
const ERRORES: Record<string, (m: string) => Error> = {
  restaurante_cerrado: (m) => new RestauranteCerrado(m),
  no_llega_al_minimo: (m) => new NoLlegaAlMinimo(m),
  cupon_rechazado: (m) => new CuponRechazado(m),
  no_se_puede_cancelar: (m) => new NoSePuedeCancelar(m),
};

const aDto = (carrito: Carrito, cupon?: string): NuevoPedidoDto => ({
  restauranteId: carrito.restauranteId ?? '',
  platos: carrito.lineas.map((l) => ({ platoId: l.plato.id, cantidad: l.cantidad.valor })),
  destino: DESTINO,
  cupon,
});

export class ApiDePedidosFetch implements ApiDePedidos {
  constructor(private readonly base: string, private readonly cliente: () => string) {}

  cotizar(carrito: Carrito, cupon?: string) { return this.pedir<CotizacionDto>('POST', '/cotizaciones', aDto(carrito, cupon)); }

  async enviarPedido(carrito: Carrito, cupon?: string) {
    const r = await this.pedir<PedidoCreadoDto>('POST', '/pedidos', aDto(carrito, cupon));
    return { pedidoId: r.pedidoId };
  }

  async verEstado(pedidoId: string): Promise<EstadoParaMostrar> {
    const v = await this.pedir<VistaDelPedidoDto>('GET', `/pedidos/${pedidoId}`);
    return { estado: v.estado, sePuedeCancelar: v.mostrarCancelar, restaurante: v.restaurante, lineas: v.lineas, total: v.total, cargos: v.cargos, llegada: v.llegada };
  }

  cancelar(pedidoId: string) { return this.pedir<void>('DELETE', `/pedidos/${pedidoId}`); }

  // Lecturas sin reglas: las pantallas las piden directamente, sin caso de uso (ver «Cuándo es demasiado»).
  restaurantes() { return this.pedir<RestauranteDto[]>('GET', '/restaurantes'); }
  restaurante(id: string) { return this.pedir<RestauranteDto>('GET', `/restaurantes/${id}`); }
  misPedidos() { return this.pedir<ResumenDePedidoDto[]>('GET', '/pedidos'); }

  private async pedir<T>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
    let res: Response;
    try {
      res = await fetch(this.base + ruta, {
        method: metodo,
        headers: { 'content-type': 'application/json', 'x-cliente-id': this.cliente() },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      });
    } catch {
      throw new ErrorDelServidor('No hay conexión con la plataforma. Inténtalo de nuevo.');
    }
    if (res.ok) return res.status === 204 ? (undefined as T) : res.json();
    if (res.status === 404) throw new ErrorDelServidor('No encontramos lo que buscas.');
    const { error, mensaje }: ErrorDto = await res.json().catch(() => ({ error: '' }));
    throw (ERRORES[error] ?? ((m: string) => new ErrorDelServidor(m || 'Algo salió mal. Inténtalo de nuevo.')))(mensaje ?? '');
  }
}
// #endregion api-http
