import { createClient } from 'redis';
import type { Log } from './deps';
import type { MemoriaCompartida } from './memoria';

// #region fichas
/** Leer, calcular y guardar tiene que ser un solo paso: si no, dos copias gastarían la misma ficha. Valkey ejecuta el guion entero sin
 *  atender a nadie más. La hora también es la suya, porque los relojes de las copias no coinciden. */
const GASTAR = `
  local c = redis.call('HMGET', KEYS[1], 'fichas', 'en')
  local t = redis.call('TIME')
  local ahora, capacidad, ritmo = t[1] + t[2] / 1000000, tonumber(ARGV[1]), tonumber(ARGV[2])
  local fichas = math.min(capacidad, (tonumber(c[1]) or capacidad) + (ahora - (tonumber(c[2]) or ahora)) * ritmo)
  local pasa = fichas >= 1
  if pasa then fichas = fichas - 1 end
  redis.call('HSET', KEYS[1], 'fichas', tostring(fichas), 'en', string.format('%.6f', ahora))
  redis.call('EXPIRE', KEYS[1], math.ceil(capacidad / ritmo) + 1)
  return pasa and 1 or 0`;
// #endregion fichas

const CANAL = 'pedidos:avisos';

// #region valkey
export class MemoriaValkey implements MemoriaCompartida {
  private readonly cliente;
  private readonly oyente;

  /** Si Valkey no contesta pronto, es como si no estuviera: una caché lenta es peor que ninguna. */
  constructor(url: string, log: Log, private readonly esperaMs = 100) {
    this.cliente = createClient({ url, disableOfflineQueue: true, socket: { connectTimeout: 1_000, reconnectStrategy: (n) => Math.min(n * 100, 2_000) } });
    this.oyente = this.cliente.duplicate();                                  // quien se suscribe ya no puede pedir otra cosa
    let avisado = false;
    this.cliente.on('error', (e) => { if (!avisado) log.error({ error: String(e) }, 'Valkey no está disponible: se sigue sin caché'); avisado = true; });
    this.cliente.on('ready', () => { avisado = false; });
    this.oyente.on('error', () => {});                                       // ya lo dijo el otro
    void this.cliente.connect().catch(() => {});
  }

  leer(clave: string) { return this.pronto(this.cliente.get(clave)); }
  async guardar(clave: string, valor: string, segundos: number) { await this.pronto(this.cliente.set(clave, valor, { EX: segundos })); }
  async borrar(clave: string) { await this.pronto(this.cliente.del(clave)); }
  async tomar(clave: string, segundos: number) { return await this.pronto(this.cliente.set(clave, '1', { NX: true, EX: segundos })) === 'OK'; }
  async gastarFicha(clave: string, capacidad: number, porSegundo: number) {
    return await this.pronto(this.cliente.eval(GASTAR, { keys: [clave], arguments: [String(capacidad), String(porSegundo)] })) === 1;
  }
  async publicar(texto: string) { await this.pronto(this.cliente.publish(CANAL, texto)); }
  escuchar(oyente: (texto: string) => void) {
    void this.oyente.connect().then(() => this.oyente.subscribe(CANAL, oyente)).catch(() => {});       // al reconectar se suscribe solo
  }
  cerrar() { this.cliente.destroy(); this.oyente.destroy(); }

  private pronto<T>(respuesta: Promise<T>): Promise<T> {
    let limite: NodeJS.Timeout;
    const tarde = new Promise<never>((_, mal) => { limite = setTimeout(() => mal(new Error('Valkey tardó demasiado')), this.esperaMs); });
    return Promise.race([respuesta, tarde]).finally(() => clearTimeout(limite));
  }
}
// #endregion valkey
