import type { EventoDeIntegracion } from '@pedidos/contratos';
import { eq, sql } from 'drizzle-orm';
import type { Tx } from '../../../../compartido/infraestructura/db';
import type { Proyeccion } from '../../../../compartido/infraestructura/proyecciones';
import { seguimiento, type FilaDeSeguimiento, type NombreDePaso } from './esquema';
/** Los mismos eventos que la cocina, otra forma: aquí cada hecho agrega un paso, con la hora en que ocurrió. */
export async function aplicarSeguimiento(_tx: Tx, _e: EventoDeIntegracion): Promise<FilaDeSeguimiento | undefined> {
  // Falta: PedidoRealizado crea la fila con el paso «recibido». Aceptado, en_cocina, listo, en_camino y entregado agregan un paso
  // con `e.ocurrioEn`, si no estaba ya. Los eventos de Pagos cambian `pago`, y cancelar o rechazar, `cierre`.
  return undefined;
}

export const proyeccionDeSeguimiento: Proyeccion = { nombre: 'seguimiento', aplicar: aplicarSeguimiento, vaciar: (tx) => tx.delete(seguimiento) };
