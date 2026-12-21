# Pedidos en Hexagonal (punto de partida)

El proyecto de Clean ya reorganizado: el dominio está dentro de `aplicacion/`, y los puertos de entrada y de salida
están escritos. Falta lo que hay **detrás y delante** de esos puertos.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter api db:migrar
pnpm --filter api db:sembrar
pnpm dev
```

Abre http://localhost:5173: verás los restaurantes y sus menús, servidos por Express. Al tocar «Pedir», la app
mostrará «Algo salió mal», porque los casos de uso todavía no existen.

## Qué vas a escribir

Busca `porEscribir` y los comentarios de cada archivo. En orden:

1. **La aplicación detrás de los puertos** (sección «Construir Pedidos con puertos y adaptadores»), en `api/src/aplicacion/`:
   `casos-de-uso/cancelar-pedido.ts`, `casos-de-uso/realizar-pedido.ts`, `gestion-de-pedidos.ts` y `consulta-de-pedidos-app.ts`.
   Aquí la app ya funciona completa con Express.
2. **Cambiar un adaptador en vivo**, en `api/src/adaptadores/conductores/`:
   `http/rutas-hono-de-pedidos.ts` y `cli/comandos-cli-de-pedidos.ts`. Compara con `rutas-express-de-pedidos.ts`.
   Al terminar, cambia el valor por defecto de `SERVIDOR` a `'hono'` en `api/src/arranque/configuracion.ts`.
3. **Adaptadores de salida**, en `api/src/adaptadores/conducidos/`:
   `pagos/cobrador-de-la-pasarela.ts` (la traducción) y `avisos/repartidor-de-avisos.ts`.

Cuando no quede ningún `porEscribir`, borra `api/src/aplicacion/dominio/por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter api test                  # la aplicación por sus puertos y los adaptadores: sin base
pnpm --filter api test:arquitectura     # ¿la aplicación importó algo de afuera?
pnpm --filter api test:integracion      # la API completa, con PostgreSQL
```

Empieza por `pruebas/cancelar-pedido.test.ts` y `pruebas/realizar-pedido.test.ts`. Después, `pruebas/adaptadores/servidores.test.ts`:
corre lo mismo contra Express y contra Hono. Si te trabas, compara con el proyecto final.
