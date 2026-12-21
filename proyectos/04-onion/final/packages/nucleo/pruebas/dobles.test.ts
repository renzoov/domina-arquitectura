import { describe } from 'vitest';
import { hola5 } from './constructores';
import { contratoRepositorioDeCupones, contratoRepositorioDePedidos } from './contrato/repositorios.contrato';
import { CuponesEnMemoria, PedidosEnMemoria } from './dobles';

let n = 0;
const nuevoId = () => `id-${++n}`;

describe('PedidosEnMemoria cumple el contrato', () => {
  const repo = new PedidosEnMemoria();
  contratoRepositorioDePedidos(() => repo, nuevoId);
});
describe('CuponesEnMemoria cumple el contrato', () => {
  contratoRepositorioDeCupones(() => new CuponesEnMemoria().con(hola5), hola5, nuevoId);
});
