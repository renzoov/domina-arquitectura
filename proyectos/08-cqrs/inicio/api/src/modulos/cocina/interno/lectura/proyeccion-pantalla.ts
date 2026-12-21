import { EventEmitter } from 'node:events';
import type { EventoDeIntegracion } from '@pedidos/contratos';
import { eq } from 'drizzle-orm';
import type { Tx } from '../../../../compartido/infraestructura/db';
import type { Proyeccion } from '../../../../compartido/infraestructura/proyecciones';
import { filasDeCocina, type FilaDeCocina } from './esquema';
/** De eventos a filas. Copia y da forma: aquí no se decide nada. */
export async function aplicarPantalla(_tx: Tx, _e: EventoDeIntegracion): Promise<FilaDeCocina | undefined> {
  // Falta: ComandaCreada inserta la fila, con los platos ya escritos («2× Pizza»). ComandaAceptada, PreparacionIniciada y ComandaLista
  // cambian el estado. RepartidorAsignado, el repartidor. ComandaDescartada y EntregaCompletada la retiran. Repetir un evento no cambia nada.
  return undefined;
}
/** Quien mira la pantalla de un restaurante escucha en `cambios`. Con varias instancias del servidor haría falta un canal compartido. */
export const crearProyeccionDePantalla = () => {
  const cambios = new EventEmitter().setMaxListeners(0);
  const proyeccion: Proyeccion<FilaDeCocina> = {
    nombre: 'pantalla-de-cocina',
    aplicar: aplicarPantalla,
    vaciar: (tx) => tx.delete(filasDeCocina),
    avisar(fila) { cambios.emit(fila.restauranteId, fila); },
  };
  return { cambios, proyeccion };
};
