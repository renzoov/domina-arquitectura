import { comunes, leerConfig } from '@pedidos/plataforma/configuracion';
import { z } from 'zod';

export const config = () => leerConfig({
  ...comunes(3003, 'pedidos_notificaciones'),
  // sombra: anota lo que enviaría, sin enviarlo. Sirve para comparar con el sistema anterior antes del cambio.
  MODO: z.enum(['envia', 'sombra']).default('envia'),
});
