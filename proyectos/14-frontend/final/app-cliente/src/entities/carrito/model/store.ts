import type { Cupon } from '@pedidos/contratos-app';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { agregarLinea, quitarLinea, type Linea } from './reglas';

// #region store
interface Carrito {
  restauranteId: string | null; lineas: Linea[]; cupon: Cupon | null;
  agregar(restauranteId: string, platoId: string): void;
  quitar(platoId: string): void;
  usarCupon(cupon: Cupon | null): void;
  vaciar(): void;
}
const VACIO = { restauranteId: null, lineas: [], cupon: null };

/** Es global porque lo usan partes lejanas, es del cliente y sobrevive al cambiar de pantalla. Guarda qué y cuánto, nunca precios. */
export const useCarrito = create<Carrito>()(persist((set) => ({
  ...VACIO,
  agregar: (restauranteId, platoId) => set((s) => (s.restauranteId === restauranteId
    ? { lineas: agregarLinea(s.lineas, platoId) }
    : { ...VACIO, restauranteId, lineas: agregarLinea([], platoId) })),        // de otro restaurante: empieza uno nuevo
  quitar: (platoId) => set((s) => ({ lineas: quitarLinea(s.lineas, platoId) })),
  usarCupon: (cupon) => set({ cupon }),
  vaciar: () => set(VACIO),
}), { name: 'carrito' }));

export const useUnidades = () => useCarrito((s) => s.lineas.reduce((n, l) => n + l.cantidad, 0));
// #endregion store
