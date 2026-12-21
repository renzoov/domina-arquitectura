import { EventEmitter } from 'node:events';
import type { EventoDeIntegracion } from '@pedidos/contratos';
import { eq } from 'drizzle-orm';
import type { Tx } from '../../../../compartido/infraestructura/db';
import { registroComun, type Proyeccion } from '../../../../compartido/infraestructura/proyecciones';
import { filasDeCocina, type FilaDeCocina } from './esquema';

// #region proyeccion-pantalla
/** De eventos a filas. Copia y da forma: aquí no se decide nada. */
export async function aplicarPantalla(tx: Tx, e: EventoDeIntegracion): Promise<FilaDeCocina | undefined> {
  const cambiar = async (cambio: Partial<FilaDeCocina>) =>
    (await tx.update(filasDeCocina).set(cambio).where(eq(filasDeCocina.pedidoId, e.pedidoId)).returning())[0];
  switch (e.tipo) {
    case 'ComandaCreada': {
      const { comandaId, pedidoId, restauranteId, codigo, notas } = e;
      const platos = e.lineas.map((l) => `${l.cantidad}× ${l.nombre}`);
      return (await tx.insert(filasDeCocina).values({ comandaId, pedidoId, restauranteId, codigo, notas, platos, estado: 'pendiente', recibidaEn: new Date(e.ocurrioEn) })
        .onConflictDoNothing().returning())[0];
    }
    case 'ComandaAceptada': return cambiar({ estado: 'aceptada' });
    case 'PreparacionIniciada': return cambiar({ estado: 'en_preparacion' });
    case 'ComandaLista': return cambiar({ estado: 'lista' });
    case 'RepartidorAsignado': return cambiar({ repartidor: e.repartidor });
    case 'ComandaDescartada':
    case 'EntregaCompletada': return cambiar({ estado: 'retirada' });
    default: return undefined;                           // los demás eventos no cambian esta pantalla
  }
}
// #endregion proyeccion-pantalla

// #region avisar
/** Quien mira la pantalla de un restaurante escucha en `cambios`. Con varias instancias del servidor haría falta un canal compartido. */
export const crearProyeccionDePantalla = () => {
  const cambios = new EventEmitter().setMaxListeners(0);
  const proyeccion: Proyeccion<EventoDeIntegracion, FilaDeCocina> = {
    nombre: 'pantalla-de-cocina',
    fuente: registroComun,
    aplicar: aplicarPantalla,
    vaciar: (tx) => tx.delete(filasDeCocina),
    avisar(fila) { cambios.emit(fila.restauranteId, fila); },
  };
  return { cambios, proyeccion };
};
// #endregion avisar
