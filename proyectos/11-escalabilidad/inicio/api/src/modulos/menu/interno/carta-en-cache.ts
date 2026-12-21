import type { Deps } from '../../../compartido/infraestructura/deps';
/** La memoria compartida, primero; la base, solo si hace falta. Nada de lo que falle aquí impide ver la carta. */
export function cartaEnCache<Carta>({ memoria, metricas, log }: Pick<Deps, 'memoria' | 'metricas' | 'log'>, consultar: (id: string) => Promise<Carta | null>) {
  void [memoria, log];
  return {
    async leer(id: string): Promise<Carta | null> {
      // Falta: buscarla en `memoria` y contar el acierto. Si no está, que la calcule una sola petición (`memoria.tomar`) y las demás esperen
      // un poco. Guardarla por unos cinco minutos, con algo de azar; y si no existe, por unos segundos. Si `memoria` falla, a la base.
      metricas.menu.inc({ resultado: 'fallo' });
      return consultar(id);
    },
    async olvidar(_id: string): Promise<void> {
      // Falta: borrar la copia. Que no se pueda no debe impedir guardar el cambio.
    },
  };
}
