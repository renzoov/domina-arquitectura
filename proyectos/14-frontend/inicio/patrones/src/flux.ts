import { agregarLinea, totalDe, type Linea, type Plato } from './carrito';
export type Accion = { tipo: 'carrito/agregar'; plato: Plato } | { tipo: 'carrito/vaciar' };

/** El despachador reparte cada acción a todos los stores, de a una. */
export function crearDespachador() {
  return {
    // Falta: guardar los stores y pasarles cada acción. Y si uno de ellos despacha otra mientras tanto, un error: así empiezan las cascadas.
    registrar(_s: (a: Accion) => void) {},
    despachar(_a: Accion) {},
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
