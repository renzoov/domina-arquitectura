import { createContext, useContext, type ReactNode } from 'react';
import type { ResumenDePedidoDto, RestauranteDto } from '@pedidos/compartido';
import type { AplicarCupon } from '../../../nucleo/casos-de-uso/aplicar-cupon';
import type { HacerPedido } from '../../../nucleo/casos-de-uso/hacer-pedido';
import type { CancelarPedido, SeguirPedido } from '../../../nucleo/casos-de-uso/seguir-y-cancelar';
import type { AlmacenDelCarrito } from '../../../nucleo/interfaces';
import type { Ubicacion } from '../../../nucleo/modelo/ubicacion';

// Los casos de uso y los adaptadores llegan a los componentes por contexto: los crea main.tsx,
// y los componentes solo los usan. Así una prueba puede darles otros.
export interface Casos { hacerPedido: HacerPedido; aplicarCupon: AplicarCupon; seguirPedido: SeguirPedido; cancelarPedido: CancelarPedido }
/** Lecturas sin reglas: las pantallas las piden directamente, sin caso de uso. */
export interface Lecturas {
  restaurantes(): Promise<RestauranteDto[]>;
  restaurante(id: string): Promise<RestauranteDto>;
  misPedidos(): Promise<ResumenDePedidoDto[]>;
}
export interface Adaptadores { api: Lecturas; almacen: AlmacenDelCarrito; destino: Ubicacion }

const ContextoCasos = createContext<Casos | null>(null);
const ContextoAdaptadores = createContext<Adaptadores | null>(null);

export function CasosProvider({ casos, adaptadores, children }: { casos: Casos; adaptadores: Adaptadores; children: ReactNode }) {
  return (
    <ContextoAdaptadores.Provider value={adaptadores}>
      <ContextoCasos.Provider value={casos}>{children}</ContextoCasos.Provider>
    </ContextoAdaptadores.Provider>
  );
}

export function useCasos(): Casos {
  const c = useContext(ContextoCasos);
  if (!c) throw new Error('useCasos necesita un CasosProvider más arriba');
  return c;
}

export function useAdaptadores(): Adaptadores {
  const a = useContext(ContextoAdaptadores);
  if (!a) throw new Error('useAdaptadores necesita un CasosProvider más arriba');
  return a;
}
