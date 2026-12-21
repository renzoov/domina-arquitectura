import type { Montar } from '@pedidos/contrato-panel';
import { createRoot } from 'react-dom/client';
import { Editor } from './Editor';

export const montar: Montar = (donde, ctx) => {
  const raiz = createRoot(donde);
  raiz.render(<Editor {...ctx} />);
  return () => raiz.unmount();
};
