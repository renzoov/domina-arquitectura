import { useEffect, useState } from 'react';
import { PantallaSeguimiento } from '../seguimiento/PantallaSeguimiento';
import { Menu } from './Menu';
import { MisPedidos } from './MisPedidos';
import { Restaurantes } from './Restaurantes';

// Cuatro pantallas y sin librería de rutas: la dirección va después del «#».
function useRuta() {
  const [ruta, setRuta] = useState(location.hash);
  useEffect(() => {
    const alCambiar = () => setRuta(location.hash);
    addEventListener('hashchange', alCambiar);
    return () => removeEventListener('hashchange', alCambiar);
  }, []);
  return ruta.replace(/^#\/?/, '').split('/');
}

export function App() {
  const [seccion, id] = useRuta();
  return (
    <>
      <nav><a href="#/">Restaurantes</a> <a href="#/pedidos">Mis pedidos</a></nav>
      <main>
        {seccion === 'restaurantes' && id ? <Menu id={id} />
          : seccion === 'pedidos' && id ? <PantallaSeguimiento pedidoId={id} />
          : seccion === 'pedidos' ? <MisPedidos />
          : <Restaurantes />}
      </main>
    </>
  );
}
