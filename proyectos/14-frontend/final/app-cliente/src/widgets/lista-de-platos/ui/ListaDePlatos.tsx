import { TarjetaPlato, useMenu } from '@/entities/plato';
import { BotonAgregar } from '@/features/agregar-al-carrito';
import { Aviso } from '@/shared/ui';

// #region lista-de-platos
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
        {platos.map((p) => <li key={p.id}><TarjetaPlato plato={p} accion={<BotonAgregar restauranteId={restauranteId} platoId={p.id} nombre={p.nombre} />} /></li>)}
      </ul>
    </section>
  );
}
// #endregion lista-de-platos
