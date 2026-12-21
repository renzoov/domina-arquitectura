import { migraciones as deNotificaciones } from '@pedidos/notificaciones';
import { migraciones as dePagos } from '@pedidos/pagos';
import { conectar } from '@pedidos/plataforma/db';
import { crearSiFalta, migrar, urlDe } from '@pedidos/plataforma/migrar';
import { migraciones as deReparto } from '@pedidos/reparto';
import { migraciones as delMonolito } from '../../monolito/src/migraciones';

/** Una base por servicio, también cuando todo corre junto: así, si alguien lee lo que no es suyo, falla aquí y no en producción. */
export const urls = () => ({ monolito: urlDe(), pagos: urlDe('pagos'), reparto: urlDe('reparto'), notificaciones: urlDe('notificaciones') });
export const abrir = (u: ReturnType<typeof urls>) => ({ monolito: conectar(u.monolito, 5), pagos: conectar(u.pagos, 5), reparto: conectar(u.reparto, 5), notificaciones: conectar(u.notificaciones, 5) });
export type Bases = ReturnType<typeof abrir>;
export const cerrar = (b: Bases) => Promise.all(Object.values(b).map((db) => db.$client.end()));

/** Crea las que falten y pone sus tablas al día. */
export async function preparar(): Promise<void> {
  for (const url of Object.values(urls())) await crearSiFalta(url);
  const b = abrir(urls());
  await Promise.all([migrar(b.monolito, ...delMonolito), migrar(b.pagos, dePagos), migrar(b.reparto, deReparto), migrar(b.notificaciones, deNotificaciones)]);
  await cerrar(b);
}
