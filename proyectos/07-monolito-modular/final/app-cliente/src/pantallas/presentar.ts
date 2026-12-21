type Estado = 'pendiente' | 'aceptado' | 'en_cocina' | 'entregado' | 'cancelado' | 'rechazado';
type Pago = 'sin_pagar' | 'en_proceso' | 'pagado' | 'rechazado';

const PAGOS: Record<Pago, string> = { sin_pagar: 'sin pagar', en_proceso: 'confirmando el pago…', pagado: 'pagado', rechazado: 'el pago fue rechazado: prueba con otra tarjeta' };

/** Junta en una frase lo que saben varios módulos: Pedidos, Pagos y Reparto. */
export function presentar(p: { estado: Estado; pago: Pago; entrega: string | null; repartidor: string | null }): { titulo: string; progreso: number; pago: string } {
  const pago = PAGOS[p.pago];
  if (p.estado === 'cancelado') return { titulo: 'Pedido cancelado', progreso: 0, pago: p.pago === 'pagado' ? 'te devolvimos el dinero' : '' };
  if (p.estado === 'rechazado') return { titulo: 'El restaurante no pudo aceptarlo', progreso: 0, pago: p.pago === 'pagado' ? 'te devolvimos el dinero' : '' };
  if (p.entrega === 'entregado' || p.estado === 'entregado') return { titulo: 'Entregado. ¡Buen provecho!', progreso: 100, pago };
  if (p.entrega === 'en_camino') return { titulo: `${p.repartidor ?? 'Tu pedido'} va en camino`, progreso: 80, pago };
  if (p.estado === 'en_cocina') return { titulo: 'Tu pedido está en cocina', progreso: 60, pago };
  if (p.estado === 'aceptado') return { titulo: p.pago === 'pagado' ? 'El restaurante aceptó tu pedido' : 'Aceptado: falta el pago para empezar', progreso: 40, pago };
  return { titulo: 'Esperando que el restaurante lo acepte', progreso: 20, pago };
}
