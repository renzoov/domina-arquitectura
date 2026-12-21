import type { EstadoDelPedido } from '../dominio/pedido';
import { porEscribir } from '../dominio/por-escribir';
import type { CatalogoDeRestaurantes, RepositorioDePedidos } from './puertos';

export interface PeticionVerPedido { pedidoId: string; clienteId: string; }

/** Datos planos: nada de entidades hacia afuera. */
export interface RespuestaVerPedido {
  id: string;
  estado: EstadoDelPedido;
  restaurante: string;
  lineas: { plato: string; cantidad: number; subtotalCentavos: number }[];
  totalCentavos: number;
  sePuedeCancelar: boolean;
}

// Lección «Casos de uso de lectura».
export class VerPedido {
  constructor(private readonly pedidos: RepositorioDePedidos, private readonly restaurantes: CatalogoDeRestaurantes) {}

  async ejecutar({ pedidoId, clienteId }: PeticionVerPedido): Promise<RespuestaVerPedido> {
    return porEscribir('VerPedido');
  }
}
