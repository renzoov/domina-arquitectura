// La API completa contra PostgreSQL: los adaptadores de verdad, salvo el reloj, que se fija
// para que la pizzería esté abierta (o cerrada) cuando la prueba lo necesita.
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { CancelarPedido } from '../../src/aplicacion/cancelar-pedido';
import { ListarPedidos } from '../../src/aplicacion/listar-pedidos';
import { RealizarPedido } from '../../src/aplicacion/realizar-pedido';
import { VerPedido } from '../../src/aplicacion/ver-pedido';
import { ListarRestaurantes, VerRestaurante } from '../../src/aplicacion/ver-restaurantes';
import { identificarPorCabecera } from '../../src/adaptadores/http/identificar-cliente';
import { rutasDePedidos } from '../../src/adaptadores/http/pedidos.rutas';
import { rutasDeRestaurantes } from '../../src/adaptadores/http/restaurantes.rutas';
import { crearServidor } from '../../src/adaptadores/http/servidor';
import { GeneradorDeIdsUuid } from '../../src/adaptadores/ids/generador-de-ids-uuid';
import { CatalogoDeRestaurantesPostgres } from '../../src/adaptadores/postgres/catalogo-de-restaurantes';
import { ConsultaDePedidosPostgres } from '../../src/adaptadores/postgres/consulta-de-pedidos';
import { RepositorioDePedidosPostgres } from '../../src/adaptadores/postgres/repositorio-de-pedidos';
import { LA_ESQUINA, PLATOS, POLLERIA } from '../../src/adaptadores/postgres/semilla';
import { NotificadorQueAnota } from '../dobles/notificador-que-anota';
import { relojFijo } from '../dobles/puertos-simples';
import { db } from './base-de-prueba';

afterAll(() => db.$client.end());

function armarApp(hora: string) {
  const pedidos = new RepositorioDePedidosPostgres(db);
  const restaurantes = new CatalogoDeRestaurantesPostgres(db);
  return crearServidor([
    rutasDeRestaurantes({ listar: new ListarRestaurantes(restaurantes), ver: new VerRestaurante(restaurantes) }),
    rutasDePedidos({
      realizar: new RealizarPedido(restaurantes, pedidos, relojFijo(hora), new GeneradorDeIdsUuid()),
      cancelar: new CancelarPedido(pedidos, new NotificadorQueAnota()),
      ver: new VerPedido(pedidos, restaurantes),
      listar: new ListarPedidos(new ConsultaDePedidosPostgres(db)),
    }),
  ], identificarPorCabecera);
}

const app = armarApp('13:00');
const PIZZA = PLATOS.find((p) => p.restauranteId === LA_ESQUINA)!;
const pedir = (cliente: string, cantidad = 2, servidor = app) =>
  request(servidor).post('/api/pedidos').set('x-cliente-id', cliente)
    .send({ restauranteId: LA_ESQUINA, platos: [{ platoId: PIZZA.id, cantidad }] });

describe('pedidos', () => {
  it('hace un pedido, lo ve, lo cancela y lo lista', async () => {
    const ana = randomUUID();
    const creado = await pedir(ana);
    expect(creado.status).toBe(201);
    expect(creado.body.totalCentavos).toBe(2 * PIZZA.precioCentavos);

    const visto = await request(app).get(`/api/pedidos/${creado.body.pedidoId}`).set('x-cliente-id', ana);
    expect(visto.body).toMatchObject({ estado: 'pendiente', total: 'US$ 24.00', mostrarCancelar: true });

    expect((await request(app).delete(`/api/pedidos/${creado.body.pedidoId}`).set('x-cliente-id', ana)).status).toBe(204);
    const lista = await request(app).get('/api/pedidos').set('x-cliente-id', ana);
    expect(lista.body).toMatchObject([{ id: creado.body.pedidoId, estado: 'cancelado', restaurante: 'Pizzería La Esquina' }]);
  });

  it('responde 409 si la pizzería está cerrada y 422 si no llega al mínimo', async () => {
    const cerrada = await pedir(randomUUID(), 2, armarApp('03:00'));
    expect(cerrada.status).toBe(409);
    expect(cerrada.body.error).toBe('restaurante_cerrado');
    expect((await pedir(randomUUID(), 1)).body.error).toBe('no_llega_al_minimo');
  });

  it('responde 401 sin cliente y 404 con el pedido de otro', async () => {
    expect((await request(app).get('/api/pedidos')).status).toBe(401);
    const { body } = await pedir(randomUUID());
    expect((await request(app).get(`/api/pedidos/${body.pedidoId}`).set('x-cliente-id', randomUUID())).status).toBe(404);
  });
});

describe('restaurantes', () => {
  it('lista los restaurantes y devuelve el menú de uno', async () => {
    const cliente = randomUUID();
    const lista = await request(app).get('/api/restaurantes').set('x-cliente-id', cliente);
    expect(lista.body.map((r: { id: string }) => r.id)).toEqual(expect.arrayContaining([POLLERIA, LA_ESQUINA]));
    const uno = await request(app).get(`/api/restaurantes/${LA_ESQUINA}`).set('x-cliente-id', cliente);
    expect(uno.body.menu).toHaveLength(2);
  });
});
