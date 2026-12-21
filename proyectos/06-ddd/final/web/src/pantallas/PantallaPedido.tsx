import { Dinero } from '@pedidos/compartido';
import { api, leer } from '../compartido/api';
import { BotonDeAccion } from '../compartido/BotonDeAccion';
import { Cargando } from '../compartido/Cargando';
import { useLectura } from '../compartido/useLectura';
import { FormularioCupon } from '../funcionalidades/aplicar-cupon/FormularioCupon';

const TITULOS = {
  pendiente: 'Esperando que el restaurante lo acepte', aceptado: 'El restaurante aceptó tu pedido', en_cocina: 'Tu pedido está en cocina',
  entregado: 'Entregado. ¡Buen provecho!', cancelado: 'Pedido cancelado', rechazado: 'El restaurante no pudo aceptarlo',
};
const PROGRESO = { pendiente: 25, aceptado: 50, en_cocina: 75, entregado: 100, cancelado: 0, rechazado: 0 };

export function PantallaPedido({ id }: { id: string }) {
  const { datos: p, error, recargar } = useLectura(() => leer(api.pedidos[':id'].$get({ param: { id } })), 2);
  if (!p) return error ? <p role="alert">{error}</p> : <Cargando que="Cargando tu pedido…" />;
  const monto = (centavos: number) => Dinero.centavos(centavos).toString();
  return (
    <section>
      <h1>{TITULOS[p.estado]}</h1>
      <div className="barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={PROGRESO[p.estado]}><i style={{ width: `${PROGRESO[p.estado]}%` }} /></div>
      <p>{p.restaurante} · {monto(p.totalCentavos)}{p.pagado && ' · pagado'}</p>
      <ul>
        {p.lineas.map((l) => <li key={l.nombre}>{l.cantidad} × {l.nombre}</li>)}
        <li>{p.envioCentavos ? `Envío: ${monto(p.envioCentavos)}` : 'Envío gratis'}</li>
        {p.cupon && <li>Cupón {p.cupon}: −{monto(p.descuentoCentavos)}</li>}
      </ul>
      {p.aceptaCupon && <FormularioCupon pedidoId={id} alAplicar={recargar} />}
      {p.sePuedeCancelar && <p><BotonDeAccion hacer={() => leer(api.pedidos[':id'].$delete({ param: { id } }))} despues={recargar}>Cancelar pedido</BotonDeAccion></p>}
    </section>
  );
}
