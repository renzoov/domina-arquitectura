import type { EstadoDelPedido } from '../dominio/modelo/estado';

// Las peticiones y las respuestas del núcleo: datos simples, sin entidades.
// #region tipos
export interface PeticionRealizar {
  clienteId: string;
  restauranteId: string;
  platos: { platoId: string; cantidad: number }[];
  destino: { latitud: number; longitud: number };
  cupon?: string;
}
export interface RespuestaRealizar { pedidoId: string; totalCentavos: number }

export interface Cotizacion { subtotalCentavos: number; envioCentavos: number; descuentoCentavos: number; totalCentavos: number }
// #endregion tipos

export interface DetalleDePedido extends Cotizacion {
  id: string;
  estado: EstadoDelPedido;
  restaurante: string;
  lineas: { plato: string; cantidad: number; subtotalCentavos: number }[];
  sePuedeCancelar: boolean;
  /** Minutos hasta que llega, contando la preparación. null si ya no va a llegar nada, o si no se sabe. */
  llegada: { minimo: number; maximo: number } | null;
}

export interface DetalleDeRestaurante {
  id: string;
  nombre: string;
  abre: number;
  cierra: number;
  minimoCentavos: number;
  tarifaPorKmCentavos: number;
  ubicacion: { latitud: number; longitud: number };
  menu: { id: string; nombre: string; precioCentavos: number }[];
}
