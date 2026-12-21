import type { ButtonHTMLAttributes } from 'react';

// #region boton
const estilos = { primario: 'boton boton-primario', secundario: 'boton', peligro: 'boton boton-peligro' };
type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: keyof typeof estilos;
  /** Un número al lado del texto. El botón sabe mostrarlo; no sabe de qué es. */
  insignia?: number;
};

export function Boton({ variante = 'primario', insignia, children, ...props }: Props) {
  return <button type="button" className={estilos[variante]} {...props}>{children}{!!insignia && <span className="insignia">{insignia}</span>}</button>;
}
// #endregion boton
