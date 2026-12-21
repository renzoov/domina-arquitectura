import type { ConsultarPedidos } from '../../../aplicacion/puertos/entrada/consultar-pedidos';
import type { ConsultarRestaurantes } from '../../../aplicacion/puertos/entrada/consultar-restaurantes';
import type { GestionarPedidos } from '../../../aplicacion/puertos/entrada/gestionar-pedidos';

/** Lo que recibe cualquier servidor HTTP: las tres conversaciones que ofrece la aplicación. */
export interface PuertosDeEntrada { gestionar: GestionarPedidos; consultar: ConsultarPedidos; restaurantes: ConsultarRestaurantes }
