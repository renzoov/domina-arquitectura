// #region memoria
/** Lo que las copias del servidor comparten y se puede perder. Todo puede fallar: quien la usa decide qué hacer sin ella. */
export interface MemoriaCompartida {
  leer(clave: string): Promise<string | null>;
  guardar(clave: string, valor: string, segundos: number): Promise<void>;
  borrar(clave: string): Promise<void>;
  /** Solo el primero que llega recibe `true`, hasta que se borre o pase el tiempo. */
  tomar(clave: string, segundos: number): Promise<boolean>;
  /** Una cubeta de fichas: caben `capacidad` y se recuperan `porSegundo`. Devuelve si quedaba alguna. */
  gastarFicha(clave: string, capacidad: number, porSegundo: number): Promise<boolean>;
  /** Le llega a todas las copias que estén escuchando en este momento, y a nadie más. */
  publicar(texto: string): Promise<void>;
  escuchar(oyente: (texto: string) => void): void;
}
// #endregion memoria
