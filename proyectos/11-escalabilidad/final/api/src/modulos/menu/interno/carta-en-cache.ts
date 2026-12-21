import { setTimeout as esperar } from 'node:timers/promises';
import type { Deps } from '../../../compartido/infraestructura/deps';

const [SEGUNDOS, SI_NO_EXISTE, ESPERAS, PAUSA_MS] = [300, 15, 10, 20];

// #region carta-en-cache
/** La memoria compartida, primero; la base, solo si hace falta. Nada de lo que falle aquí impide ver la carta. */
export function cartaEnCache<Carta>({ memoria, metricas, log }: Pick<Deps, 'memoria' | 'metricas' | 'log'>, consultar: (id: string) => Promise<Carta | null>) {
  const clave = (id: string) => `menu:${id}`, turno = (id: string) => `menu:${id}:turno`;

  async function calcular(id: string): Promise<Carta | null> {
    metricas.menu.inc({ resultado: 'fallo' });
    const carta = await consultar(id);
    // También se guarda que no existe, por poco tiempo. Y el azar evita que mil cartas caduquen en el mismo segundo.
    const segundos = carta ? SEGUNDOS + Math.floor(Math.random() * 60) : SI_NO_EXISTE;
    void memoria.guardar(clave(id), JSON.stringify(carta), segundos).then(() => memoria.borrar(turno(id))).catch(() => {});       // sin esperar: la respuesta ya está
    return carta;
  }

  return {
    async leer(id: string): Promise<Carta | null> {
      try {
        // Si caduca la más pedida, una sola petición va a la base. Las otras esperan un momento, y no para siempre.
        for (let i = 0; i < ESPERAS; i++) {
          const guardada = await memoria.leer(clave(id));
          if (guardada !== null) { metricas.menu.inc({ resultado: 'acierto' }); return JSON.parse(guardada) as Carta | null; }
          if (await memoria.tomar(turno(id), 5)) break;
          await esperar(PAUSA_MS);
        }
      } catch (e) { log.info({ error: String(e) }, 'la carta se lee sin caché'); }
      return calcular(id);
    },
    /** Después de guardar el cambio. Si no se puede borrar, la carta vieja dura hasta que caduque: por eso todo tiene un tiempo. */
    olvidar: (id: string) => memoria.borrar(clave(id)).catch((e) => log.error({ id, error: String(e) }, 'no se pudo olvidar una carta')),
  };
}
// #endregion carta-en-cache
