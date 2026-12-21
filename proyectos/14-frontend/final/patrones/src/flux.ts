import { agregarLinea, totalDe, type Linea, type Plato } from './carrito';

// #region flux
export type Accion = { tipo: 'carrito/agregar'; plato: Plato } | { tipo: 'carrito/vaciar' };

/** El despachador reparte cada acción a todos los stores, de a una. */
export function crearDespachador() {
  const stores: ((a: Accion) => void)[] = [];
  let ocupado = false;
  return {
    registrar(s: (a: Accion) => void) { stores.push(s); },
    despachar(a: Accion) {
      if (ocupado) throw new Error('Una acción no puede despachar otra: así empiezan las cascadas');
      ocupado = true;
      try { for (const s of stores) s(a); } finally { ocupado = false; }
    },
  };
}

export function crearStoreDelCarrito(d: ReturnType<typeof crearDespachador>) {
  let lineas: Linea[] = [];
  const vistas: (() => void)[] = [];
  d.registrar((a) => {
    if (a.tipo === 'carrito/agregar' && a.plato.disponible) lineas = agregarLinea(lineas, a.plato);
    if (a.tipo === 'carrito/vaciar') lineas = [];
    for (const f of vistas) f();                                  // las vistas vuelven a leer
  });
  return { total: () => totalDe(lineas), alCambiar: (f: () => void) => { vistas.push(f); } };      // se lee, y no se puede escribir desde afuera
}
// #endregion flux
