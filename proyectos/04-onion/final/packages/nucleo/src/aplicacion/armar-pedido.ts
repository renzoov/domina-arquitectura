import { CuponRechazado, RestauranteNoEncontrado } from '../dominio/errores';
import { Cantidad } from '../dominio/modelo/cantidad';
import type { Cupon } from '../dominio/modelo/cupon';
import { LineaDePedido } from '../dominio/modelo/linea-de-pedido';
import { Pedido } from '../dominio/modelo/pedido';
import type { Restaurante } from '../dominio/modelo/restaurante';
import { Ubicacion } from '../dominio/modelo/ubicacion';
import { CalculadoraDeEnvio } from '../dominio/servicios/calculadora-de-envio';
import { ValidadorDeCupones } from '../dominio/servicios/validador-de-cupones';
import type { CatalogoDeRestaurantes, Distancias, GeneradorDeIds, Reloj, RepositorioDeCupones } from './interfaces';
import type { PeticionRealizar } from './tipos';

// #region armar-pedido
/** Arma un pedido con su envío y su descuento, sin guardar nada. Lo usan RealizarPedido y CotizarPedido:
 *  así el precio que se muestra y el que se cobra salen de las mismas líneas de código. */
export class ArmarPedido {
  private readonly envio = new CalculadoraDeEnvio();        // sin dependencias externas: se crean con new
  private readonly validador = new ValidadorDeCupones();

  constructor(
    private readonly restaurantes: CatalogoDeRestaurantes,
    private readonly distancias: Distancias,
    private readonly cupones: RepositorioDeCupones,
    private readonly reloj: Reloj,
    private readonly ids: GeneradorDeIds,
  ) {}

  async ejecutar(p: PeticionRealizar): Promise<{ pedido: Pedido; restaurante: Restaurante; cupon: Cupon | null }> {
    const restaurante = await this.restaurantes.buscarPorId(p.restauranteId);
    if (!restaurante) throw new RestauranteNoEncontrado(p.restauranteId);

    const lineas = p.platos.map(({ platoId, cantidad }) => {
      const plato = restaurante.plato(platoId);             // PlatoNoDisponible si no está en el menú
      return LineaDePedido.nueva(plato.id, plato.nombre, Cantidad.de(cantidad), plato.precio);
    });
    const destino = Ubicacion.en(p.destino.latitud, p.destino.longitud);
    const pedido = Pedido.crear({ id: this.ids.nuevo(), clienteId: p.clienteId, restauranteId: restaurante.id, destino, lineas });

    const km = await this.distancias.entre(restaurante.ubicacion, destino);
    pedido.fijarEnvio(this.envio.costo(pedido.subtotal, restaurante, km));
    const cupon = p.cupon ? await this.aplicarCupon(p.cupon, pedido) : null;
    return { pedido, restaurante, cupon };
  }
  // #endregion armar-pedido

  // #region aplicar-cupon
  private async aplicarCupon(codigo: string, pedido: Pedido): Promise<Cupon> {
    const cupon = await this.cupones.buscar(codigo);
    if (!cupon) throw new CuponRechazado('no_existe');
    const usos = await this.cupones.usosDe(cupon.codigo, pedido.clienteId);          // consigue el dato…
    const r = this.validador.validar(cupon, pedido.subtotal, usos, this.reloj.ahora());   // …y el dominio decide
    if (!r.aplica) throw new CuponRechazado(r.motivo);
    pedido.aplicarDescuento(r.descuento);
    return cupon;
  }
  // #endregion aplicar-cupon
}
