/** «12.5» o «12,50» → 1250. Devuelve null si no es un monto. Va por texto para no perder centavos con los decimales. */
export function aCentavos(texto: string): number | null {
  const m = /^(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(texto.trim());
  if (!m) return null;
  const centavos = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return centavos > 0 ? centavos : null;
}
