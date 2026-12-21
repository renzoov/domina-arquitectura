import type { Montar } from '@pedidos/contrato-panel';
import { createRoot } from 'react-dom/client';
import { PedidosDeHoy } from './PedidosDeHoy';

export const montar: Montar = (donde, ctx) => {
  const raiz = createRoot(donde);
  raiz.render(<PedidosDeHoy {...ctx} />);
  return () => raiz.unmount();
};
