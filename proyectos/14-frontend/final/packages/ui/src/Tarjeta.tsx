import type { ReactNode } from 'react';

// #region tarjeta
/** Dos huecos. Qué va en cada uno lo decide quien la usa. */
export function Tarjeta({ children, pie }: { children: ReactNode; pie?: ReactNode }) {
  return <article className="tarjeta"><div>{children}</div>{pie && <footer>{pie}</footer>}</article>;
}
// #endregion tarjeta
