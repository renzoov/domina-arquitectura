import { describe } from 'vitest';
import { contratoRepositorioDePedidos } from '../contratos/repositorio-de-pedidos.contrato';
import { RepositorioDePedidosEnMemoria } from './repositorio-de-pedidos-en-memoria';

// El doble cumple el mismo contrato que el repositorio de PostgreSQL: si no, las pruebas mentirían.
describe('RepositorioDePedidosEnMemoria', () => {
  contratoRepositorioDePedidos(async () => new RepositorioDePedidosEnMemoria());
});
