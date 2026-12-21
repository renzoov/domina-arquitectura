import { presentar, type DatosDelPedido } from './presentar';

export function DetalleDelPedido({ pedido }: { pedido: DatosDelPedido }) {
  const v = presentar(pedido);
  return (
    <>
      <h1>{v.titulo}</h1>
      <div className="barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v.progreso}><i style={{ width: `${v.progreso}%` }} /></div>
      <p>{v.detalle}</p>
      <ul>{v.lineas.map((l) => <li key={l}>{l}</li>)}</ul>
    </>
  );
}
