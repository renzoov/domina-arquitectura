import type { Dinero } from './dinero';
import { PlatoNoDisponible } from './errores';
import { porEscribir } from './por-escribir';

export interface Plato { id: string; nombre: string; precio: Dinero }

// Lección «La entidad Pedido y sus invariantes»: las dos reglas del restaurante.
export class Restaurante {
  constructor(
    readonly id: string,
    readonly nombre: string,
    /** Horario en minutos desde medianoche: 720 = 12:00. Si cierra es menor que abre, cierra al día siguiente. */
    readonly abre: number,
    readonly cierra: number,
    readonly minimo: Dinero,
    readonly menu: readonly Plato[],
  ) {}

  /** Abierto desde `abre` (incluido) hasta `cierra` (excluido). Ojo con los que cierran después de medianoche. */
  estaAbierto(minutosDelDia: number): boolean {
    return porEscribir('Restaurante.estaAbierto');
  }

  plato(platoId: string): Plato {
    const plato = this.menu.find((p) => p.id === platoId);
    if (!plato) throw new PlatoNoDisponible(platoId);
    return plato;
  }

  /** Llegar justo al mínimo basta. */
  aceptaTotal(total: Dinero): boolean {
    return porEscribir('Restaurante.aceptaTotal');
  }
}
