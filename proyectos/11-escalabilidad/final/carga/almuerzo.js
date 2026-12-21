// pnpm carga · la hora del almuerzo. Con otros números: PICO=200 DURACION=10m pnpm carga
import { check, sleep } from 'k6';
import http from 'k6/http';

const BASE = __ENV.BASE, PICO = Number(__ENV.PICO), DURACION = __ENV.DURACION;
const POLLERIA = '00000000-0000-4000-8000-000000000001', POLLO = '00000000-0000-4000-8000-000000000011';

// #region carga
export const options = {
  stages: [{ duration: '20s', target: PICO }, { duration: DURACION, target: PICO }, { duration: '10s', target: 0 }],
  thresholds: { http_req_duration: ['p(95)<800'], http_req_failed: ['rate<0.01'] },       // si no se cumple, el comando falla
};

/** Cada vuelta es una persona: mira la carta, la piensa, pide y revisa su pedido. */
export default function () {
  const cliente = { 'Content-Type': 'application/json', 'X-Cliente-Id': crypto.randomUUID() };
  http.get(`${BASE}/api/menu/restaurantes/${POLLERIA}`, { tags: { name: 'ver la carta' } });
  sleep(1 + Math.random() * 2);
  const pedido = http.post(`${BASE}/api/pedidos`, JSON.stringify({
    restauranteId: POLLERIA, platos: [{ platoId: POLLO, cantidad: 2 }], direccion: { calle: 'Av. Larco 400', latitud: -12.1191, longitud: -77.0311 },
  }), { headers: { ...cliente, 'Idempotency-Key': crypto.randomUUID() }, tags: { name: 'pedir' } });
  check(pedido, { 'pedido creado': (r) => r.status === 201 });
  sleep(1);
  http.get(`${BASE}/api/pedidos`, { headers: cliente, tags: { name: 'mis pedidos' } });
  sleep(2);
}
// #endregion carga
