/** Barra de progreso de 0 a 100. Solo dibuja: no sabe de pedidos. */
export function Barra({ valor }: { valor: number }) {
  return (
    <div className="barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={valor}>
      <i style={{ width: `${valor}%` }} />
    </div>
  );
}
