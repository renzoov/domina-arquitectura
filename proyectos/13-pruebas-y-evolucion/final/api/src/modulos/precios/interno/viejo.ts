import type { PedidoPorCalcular, Precio } from './tipos';

// Escrito en 2023. Nadie del equipo original sigue aquí. No lo cambies: se está reemplazando por partes (ADR-0016).
export function calcular(p: PedidoPorCalcular): Precio {
  let tot = 0, d = 0, aux = 0;
  const x: any[] = [];
  for (let i = 0; i < p.lineas.length; i++) {
    const l: any = p.lineas[i];
    tot = tot + l.precioCentavos * l.cantidad;
    for (let k = 0; k < l.cantidad; k++) x.push({ id: l.platoId, pr: l.precioCentavos, u: false });
  }
  // combos
  for (const c of p.promociones as any[]) {
    if (c.tipo != 'combo') continue;
    let sigue = c.platos.length > 0;
    while (sigue) {
      const t: any[] = [];
      for (const id of c.platos) {
        const y = x.find((z) => z.id == id && !z.u && !t.includes(z));
        if (y) t.push(y);
      }
      if (t.length < c.platos.length) { sigue = false; break; }
      let s = 0;
      for (const y of t) { s += y.pr; y.u = true; }
      if (s > c.precioCentavos) d += s - c.precioCentavos;
    }
  }
  // porcentajes
  for (const y of x) {
    if (y.u) continue;
    let m = 0;
    for (const c of p.promociones as any[]) {
      if (c.tipo == 'porcentaje' && (!c.platoId || c.platoId == y.id)) {
        const r = Math.floor((y.pr * c.porcentaje) / 100);
        if (r > m) m = r;
      }
    }
    d += m;
  }
  // fijo
  aux = tot - d;
  let f = 0;
  for (const c of p.promociones as any[]) {
    if (c.tipo == 'monto-fijo' && aux >= c.minimoCentavos && c.centavos > f) f = c.centavos;
  }
  d += f;
  if (d > tot / 2) d = Math.floor(tot / 2); // pedido por finanzas, abril 2023
  return { subtotalCentavos: tot, descuentoCentavos: d };
}
