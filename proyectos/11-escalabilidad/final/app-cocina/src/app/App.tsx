import { api, leer, restauranteId } from '../compartido/api';
import { useLectura } from '../compartido/useLectura';
import { PantallaDeCocina } from '../PantallaDeCocina';

export function App() {
  return restauranteId ? <PantallaDeCocina /> : <Elegir />;
}

function Elegir() {
  const { datos } = useLectura(() => leer(api.menu.restaurantes.$get()));
  return (
    <main>
      <h1>¿En qué cocina estás?</h1>
      <ul className="lista">{datos?.map((r) => <li key={r.id}><a href={`?restaurante=${r.id}`}>{r.nombre}</a></li>)}</ul>
    </main>
  );
}
