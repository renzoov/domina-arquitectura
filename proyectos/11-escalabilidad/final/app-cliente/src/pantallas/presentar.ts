export type Paso = { nombre: 'recibido' | 'aceptado' | 'en_cocina' | 'listo' | 'en_camino' | 'entregado'; en: string };
export interface Seguimiento { pasos: Paso[]; pago: 'sin_pagar' | 'en_proceso' | 'pagado' | 'rechazado' | 'por_devolver' | 'devuelto'; cancelando?: boolean; cierre: 'cancelado' | 'rechazado' | null; repartidor: string | null }

const PAGOS = { sin_pagar: 'sin pagar', en_proceso: 'confirmando el pago…', pagado: 'pagado', rechazado: 'el pago fue rechazado: prueba con otra tarjeta', por_devolver: 'estamos devolviéndote el dinero', devuelto: 'te devolvimos el dinero' };
const PASOS: Record<Paso['nombre'], string> = { recibido: 'Recibido', aceptado: 'Aceptado', en_cocina: 'En cocina', listo: 'Listo para salir', en_camino: 'En camino', entregado: 'Entregado' };
const TITULOS: Record<Paso['nombre'], string> = {
  recibido: 'Esperando que el restaurante lo acepte', aceptado: 'El restaurante aceptó tu pedido', en_cocina: 'Tu pedido está en cocina',
  listo: 'Tu pedido está listo', en_camino: 'Tu pedido va en camino', entregado: 'Entregado. ¡Buen provecho!',
};

/** Los pasos se ordenan por la hora en que ocurrieron, no por el orden en que llegaron. */
export const enOrden = (pasos: Paso[]) => [...pasos].sort((a, b) => a.en.localeCompare(b.en));

export function presentar(s: Seguimiento): { titulo: string; pago: string; pasos: { texto: string; hora: string }[] } {
  const pasos = enOrden(s.pasos), ultimo = pasos.at(-1)?.nombre ?? 'recibido';
  const conHora = pasos.map((p) => ({ texto: PASOS[p.nombre] + (p.nombre === 'en_camino' && s.repartidor ? ` con ${s.repartidor}` : ''), hora: hora(p.en) }));
  if (s.cierre) return { titulo: s.cierre === 'cancelado' ? 'Pedido cancelado' : 'El restaurante no pudo aceptarlo', pago: s.pago === 'por_devolver' || s.pago === 'devuelto' ? PAGOS[s.pago] : '', pasos: conHora };
  if (s.cancelando) return { titulo: 'Cancelando: le preguntamos a la cocina', pago: PAGOS[s.pago], pasos: conHora };
  const faltaPagar = ultimo === 'aceptado' && s.pago !== 'pagado';
  return { titulo: faltaPagar ? 'Aceptado: falta el pago para empezar' : TITULOS[ultimo], pago: PAGOS[s.pago], pasos: conHora };
}

export const hora = (iso: string) => new Date(iso).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
