import type { Log } from '@pedidos/plataforma/deps';
import { conInterruptor } from '@pedidos/plataforma/reintentar';
import type { Pasarela } from '../puertos/pasarela';

// #region pasarela-protegida
/** Quien la llama ya insiste hasta que conteste. Lo que falta es no insistir cinco veces por segundo contra alguien que está caído. */
export function pasarelaProtegida(pasarela: Pasarela, log: Log): Pasarela {
  return {
    iniciarCobro: conInterruptor('pasarela: cobrar', (c: Parameters<Pasarela['iniciarCobro']>[0]) => pasarela.iniciarCobro(c), log),
    reembolsar: conInterruptor('pasarela: reembolsar', (r: Parameters<Pasarela['reembolsar']>[0]) => pasarela.reembolsar(r), log),
    leerConfirmacion: (cuerpo, firma) => pasarela.leerConfirmacion(cuerpo, firma),        // esto no sale del proceso
  };
}
// #endregion pasarela-protegida
