// pnpm --filter @pedidos/plataforma muertos            → los muestra, y los deja donde están
// pnpm --filter @pedidos/plataforma muertos reenviar   → los devuelve a la cola de la que salieron
import amqp from 'amqplib';
import { comunes, leerConfig } from '../src/configuracion';

const conexion = await amqp.connect(leerConfig(comunes(0, 'pedidos')).RABBIT_URL), canal = await conexion.createConfirmChannel();
// #region muertos
const { messageCount } = await canal.assertQueue('pedidos.muertos', { durable: true });
const vistos = [];
for (let i = 0; i < messageCount; i++) {
  const m = await canal.get('pedidos.muertos');
  if (m) vistos.push(m);
}
console.table(vistos.map((m) => ({ id: m.properties.messageId, pedido: m.properties.correlationId, cola: m.properties.headers?.['x-cola'], error: m.properties.headers?.['x-error'] })));
for (const m of vistos) {
  if (process.argv[2] !== 'reenviar') { canal.nack(m); continue; }
  canal.sendToQueue(String(m.properties.headers?.['x-cola']), m.content, { persistent: true, messageId: m.properties.messageId, correlationId: m.properties.correlationId });
  await canal.waitForConfirms();                             // primero que llegue, después se quita de aquí
  canal.ack(m);
}
// #endregion muertos
await conexion.close();
