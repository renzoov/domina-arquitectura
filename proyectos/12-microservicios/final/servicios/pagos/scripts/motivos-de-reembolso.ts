// pnpm --filter @pedidos/pagos motivos · una pregunta que nadie había hecho, respondida con todo el pasado.
import { conectar } from '@pedidos/plataforma/db';
import { config } from '../src/configuracion';
import { almacenDePagos } from '../src/lectura/proyecciones';

const db = conectar(config().DATABASE_URL);
// #region motivos
const motivos = new Map<string, number>();
for (let desde = 0; ;) {
  const lote = await almacenDePagos.leer(db, desde, 1_000);
  if (lote.length === 0) break;
  for (const { numero, evento: e } of lote) {
    if (e.tipo === 'ReembolsoSolicitado') motivos.set(e.datos.motivo, (motivos.get(e.datos.motivo) ?? 0) + 1);
    desde = numero;
  }
}
// #endregion motivos
console.table([...motivos].sort((a, b) => b[1] - a[1]).map(([motivo, veces]) => ({ motivo, veces })));
await db.$client.end();
