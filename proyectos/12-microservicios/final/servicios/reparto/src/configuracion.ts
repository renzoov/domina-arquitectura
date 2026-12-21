import { comunes, leerConfig } from '@pedidos/plataforma/configuracion';

export const config = () => leerConfig(comunes(3002, 'pedidos_reparto'));
