import { Dinero } from '@pedidos/compartido';
import { api, leer } from '../compartido/api';
import { BotonDeAccion } from '../compartido/BotonDeAccion';
import { Cargando } from '../compartido/Cargando';
import { useLectura } from '../compartido/useLectura';
import { hora, presentar } from './presentar';

export function PantallaPedido({ id }: { id: string }) {
  const { datos: s, error, recargar } = useLectura(() => leer(api.seguimiento[':id'].$get({ param: { id } })), 2);
  if (!s) return error ? <p role="alert">{error}</p> : <Cargando que="Cargando tu pedido…" />;
  const v = presentar(s), monto = (centavos: number) => Dinero.centavos(centavos).toString();
  return (
    <section>
      <h1>{v.titulo}</h1>
      {s.estimadoPara && !s.cierre && <p>Llega cerca de las <strong>{hora(s.estimadoPara)}</strong></p>}
      <ol className="pasos">{v.pasos.map((p) => <li key={p.texto}>{p.texto} <time>{p.hora}</time></li>)}</ol>
      <p>{[s.restaurante, monto(s.totalCentavos), v.pago].filter(Boolean).join(' · ')}</p>
      <ul>
        {s.platos.map((p) => <li key={p}>{p}</li>)}
        <li>{s.envioCentavos ? `Envío: ${monto(s.envioCentavos)}` : 'Envío gratis'}</li>
        {s.descuentoCentavos > 0 && <li>Cupón: −{monto(s.descuentoCentavos)}</li>}
      </ul>
      {s.sePuedePagar && <p><BotonDeAccion className="principal" hacer={() => leer(api.pedidos[':id'].pagar.$post({ param: { id } }))} despues={recargar}>Pagar {monto(s.totalCentavos)}</BotonDeAccion></p>}
      {s.sePuedeCancelar && <p><BotonDeAccion hacer={() => leer(api.pedidos[':id'].$delete({ param: { id } }))} despues={recargar}>Cancelar pedido</BotonDeAccion></p>}
    </section>
  );
}
