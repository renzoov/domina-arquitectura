import { sql } from 'drizzle-orm';
import type { BaseDeDatos } from '../../../compartido/infraestructura/db';
import type { Liquidacion } from './dominio/comisiones';
import type { Libro } from './libro';

// De 2023, sin pruebas. Lee, calcula y redondea, todo junto.
// Falta: 1) que lea de `libro`, con `libroEnLaBase(db)` por defecto, para poder probarlo; 2) que pasen los casos grabados;
// 3) sacar el cálculo a dominio/comisiones.ts; 4) recién entonces, la comisión escalonada.
export async function liquidarMes(db: BaseDeDatos, p: { restauranteId: string; mes: string }, _libro?: Libro): Promise<Liquidacion> {
  const f = new Date(p.mes + '-01T00:00Z');
  const f2 = new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth() + 1));
  const a: any = (await db.execute(sql`select comision from liquidaciones.acuerdos where restaurante_id = ${p.restauranteId}`)).rows[0];
  const r: any = await db.execute(sql`select total_centavos t from liquidaciones.ventas where restaurante_id = ${p.restauranteId}
    and pagada and entregada_en >= ${f.toISOString()} and entregada_en < ${f2.toISOString()}`);
  let n = 0, v = 0, c = 0;
  for (const x of r.rows) {
    n++;
    v = v + x.t;
    if (a && a.comision.tipo == 'fija') {
      if (a.comision.centavosPorPedido > x.t) c = c + x.t;
      else c = c + a.comision.centavosPorPedido;
    } else {
      c = c + Math.floor((x.t * (a ? a.comision.porcentaje : 15)) / 100);
    }
  }
  return { pedidos: n, ventasCentavos: v, comisionCentavos: c, aPagarCentavos: v - c };
}
