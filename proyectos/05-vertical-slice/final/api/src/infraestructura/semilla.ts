// Datos de ejemplo: dos restaurantes con su menú. Los identificadores son fijos para que
// la app y las pruebas puedan usarlos.
export const POLLERIA = '11111111-1111-4111-8111-111111111111';
export const LA_ESQUINA = '22222222-2222-4222-8222-222222222222';

export const RESTAURANTES = [
  // Abre todo el día, para que la app siempre se pueda probar.
  { id: POLLERIA, nombre: 'Pollería Don Lucho', abre: 0, cierra: 24 * 60, minimoCentavos: 1000, latitud: -12.1219, longitud: -77.0297, minutosDePreparacion: 20, tarifaPorKmCentavos: 150 },
  { id: LA_ESQUINA, nombre: 'Pizzería La Esquina', abre: 12 * 60, cierra: 23 * 60, minimoCentavos: 2000, latitud: -12.1108, longitud: -77.0365, minutosDePreparacion: 25, tarifaPorKmCentavos: 120 },
];

export const PLATOS = [
  { id: 'a1111111-1111-4111-8111-111111111111', restauranteId: POLLERIA, nombre: 'Pollo a la brasa (1/4)', precioCentavos: 850 },
  { id: 'a2222222-2222-4222-8222-222222222222', restauranteId: POLLERIA, nombre: 'Papas fritas', precioCentavos: 400 },
  { id: 'a3333333-3333-4333-8333-333333333333', restauranteId: POLLERIA, nombre: 'Ensalada de la casa', precioCentavos: 350 },
  { id: 'b1111111-1111-4111-8111-111111111111', restauranteId: LA_ESQUINA, nombre: 'Pizza margarita', precioCentavos: 1200 },
  { id: 'b2222222-2222-4222-8222-222222222222', restauranteId: LA_ESQUINA, nombre: 'Pizza de pepperoni', precioCentavos: 1400 },
];

export const CUPONES = [
  { codigo: 'HOLA5', descuentoCentavos: 500, minimoCentavos: 1500, valeHasta: new Date('2035-01-01T00:00Z') },
  { codigo: 'VERANO', descuentoCentavos: 300, minimoCentavos: 1000, valeHasta: new Date('2026-03-01T00:00Z') },   // vencido, para probar el rechazo
];
