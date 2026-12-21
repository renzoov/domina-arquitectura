import type { Deps } from '@pedidos/plataforma/deps';
import type { AlmacenDeEventos } from './infraestructura/almacen-de-eventos';
import type { RepositorioDePagos } from './infraestructura/repositorio-de-pagos';
import type { Pasarela } from './puertos/pasarela';

export interface DepsPagos extends Deps { pasarela: Pasarela; almacen: AlmacenDeEventos; pagos: RepositorioDePagos }
