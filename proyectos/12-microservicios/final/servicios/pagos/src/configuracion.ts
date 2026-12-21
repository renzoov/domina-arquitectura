import { comunes, leerConfig } from '@pedidos/plataforma/configuracion';
import { z } from 'zod';

export const config = () => leerConfig({
  ...comunes(3001, 'pedidos_pagos'),
  // Con esta clave se comprueba quién pide un cobro. En producción llega del gestor de secretos.
  PAGOS_CLAVE: z.string().min(16).default('solo-para-desarrollo'),
  // A dónde llama la pasarela para confirmar, y la clave con la que firma.
  URL_PUBLICA: z.url().default('http://localhost:3001'),
  PASARELA_SECRETO: z.string().min(8).default('solo-para-desarrollo'),
});
