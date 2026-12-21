// pnpm dev:sin-broker · todos los servicios en un proceso y cada uno en su puerto, con los mensajes en memoria. Solo hace falta PostgreSQL.
import { serve } from '@hono/node-server';
import { distanciasEnLineaRecta } from '@pedidos/monolito';
import { correoPorConsola } from '@pedidos/notificaciones';
import { PasarelaSimulada } from '@pedidos/pagos';
import { BusEnMemoria } from '@pedidos/plataforma/bus-en-memoria';
import { crearLog } from '@pedidos/plataforma/log';
import { relojDelSistema } from '@pedidos/plataforma/reloj';
import { repetir } from '@pedidos/plataforma/servicio';
import { sembrar as sembrarMonolito } from '../../monolito/scripts/semilla';
import { sembrar as sembrarPagos } from '../../servicios/pagos/src/semilla';
import { sembrar as sembrarReparto } from '../../servicios/reparto/src/semilla';
import { armar } from './armar';
import { abrir, preparar, urls } from './bases';

await preparar();
const bases = abrir(urls()), log = crearLog('todo-en-uno'), bus = new BusEnMemoria(log);
await Promise.all([sembrarMonolito(bases.monolito, 'America/Lima'), sembrarPagos(bases.pagos), sembrarReparto(bases.reparto)]);
const s = armar({
  bases, busDe: () => bus, reloj: relojDelSistema, log, correo: correoPorConsola, monolito: { distancias: distanciasEnLineaRecta },
  pasarela: new PasarelaSimulada('http://localhost:3001/api/pagos/webhook', 'solo-para-desarrollo'),
});
const puertos = [[3000, 'monolito', s.monolito.app], [3001, 'pagos', s.pagos.app], [3002, 'reparto', s.reparto.app], [3004, 'soporte', s.soporte]] as const;
for (const [port, nombre, app] of puertos) serve({ fetch: app.fetch, port }, () => console.log(`${nombre}: http://localhost:${port}`));
repetir(s.monolito.vueltas, bases.monolito, log);
repetir(s.pagos.vueltas, bases.pagos, log);
repetir(s.reparto.vueltas, bases.reparto, log);
