import { createContext, useContext, type ReactNode } from 'react';
import type { ResumenDePedidoDto, RestauranteDto } from '@pedidos/compartido';
import type { CancelarPedido, HacerPedido, SeguirPedido } from '../aplicacion/casos';
import type { AlmacenDelCarrito } from '../aplicacion/puertos';

// Los casos de uso y los adaptadores llegan a los componentes por contexto: los crea main.tsx,
// y los componentes solo los usan. Así una prueba puede darles otros.
export interface Casos { hacerPedido: HacerPedido; seguirPedido: SeguirPedido; cancelarPedido: CancelarPedido }
/** Lecturas sin reglas: las pantallas las piden directamente, sin caso de uso. */
export interface Lecturas {
  restaurantes(): Promise<RestauranteDto[]>;
  restaurante(id: string): Promise<RestauranteDto>;
  misPedidos(): Promise<ResumenDePedidoDto[]>;
}
export interface Adaptadores { api: Lecturas; almacen: AlmacenDelCarrito }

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
