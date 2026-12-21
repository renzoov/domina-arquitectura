import { Dinero } from '@pedidos/compartido';
import { useState } from 'react';
import { api, leer } from '../compartido/api';
import { Cargando } from '../compartido/Cargando';
import { useLectura } from '../compartido/useLectura';
import { agregar, type Linea } from '../funcionalidades/carrito/carrito';
import { ResumenDelCarrito } from '../funcionalidades/carrito/ResumenDelCarrito';

export function PantallaMenu({ id }: { id: string }) {
  const { datos: r, error, recargar } = useLectura(() => leer(api.menu.restaurantes[':id'].$get({ param: { id } })));
  const { datos: promociones } = useLectura(() => leer(api.precios.promociones[':restauranteId'].$get({ param: { restauranteId: id } })));
  const [elegidas, setLineas] = useState<Linea[]>([]);
  if (error) return <p role="alert">{error}</p>;
  if (!r) return <Cargando que="Cargando el menú…" />;
  // El carrito recuerda qué se eligió; el precio es siempre el del menú que se está viendo.
  const lineas = elegidas.map((l) => ({ ...l, precioCentavos: r.platos.find((p) => p.id === l.platoId)?.precioCentavos ?? l.precioCentavos }));
  return (
    <div className="dos-columnas">
      <section>
        <h1>{r.nombre}</h1>
        {!!promociones?.length && <p>Promociones: {promociones.map((p) => p.nombre).join(' · ')}. Se descuentan al pedir.</p>}
        <ul className="lista">
          {r.platos.map((p) => (
            <li key={p.id}>
              <span>{p.nombre} · {Dinero.centavos(p.precioCentavos).toString()}</span>
              {p.disponible ? <button onClick={() => setLineas(agregar(lineas, { platoId: p.id, nombre: p.nombre, precioCentavos: p.precioCentavos }))} aria-label={`Agregar ${p.nombre}`}>Agregar</button>
                : <span>Agotado</span>}
            </li>
          ))}
        </ul>
      </section>
      <ResumenDelCarrito restauranteId={id} minimoCentavos={r.minimoCentavos} lineas={lineas} cambiar={setLineas} recargarMenu={recargar} />
    </div>
  );
}
