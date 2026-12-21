import { api, leer, restauranteId } from '../compartido/api';
import { useLectura } from '../compartido/useLectura';
import { Carta } from '../modulos/menu';
import { PedidosEntrantes } from '../modulos/pedidos';
import { Entregas } from '../modulos/reparto';

/** La página junta los módulos: ellos no se conocen entre sí. */
export function App() {
  if (!restauranteId) return <Elegir />;
  return (
    <>
      <nav><a href="./">Cambiar de restaurante</a> <a href={`http://localhost:5175/?restaurante=${restauranteId}`}>Pantalla de la cocina</a></nav>
      <main className="dos-columnas"><PedidosEntrantes /><Entregas /><Carta /></main>
    </>
  );
}

function Elegir() {
  const { datos } = useLectura(() => leer(api.menu.restaurantes.$get()));
  return (
    <main>
      <h1>¿Qué restaurante atiendes?</h1>
      <ul className="lista">{datos?.map((r) => <li key={r.id}><a href={`?restaurante=${r.id}`}>{r.nombre}</a></li>)}</ul>
    </main>
  );
}
