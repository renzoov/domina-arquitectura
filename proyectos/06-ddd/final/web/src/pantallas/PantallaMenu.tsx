import { Dinero } from '@pedidos/compartido';
import { useState } from 'react';
import { api, leer } from '../compartido/api';
import { Cargando } from '../compartido/Cargando';
import { useLectura } from '../compartido/useLectura';
import { agregar, type Linea } from '../funcionalidades/carrito/carrito';
import { ResumenDelCarrito } from '../funcionalidades/carrito/ResumenDelCarrito';

export function PantallaMenu({ id }: { id: string }) {
  const { datos: r, error } = useLectura(() => leer(api.restaurantes[':id'].$get({ param: { id } })));
  const [lineas, setLineas] = useState<Linea[]>([]);
  if (error) return <p role="alert">{error}</p>;
  if (!r) return <Cargando que="Cargando el menú…" />;
  return (
    <div className="dos-columnas">
      <section>
        <h1>{r.nombre}</h1>
        <ul className="lista">
          {r.platos.map((p) => (
            <li key={p.id}>
              <span>{p.nombre} · {Dinero.centavos(p.precioCentavos).toString()}</span>
              {p.agotado ? <span>Agotado</span>
                : <button onClick={() => setLineas(agregar(lineas, { platoId: p.id, nombre: p.nombre, precioCentavos: p.precioCentavos }))} aria-label={`Agregar ${p.nombre}`}>Agregar</button>}
            </li>
          ))}
        </ul>
      </section>
      <ResumenDelCarrito restauranteId={id} minimoCentavos={r.minimoCentavos} lineas={lineas} cambiar={setLineas} />
    </div>
  );
}
