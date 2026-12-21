import type { PedidoPorCalcular, Promocion } from './tipos';

/** Siempre los mismos para la misma semilla: si una prueba falla, vuelve a fallar igual. */
export function pedidosAlAzar(cuantos: number, tipos: Promocion['tipo'][], semilla = 7): PedidoPorCalcular[] {
  let s = semilla;
  const hasta = (n: number) => { s = (s * 48_271) % 2_147_483_647; return s % n; };
  const plato = () => `plato-${hasta(4)}`;
  const promocion = (): Promocion => {
    switch (tipos[hasta(tipos.length)]!) {
      case 'porcentaje': return { tipo: 'porcentaje', porcentaje: 1 + hasta(70), ...(hasta(2) ? { platoId: plato() } : {}) };
      case 'monto-fijo': return { tipo: 'monto-fijo', centavos: 1 + hasta(1_500), minimoCentavos: hasta(6_000) };
      case 'combo': return { tipo: 'combo', platos: Array.from({ length: 1 + hasta(3) }, plato), precioCentavos: 500 + hasta(3_000) };
    }
  };
  return Array.from({ length: cuantos }, () => ({
    lineas: [0, 1, 2, 3].filter(() => hasta(3)).map((n) => ({ platoId: `plato-${n}`, precioCentavos: 1 + hasta(3_000), cantidad: 1 + hasta(4) })),
    promociones: Array.from({ length: hasta(4) }, promocion),
  }));
}
