import type { Log } from './deps';

// #region log
/** Una línea de JSON por suceso, con la misma forma en todos los servicios: buscando un pedido aparece lo que hizo cada uno. */
export function crearLog(servicio: string): Log {
  const escribir = (nivel: string) => (datos: object, mensaje: string) => console.log(JSON.stringify({ en: new Date().toISOString(), nivel, servicio, mensaje, ...datos }));
  return { info: escribir('info'), error: escribir('error') };
}
// #endregion log
