import { conPrecios, totalCentavos, useCarrito } from '@/entities/carrito';
import { useMenu } from '@/entities/plato';
import { BotonQuitar } from '@/features/agregar-al-carrito';
import { CampoCupon } from '@/features/aplicar-cupon';
import { BotonPagar } from '@/features/pagar';
import { Aviso, enDolares, Tarjeta } from '@/shared/ui';

// #region resumen
/** Tres acciones que necesitan las mismas líneas. Se juntan aquí, y no se conocen entre sí. */
export function ResumenDelPedido() {
  const { restauranteId, lineas: elegidas, cupon } = useCarrito(), { data: menu, error } = useMenu(restauranteId);
  if (!restauranteId || elegidas.length === 0) return <p>Tu carrito está vacío.</p>;
  if (!menu) return error ? <Aviso error={error} /> : <p role="status">Consultando los precios de hoy…</p>;
  const lineas = conPrecios(elegidas, menu.platos), total = totalCentavos(lineas, cupon), falta = menu.minimoCentavos - totalCentavos(lineas);
  return (
    <section>
      <h1>Tu pedido en {menu.nombre}</h1>
      {lineas.length < elegidas.length && <p className="aviso" role="status">Algo que habías elegido ya no está disponible.</p>}
      <ul className="lista">{lineas.map((l) => <li key={l.platoId}><Tarjeta pie={<BotonQuitar platoId={l.platoId} nombre={l.nombre} />}>{l.cantidad} × {l.nombre} · {enDolares(l.precioCentavos * l.cantidad)}</Tarjeta></li>)}</ul>
      <CampoCupon />
      <p>Total: <strong>{enDolares(total)}</strong></p>
      {falta > 0 ? <p role="status">Te faltan {enDolares(falta)} para el mínimo del restaurante.</p>
        : <BotonPagar pedido={{ restauranteId, lineas: lineas.map(({ platoId, cantidad }) => ({ platoId, cantidad })), cupon: cupon?.codigo, totalVistoCentavos: total }} />}
    </section>
  );
}
// #endregion resumen
