import type { Deps } from '../../compartido/infraestructura/deps';
import type { Menu } from '../menu/publico';
import type { RepositorioDePedidos } from './dominio/repositorio-de-pedidos';
import type { Distancias } from './infraestructura/distancias';

export interface DepsPedidos extends Deps { pedidos: RepositorioDePedidos; menu: Menu; distancias: Distancias }
