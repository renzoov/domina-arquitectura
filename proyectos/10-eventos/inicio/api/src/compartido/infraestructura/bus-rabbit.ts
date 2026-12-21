import { setTimeout as esperar } from 'node:timers/promises';
import { Mensaje, type EventoDeIntegracion } from '@pedidos/contratos';
import amqp, { type ChannelModel, type ConfirmChannel, type Message } from 'amqplib';
import { z } from 'zod';
import { ConSuscripciones, esComando, type Bus, type Sobre } from './bus';
import type { Log } from './deps';
import { porEscribir } from '../dominio/por-escribir';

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
  /** Vuelve cuando el broker lo tiene guardado. Que alguien lo haya procesado es otra cosa, y aquí no se sabe. */
  async publicar(_sobre: Sobre): Promise<void> {
    // Con `enviar`: al exchange `${prefijo}.mensajes`, con el tipo como clave de enrutamiento. Persistente, y con su id y su correlación.
    void this.enviar;
    porEscribir('BusRabbit.publicar');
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
  /** Se llama cuando todos se suscribieron. Declarar algo que ya existe no hace nada, así que se repite en cada conexión. */
  private async declarar(_canal: ConfirmChannel): Promise<void> {
    // 1. El exchange de tipo «topic» y la cola `${prefijo}.muertos`, los dos durables.
    // 2. Una cola por módulo, unida a los tipos que escucha. Sus salas de espera: una cola con `messageTtl` por cada valor de `esperas`.
    // 3. Una cola temporal y exclusiva para `alTodos`.
    void [this.recibir, this.mostrar, this.esperas];
    porEscribir('BusRabbit.declarar');
  }
  private async recibir(_canal: ConfirmChannel, _modulo: string, _m: Message): Promise<void> {
    // Revisa el sobre con `SobreRecibido` y llama a `entregar`. Si el manejador falla, a la sala de espera que toque según `x-intento`;
    // agotadas todas, o si el mensaje no se entiende, a la cola de muertos con `x-cola` y `x-error`. El ack, siempre al final.
    void [SobreRecibido, this.cola];
    porEscribir('BusRabbit.recibir');
  }

  alTodos(oyente: (e: EventoDeIntegracion) => void) {
    this.oyentes.add(oyente);
    return () => { this.oyentes.delete(oyente); };
  }
  private mostrar(m: Message) {
    const { mensaje } = JSON.parse(m.content.toString()) as Sobre;
    if (!esComando(mensaje.tipo)) for (const oyente of this.oyentes) oyente(mensaje as EventoDeIntegracion);
  }
  private cola(modulo: string) { return `${this.prefijo}.${modulo}`; }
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
}
