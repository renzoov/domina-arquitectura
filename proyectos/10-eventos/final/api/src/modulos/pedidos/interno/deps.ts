import type { Deps } from '../../../compartido/infraestructura/deps';
import type { Menu } from '../../menu';
import type { Pagos } from '../../pagos';
import type { RepositorioDePedidos } from './dominio/repositorio-de-pedidos';
import type { Distancias } from './infraestructura/distancias';

/** De Menú y de Pagos solo pide las funciones que usa: así es más fácil probarlo. */
export interface DepsPedidos extends Deps {
  pedidos: RepositorioDePedidos;
  distancias: Distancias;
  menu: Pick<Menu, 'platos' | 'restaurante'>;
  pagos: Pick<Pagos, 'cobrar'>;
}
