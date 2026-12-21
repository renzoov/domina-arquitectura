import { expect, it } from 'vitest';
import { presentar } from './presentar';

it('si no sabemos la hora, lo decimos', () => expect(presentar({ estado: 'en_cocina', etaMin: null, repartidor: null }).llegada).toBe('Hora de llegada: calculando…'));
it('no saber no es cero', () => expect(presentar({ estado: 'en_camino', etaMin: 0, repartidor: 'Rosa' })).toEqual({ titulo: 'Rosa va en camino', llegada: 'Llega en unos 0 minutos' }));
it('lo que terminó ya no llega', () => expect(presentar({ estado: 'cancelado', etaMin: 12, repartidor: null }).llegada).toBeNull());
