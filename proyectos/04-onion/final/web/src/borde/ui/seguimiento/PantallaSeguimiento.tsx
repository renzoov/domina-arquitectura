import { Barra } from '../piezas/Barra';
import { Cargando } from '../piezas/Cargando';
import { useSeguimiento } from './use-seguimiento';

// #region pantalla-seguimiento
export function PantallaSeguimiento({ pedidoId }: { pedidoId: string }) {
  const { vista, error, cancelar } = useSeguimiento(pedidoId);
  if (!vista) return error ? <p role="alert">{error}</p> : <Cargando que="Cargando tu pedido…" />;
  return (
    <section>
      <h1>{vista.titulo}</h1>
      <Barra valor={vista.progreso} />
      <p>{vista.detalle}</p>
      <ul>{vista.lineas.map((l) => <li key={l}>{l}</li>)}</ul>
      {vista.mostrarCancelar && <button onClick={cancelar}>Cancelar pedido</button>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
// #endregion pantalla-seguimiento
