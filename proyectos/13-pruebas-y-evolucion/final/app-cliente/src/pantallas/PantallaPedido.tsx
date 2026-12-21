import { Dinero } from '@pedidos/compartido';
import { api, leer } from '../compartido/api';
import { BotonDeAccion } from '../compartido/BotonDeAccion';
import { Cargando } from '../compartido/Cargando';
import { useLectura } from '../compartido/useLectura';
import { presentar } from './presentar';

export function PantallaPedido({ id }: { id: string }) {
  const { datos: p, error, recargar } = useLectura(() => leer(api.pedidos[':id'].$get({ param: { id } })), 2);
  if (!p) return error ? <p role="alert">{error}</p> : <Cargando que="Cargando tu pedido…" />;
  const v = presentar(p), monto = (centavos: number) => Dinero.centavos(centavos).toString();
  return (
    <section>
      <h1>{v.titulo}</h1>
      <div className="barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v.progreso}><i style={{ width: `${v.progreso}%` }} /></div>
      <p>{[p.restaurante, monto(p.totalCentavos), v.pago].filter(Boolean).join(' · ')}</p>
      <ul>
        {p.lineas.map((l) => <li key={l.nombre}>{l.cantidad} × {l.nombre}</li>)}
        <li>{p.envioCentavos ? `Envío: ${monto(p.envioCentavos)}` : 'Envío gratis'}</li>
        {p.descuentoCentavos > 0 && <li>Descuento: −{monto(p.descuentoCentavos)}</li>}
      </ul>
      {p.sePuedePagar && <p><BotonDeAccion className="principal" hacer={() => leer(api.pedidos[':id'].pagar.$post({ param: { id } }))} despues={recargar}>Pagar {monto(p.totalCentavos)}</BotonDeAccion></p>}
      {p.sePuedeCancelar && <p><BotonDeAccion hacer={() => leer(api.pedidos[':id'].$delete({ param: { id } }))} despues={recargar}>Cancelar pedido</BotonDeAccion></p>}
    </section>
  );
}
