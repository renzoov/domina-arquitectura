import type { Dinero } from './dinero';
import { PlatoNoDisponible } from './errores';
import type { Ubicacion } from './ubicacion';

export interface Plato { id: string; nombre: string; precio: Dinero }
/** Un plato del pedido. El nombre y el precio se copian del menú: si mañana cambian, el pedido no. */
export interface Linea { platoId: string; nombre: string; precio: Dinero; cantidad: number }

export interface DatosDelRestaurante {
  id: string;
  nombre: string;
  /** Minutos desde medianoche: 720 = 12:00. Si cierra es menor que abre, cierra al día siguiente. */
  abre: number;
  cierra: number;
  minimo: Dinero;
  tarifaPorKm: Dinero;
  ubicacion: Ubicacion;
  menu: readonly Plato[];
}

export class Restaurante {
  constructor(private readonly d: DatosDelRestaurante) {}
  get id() { return this.d.id; }
  get nombre() { return this.d.nombre; }
  get ubicacion() { return this.d.ubicacion; }
  get tarifaPorKm() { return this.d.tarifaPorKm; }
  get minimo() { return this.d.minimo; }

  estaAbierto(minutosDelDia: number): boolean {
    const { abre, cierra } = this.d;
    return abre < cierra ? minutosDelDia >= abre && minutosDelDia < cierra : minutosDelDia >= abre || minutosDelDia < cierra;
  }

  /** Los precios salen del menú, nunca de lo que mande el cliente. */
  lineas(pedidos: { platoId: string; cantidad: number }[]): Linea[] {
    return pedidos.map(({ platoId, cantidad }) => {
      const plato = this.d.menu.find((p) => p.id === platoId);
      if (!plato) throw new PlatoNoDisponible(platoId);
      return { platoId, nombre: plato.nombre, precio: plato.precio, cantidad };
    });
  }
}
