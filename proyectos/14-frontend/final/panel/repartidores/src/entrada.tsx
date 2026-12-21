// #region entrada
import type { Montar } from '@pedidos/contrato-panel';
import { createRoot } from 'react-dom/client';
import { Entregas } from './Entregas';

export const montar: Montar = (donde, ctx) => {
  const raiz = createRoot(donde);
  raiz.render(<Entregas {...ctx} />);
  return () => raiz.unmount();
};
// #endregion entrada
