import type { MiddlewareHandler } from 'hono';
import { sign } from 'hono/jwt';

const VIGENCIA_S = 60;
/** Quién llama, a quién, y hasta cuándo vale. Dura un minuto: si alguien lo copia, le sirve de poco. */
export const presentarse = (quien: string, destino: string, clave: string): Promise<string> =>
  sign({ iss: quien, aud: destino, exp: Math.floor(Date.now() / 1000) + VIGENCIA_S }, clave, 'HS256');

/** Estar dentro de la red no alcanza. Se comprueba que el pase sea auténtico (401) y que quien llama tenga permiso (403). */
export const soloPara = (_yo: string, _clave: string, _permitidos: readonly string[]): MiddlewareHandler => async (_c, siguiente) => {
  // Falta: hoy pasa cualquiera. El pase viene en `authorization: Bearer …`. Comprueba con `verify` que sea auténtico y que sea para este
  // servicio (`aud`); si no, 401. Si es auténtico pero quien llama (`iss`) no está en la lista, 403.
  await siguiente();
};
