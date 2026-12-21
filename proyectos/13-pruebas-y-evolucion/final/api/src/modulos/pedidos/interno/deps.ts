import type { Deps } from '../../../compartido/infraestructura/deps';
import type { Menu } from '../../menu';
import type { Pagos } from '../../pagos';
import type { Precios } from '../../precios';
import type { RepositorioDePedidos } from './dominio/repositorio-de-pedidos';
import type { Distancias } from './infraestructura/distancias';

/** De los otros módulos solo pide las funciones que usa: así es más fácil probarlo. */
export interface DepsPedidos extends Deps {
  pedidos: RepositorioDePedidos;
  distancias: Distancias;
  menu: Pick<Menu, 'platos' | 'restaurante'>;
  precios: Pick<Precios, 'calcular'>;
  pagos: Pick<Pagos, 'cobrar'>;
}
