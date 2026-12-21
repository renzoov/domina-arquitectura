import type { Dinero } from './dinero';
import { PlatoNoDisponible } from '../errores';
import type { Ubicacion } from './ubicacion';

export interface Plato { id: string; nombre: string; precio: Dinero }

// #region restaurante
export class Restaurante {
  constructor(
    readonly id: string,
    readonly nombre: string,
    /** Horario en minutos desde medianoche: 720 = 12:00. Si cierra es menor que abre, cierra al día siguiente. */
    readonly abre: number,
    readonly cierra: number,
    readonly minimo: Dinero,
    readonly menu: readonly Plato[],
    readonly ubicacion: Ubicacion,
    readonly minutosDePreparacion: number,
    readonly tarifaPorKm: Dinero,
  ) {}

  estaAbierto(minutosDelDia: number): boolean {
    return this.abre < this.cierra
      ? minutosDelDia >= this.abre && minutosDelDia < this.cierra
      : minutosDelDia >= this.abre || minutosDelDia < this.cierra;
  }

  plato(platoId: string): Plato {
    const plato = this.menu.find((p) => p.id === platoId);
    if (!plato) throw new PlatoNoDisponible(platoId);
    return plato;
  }

  aceptaSubtotal(subtotal: Dinero): boolean { return !subtotal.esMenorQue(this.minimo); }
}
// #endregion restaurante
