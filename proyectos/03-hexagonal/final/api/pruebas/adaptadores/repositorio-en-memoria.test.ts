import { describe } from 'vitest';
import { RepositorioDePedidosEnMemoria } from '../../src/adaptadores/conducidos/memoria/repositorio-de-pedidos-en-memoria';
import { contratoRepositorioDePedidos } from '../contrato/repositorio-de-pedidos.contrato';

describe('RepositorioDePedidosEnMemoria', () => contratoRepositorioDePedidos(() => new RepositorioDePedidosEnMemoria()));
