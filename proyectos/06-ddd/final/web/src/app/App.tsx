import { useEffect, useState } from 'react';
import { Atender } from '../funcionalidades/atender/Atender';
import { PantallaMenu } from '../pantallas/PantallaMenu';
import { PantallaMisPedidos } from '../pantallas/PantallaMisPedidos';
import { PantallaPedido } from '../pantallas/PantallaPedido';
import { PantallaRestaurantes } from '../pantallas/PantallaRestaurantes';

// Cinco pantallas y sin librería de rutas: la dirección va después del «#».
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
        {seccion === 'restaurantes' && id ? <PantallaMenu key={id} id={id} />
          : seccion === 'atender' && id ? <Atender key={id} id={id} />
          : seccion === 'pedidos' && id ? <PantallaPedido key={id} id={id} />
          : seccion === 'pedidos' ? <PantallaMisPedidos />
          : <PantallaRestaurantes />}
      </main>
    </>
  );
}
