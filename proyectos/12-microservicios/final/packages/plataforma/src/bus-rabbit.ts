import { setTimeout as esperar } from 'node:timers/promises';
import { Mensaje, type EventoDeIntegracion } from '@pedidos/contratos';
import amqp, { type ChannelModel, type ConfirmChannel, type Message } from 'amqplib';
import { z } from 'zod';
import { ConSuscripciones, esComando, type Bus, type Sobre } from './bus';
import type { Log } from '@pedidos/plataforma/deps';

const SobreRecibido = z.object({ id: z.string(), correlacion: z.string(), causa: z.string().nullable(), profundidad: z.number(), mensaje: Mensaje });
const ESPERAS = [1_000, 5_000, 30_000];

/** No es culpa del mensaje: hay que intentarlo otra vez, sin límite. */
export class BrokerNoDisponible extends Error {
  constructor() { super('RabbitMQ no está disponible'); }
}

export class BusRabbit extends ConSuscripciones implements Bus {
  private conexion?: ChannelModel;
  private canal?: ConfirmChannel;
  private cerrado = false;
  private readonly oyentes = new Set<(e: EventoDeIntegracion) => void>();

  /** El prefijo separa las colas de un sistema de las de otro que use el mismo broker. */
  constructor(private readonly url: string, log: Log, private readonly prefijo = 'pedidos', private readonly esperas = ESPERAS) { super(log); }

  // #region publicar
  /** Vuelve cuando el broker lo tiene guardado. Que alguien lo haya procesado es otra cosa, y aquí no se sabe. */
  async publicar(sobre: Sobre): Promise<void> {
    await this.enviar((canal, listo) => canal.publish(`${this.prefijo}.mensajes`, sobre.mensaje.tipo, Buffer.from(JSON.stringify(sobre)),
      { persistent: true, contentType: 'application/json', messageId: sobre.id, correlationId: sobre.correlacion }, listo));
  }

  private enviar(hacer: (canal: ConfirmChannel, listo: (error: unknown) => void) => void): Promise<void> {
    const { canal } = this;
    if (!canal) return Promise.reject(new BrokerNoDisponible());
    return new Promise((bien, mal) => {
      const limite = setTimeout(() => mal(new BrokerNoDisponible()), 5_000);
      const listo = (error: unknown) => { clearTimeout(limite); if (error) mal(new BrokerNoDisponible()); else bien(); };
      try { hacer(canal, listo); } catch { listo(true); }             // el canal se acaba de cerrar
    });
  }
  // #endregion publicar

  // #region topologia
  /** Se llama cuando todos se suscribieron. Declarar algo que ya existe no hace nada, así que se repite en cada conexión. */
  private async declarar(canal: ConfirmChannel): Promise<void> {
    const mensajes = `${this.prefijo}.mensajes`;
    await canal.assertExchange(mensajes, 'topic', { durable: true });
    await canal.assertQueue(`${this.prefijo}.muertos`, { durable: true });
    await canal.prefetch(1);                                           // de uno en uno: así cada módulo los atiende en orden
    for (const [modulo, tipos] of this.modulos) {
      const cola = this.cola(modulo);                                  // una por módulo, no por instancia
      // Con varias copias, atiende una, y si se cae sigue otra. Se conserva el orden; a cambio, más copias no procesan más mensajes.
      await canal.assertQueue(cola, { durable: true, arguments: { 'x-single-active-consumer': true } });
      for (const tipo of tipos.keys()) await canal.bindQueue(cola, mensajes, tipo);
      for (const ms of this.esperas) {
        // Una sala de espera: nadie la atiende. Al cumplirse el tiempo, el broker devuelve el mensaje a la cola del módulo.
        await canal.assertQueue(`${cola}.espera.${ms}`, { durable: true, messageTtl: ms, deadLetterExchange: '', deadLetterRoutingKey: cola });
      }
      await canal.consume(cola, (m) => { if (m) void this.recibir(canal, modulo, m); });
    }
    // Lo que mira esta instancia: una cola propia, que desaparece cuando se va.
    const { queue } = await canal.assertQueue('', { exclusive: true, autoDelete: true });
    await canal.bindQueue(queue, mensajes, '#');
    await canal.consume(queue, (m) => { if (m) this.mostrar(m); }, { noAck: true });
  }
  // #endregion topologia

  // #region recibir
  private async recibir(canal: ConfirmChannel, modulo: string, m: Message): Promise<void> {
    try {
      await this.entregar(modulo, SobreRecibido.parse(JSON.parse(m.content.toString())))
        .catch((e) => this.apartar(modulo, m, e, this.esperas[Number(m.properties.headers?.['x-intento'] ?? 0)]));
    } catch (e) {
      if (e instanceof BrokerNoDisponible) return;                     // sin ack: el broker lo entregará otra vez
      await this.apartar(modulo, m, e).catch(() => {});                // no se entiende: reintentar no lo va a arreglar
    }
    try { canal.ack(m); } catch { /* el canal se cerró: llegará repetido, y el inbox lo descarta */ }
  }

  /** Con espera, vuelve después. Sin espera, ya se intentó todo: queda en la cola de muertos hasta que lo mire una persona. */
  private apartar(modulo: string, m: Message, error: unknown, espera?: number): Promise<void> {
    const cola = this.cola(modulo), intento = Number(m.properties.headers?.['x-intento'] ?? 0);
    const headers = espera ? { 'x-intento': intento + 1 } : { 'x-cola': cola, 'x-error': String(error).slice(0, 500) };
    return this.enviar((canal, listo) => canal.sendToQueue(espera ? `${cola}.espera.${espera}` : `${this.prefijo}.muertos`, m.content,
      { persistent: true, contentType: 'application/json', messageId: m.properties.messageId, correlationId: m.properties.correlationId, headers }, listo));
  }
  // #endregion recibir

  alTodos(oyente: (e: EventoDeIntegracion) => void) {
    this.oyentes.add(oyente);
    return () => { this.oyentes.delete(oyente); };
  }
  private mostrar(m: Message) {
    const { mensaje } = JSON.parse(m.content.toString()) as Sobre;
    if (!esComando(mensaje.tipo)) for (const oyente of this.oyentes) oyente(mensaje as EventoDeIntegracion);
  }
  private cola(modulo: string) { return `${this.prefijo}.${modulo}`; }

  // #region conectar
  /** Vuelve cuando está conectado. Si la conexión se corta, se conecta otra vez y declara todo de nuevo. */
  async arrancar(): Promise<void> {
    for (let espera = 500; !this.cerrado; espera = Math.min(espera * 2, 10_000)) {
      try {
        const conexion = await amqp.connect(this.url);
        conexion.on('error', () => {});                               // después de un error siempre llega «close»
        conexion.on('close', () => { this.canal = undefined; if (!this.cerrado) void this.arrancar(); });
        this.conexion = conexion;
        const canal = await conexion.createConfirmChannel();
        canal.on('error', (e: unknown) => this.log.error({ error: String(e) }, 'RabbitMQ cerró el canal'));
        await this.declarar(canal);
        this.canal = canal;
        return;
      } catch (e) {
        this.log.error({ error: String(e), espera }, 'no se pudo conectar con RabbitMQ');
        await esperar(espera);
      }
    }
  }

  async cerrar(): Promise<void> {
    this.cerrado = true;
    await this.conexion?.close().catch(() => {});
  }
  // #endregion conectar
}
