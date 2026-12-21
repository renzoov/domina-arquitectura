import { TarjetaPlato, useMenu } from '@/entities/plato';
import { Aviso } from '@/shared/ui';
/** Aquí se conocen la tarjeta y el botón. Ninguno de los dos sabe del otro. */
export function ListaDePlatos({ restauranteId, categoria }: { restauranteId: string; categoria: string | null }) {
  const { data: menu, error, isPending } = useMenu(restauranteId);
  if (isPending) return <p role="status">Cargando el menú…</p>;
  if (!menu) return <Aviso error={error} />;
  const categorias = [...new Set(menu.platos.map((p) => p.categoria))], platos = menu.platos.filter((p) => !categoria || p.categoria === categoria);
  return (
    <section>
      <h1>{menu.nombre}</h1>
      <p><a href={`#/r/${restauranteId}`}>todo</a>{categorias.map((c) => <span key={c}> · <a href={`#/r/${restauranteId}?categoria=${encodeURIComponent(c)}`} aria-current={c === categoria || undefined}>{c}</a></span>)}</p>
      <ul className="lista">
        {platos.map((p) => <li key={p.id}>{/* Falta: poner BotonAgregar en el hueco `accion` de la tarjeta */}<TarjetaPlato plato={p} /></li>)}
      </ul>
    </section>
  );
}
