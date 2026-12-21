import { Cargando } from '../compartido/Cargando';
import { FormularioCupon } from '../funcionalidades/aplicar-cupon/FormularioCupon';
import { BotonCancelar } from '../funcionalidades/cancelar-pedido/BotonCancelar';
import { DetalleDelPedido } from '../funcionalidades/ver-pedido/DetalleDelPedido';
import { useVerPedido } from '../funcionalidades/ver-pedido/useVerPedido';

// #region pantalla-pedido
/** La pantalla junta tres funcionalidades que no se conocen. Si una cambia el pedido, se vuelve a pedir. */
export function PantallaPedido({ id }: { id: string }) {
  const { pedido, error, recargar } = useVerPedido(id);
  if (!pedido) return error ? <p role="alert">{error}</p> : <Cargando que="Cargando tu pedido…" />;
  return (
    <section>
      <DetalleDelPedido pedido={pedido} />
      {pedido.sePuedeModificar && pedido.descuentoCentavos === 0 && <FormularioCupon pedidoId={id} alAplicar={recargar} />}
      {pedido.sePuedeModificar && <BotonCancelar pedidoId={id} alCancelar={recargar} />}
    </section>
  );
}
// #endregion pantalla-pedido
