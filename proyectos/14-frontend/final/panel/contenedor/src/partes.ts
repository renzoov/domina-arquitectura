import type { Montar } from '@pedidos/contrato-panel';

// #region partes
/** Dónde vive cada parte. El contenedor no las tiene como dependencia: las encuentra al abrir la página. */
const archivo = import.meta.env.DEV ? 'src/entrada.tsx' : 'entrada.js';
export const PARTES = {
  pedidos: `http://localhost:5181/${archivo}`,
  menu: `http://localhost:5182/${archivo}`,
  repartidores: `http://localhost:5183/${archivo}`,
} as const;
export type NombreDeParte = keyof typeof PARTES;

/** Su código corre con los mismos permisos que esta página: las direcciones están escritas aquí, y son nuestras. */
export async function cargar(nombre: NombreDeParte, intento: number): Promise<Montar> {
  const url = PARTES[nombre] + (intento ? `?intento=${intento}` : '');        // el navegador recuerda un import que falló: hay que pedir otro
  const { montar } = await import(/* @vite-ignore */ url) as { montar?: Montar };
  if (typeof montar !== 'function') throw new Error(`La parte «${nombre}» no cumple el contrato`);
  return montar;
}
// #endregion partes
