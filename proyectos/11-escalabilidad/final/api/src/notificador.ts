import { BusRabbit } from './compartido/infraestructura/bus-rabbit';
import { leerConfig } from './configuracion';
import { externosDe } from './externos';
import { crearNotificaciones } from './modulos/notificaciones';

// #region notificador
/** Otro proceso, con un solo módulo. Se puede detener, y los pedidos siguen: sus mensajes esperan en la cola. */
const config = leerConfig();
if (config.BUS === 'memoria') console.log('BUS=memoria: las notificaciones van dentro del servidor');
else {
  const externos = externosDe(config), bus = new BusRabbit(config.RABBIT_URL, externos.log);
  crearNotificaciones({ ...externos, bus }).suscribir();
  process.on('SIGTERM', async () => { await bus.cerrar(); process.exit(0); });
  await bus.arrancar();
  console.log('Notificaciones: escuchando');
}
// #endregion notificador
