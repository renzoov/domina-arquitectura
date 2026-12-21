import { CuponRechazado } from '../errores';
import type { ApiDePedidos, Cotizacion } from '../interfaces';
import type { Carrito } from '../modelo/carrito';

// #region aplicar-cupon
/** La app no conoce los cupones: le pide a la API el precio real del carrito con ese código. */
export class AplicarCupon {
  constructor(private readonly api: ApiDePedidos) {}

  async ejecutar(carrito: Carrito, texto: string): Promise<{ codigo: string; cotizacion: Cotizacion }> {
    const codigo = texto.trim().toUpperCase();
    if (!codigo) throw new CuponRechazado('Escribe el código del cupón');
    return { codigo, cotizacion: await this.api.cotizar(carrito, codigo) };
  }
}
// #endregion aplicar-cupon
