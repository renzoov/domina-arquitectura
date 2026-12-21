import { afterAll, describe } from 'vitest';
import { conectar } from '../../src/adaptadores/conducidos/postgres/conexion';
import { RepositorioDePedidosPostgres } from '../../src/adaptadores/conducidos/postgres/repositorio-de-pedidos-postgres';
import { leerConfig } from '../../src/arranque/configuracion';
import { contratoRepositorioDePedidos } from '../contrato/repositorio-de-pedidos.contrato';

// #region prueba-repositorio
// El mismo contrato que pasa el repositorio en memoria, ahora contra PostgreSQL. Cada prueba usa
// ids nuevos, así que no se estorban ni hace falta vaciar tablas.
describe('RepositorioDePedidosPostgres', () => {
  const db = conectar(leerConfig().DATABASE_URL);
  afterAll(() => db.$client.end());

  contratoRepositorioDePedidos(() => new RepositorioDePedidosPostgres(db));
});
// #endregion prueba-repositorio
