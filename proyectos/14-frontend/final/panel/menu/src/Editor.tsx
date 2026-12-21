import type { Contexto } from '@pedidos/contrato-panel';
import { Boton, enDolares, Tarjeta } from '@pedidos/ui';
import { useDatos } from './useDatos';

interface Restaurante { platos: { id: string; nombre: string; precioCentavos: number; disponible: boolean }[] }

export function Editor({ api, restauranteId }: Contexto) {
  const url = `${api}/menu/restaurantes/${restauranteId}`, { datos, error, hacer } = useDatos<Restaurante>(url);
  const cambiar = (id: string, cambios: object) => hacer(`${url}/platos/${id}`, cambios, 'PATCH');
  const precio = (id: string, actual: number) => { const n = Number(window.prompt('Precio nuevo, en dólares', (actual / 100).toFixed(2))); if (n > 0) void cambiar(id, { precioCentavos: Math.round(n * 100) }); };
  return (
    <section>
      <h2>Menú</h2>
      {error && <p role="alert" className="aviso">{error}</p>}
      <ul className="lista">{datos?.platos.map((p) => (
        <li key={p.id}><Tarjeta pie={<><Boton variante="secundario" onClick={() => precio(p.id, p.precioCentavos)}>Precio</Boton><Boton variante="secundario" onClick={() => cambiar(p.id, { disponible: !p.disponible })}>{p.disponible ? 'Agotar' : 'Reponer'}</Boton></>}>
          {p.nombre} · {enDolares(p.precioCentavos)}
        </Tarjeta></li>))}</ul>
    </section>
  );
}
