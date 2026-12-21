import { agregarLinea, enDolares, totalDe, type Linea, type Plato } from './carrito';

// #region mvvm
/** Lo que un framework hace por ti, en pequeño: recuerda quién leyó cada valor, y le avisa. */
let leyendo: (() => void) | null = null;
export function reactivo<T>(valor: T) {
  const lectores = new Set<() => void>();
  return {
    get valor() { if (leyendo) lectores.add(leyendo); return valor; },
    set valor(nuevo: T) { valor = nuevo; for (const f of [...lectores]) f(); },
  };
}
/** Ejecuta algo, y lo repite cuando cambia un valor que leyó. */
export function enlazar(f: () => void) { const antes = leyendo; leyendo = f; f(); leyendo = antes; }

/** El VistaModelo: lo que la pantalla quiere ver, y lo que se puede hacer. No tiene ningún método «mostrar». */
export function crearVistaModelo() {
  const lineas = reactivo<Linea[]>([]), error = reactivo('');
  return {
    get total() { return enDolares(totalDe(lineas.valor)); },
    get error() { return error.valor; },
    agregar(p: Plato) {
      error.valor = p.disponible ? '' : 'Ese plato se agotó';
      if (p.disponible) lineas.valor = agregarLinea(lineas.valor, p);
    },
  };
}
// #endregion mvvm
