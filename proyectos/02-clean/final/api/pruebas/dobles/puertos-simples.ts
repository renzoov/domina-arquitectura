// Dobles de los puertos más simples: un catálogo con los restaurantes que le des, un reloj quieto
// y un generador de ids que entrega siempre los mismos.
import type { CatalogoDeRestaurantes, GeneradorDeIds, Reloj } from '../../src/aplicacion/puertos';
import type { Restaurante } from '../../src/dominio/restaurante';

export const catalogoEnMemoria = (restaurantes: Restaurante[]): CatalogoDeRestaurantes => ({
  buscarPorId: async (id) => restaurantes.find((r) => r.id === id) ?? null,
  todos: async () => restaurantes,
});

/** relojFijo('23:30') → un reloj que siempre dice que son las 23:30. */
export const relojFijo = (hora: string): Reloj => {
  const [h = 0, m = 0] = hora.split(':').map(Number);
  return { minutosDelDia: () => h * 60 + m };
};

export const idsFijos = (...ids: string[]): GeneradorDeIds => {
  let i = 0;
  return { nuevo: () => ids[i++] ?? `id-${i}` };
};
