import { useEffect, useState } from 'react';
import { Menu } from './pantallas/Menu';
import { MisPedidos } from './pantallas/MisPedidos';
import { Pedido } from './pantallas/Pedido';
import { Restaurantes } from './pantallas/Restaurantes';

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
          : seccion === 'pedidos' && id ? <Pedido id={id} />
          : seccion === 'pedidos' ? <MisPedidos />
          : <Restaurantes />}
      </main>
    </>
  );
}
