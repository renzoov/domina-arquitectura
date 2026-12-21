import type { Deps } from '../../../compartido/infraestructura/deps';
import type { Menu } from '../../menu';
import type { RepositorioDePedidos } from './dominio/repositorio-de-pedidos';
import type { Distancias } from './infraestructura/distancias';
import type { Cobrador } from './puertos/cobrador';

/** De Menú solo pide las funciones que usa. De Pagos, un puerto: del otro lado hay una red. */
export interface DepsPedidos extends Deps {
  pedidos: RepositorioDePedidos;
  distancias: Distancias;
  menu: Pick<Menu, 'platos' | 'restaurante'>;
  cobrador: Cobrador;
}
