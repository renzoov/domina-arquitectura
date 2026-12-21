import { PaginaCarrito } from '@/pages/carrito';
import { PaginaInicio } from '@/pages/inicio';
import { PaginaMenu } from '@/pages/menu';
import { PaginaSeguimiento } from '@/pages/seguimiento';
import { useRuta } from '@/shared/lib';
import { Cabecera } from '@/widgets/cabecera';

export function App() {
  const { partes: [seccion, id], consulta } = useRuta();
  return (
    <main>
      <Cabecera />
      {seccion === 'r' && id ? <PaginaMenu restauranteId={id} categoria={consulta.get('categoria')} />
        : seccion === 'carrito' ? <PaginaCarrito />
          : seccion === 'pedidos' && id ? <PaginaSeguimiento key={id} pedidoId={id} />
            : <PaginaInicio />}
    </main>
  );
}
