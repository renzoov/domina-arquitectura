# Pedidos en Onion (punto de partida)

El proyecto ya está reorganizado en anillos: el paquete `packages/nucleo`, el borde en `api/` y la app en `web/`.
Faltan las reglas nuevas: el **costo de envío** y los **cupones**.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter api db:migrar
pnpm --filter api db:sembrar
pnpm dev
```

Abre http://localhost:5173: verás los restaurantes y sus menús. Al agregar un plato, la pantalla fallará, porque el
estimador de envío de la app todavía no está escrito.

## Qué vas a escribir

Busca `porEscribir` y los comentarios de cada archivo. De adentro hacia afuera:

1. **El modelo** (lección «El dominio»), en `packages/nucleo/src/dominio/modelo/`: `cupon.ts` y los montos de `pedido.ts`.
2. **Los servicios de dominio**, en `packages/nucleo/src/dominio/servicios/`: `calculadora-de-envio.ts` y `validador-de-cupones.ts`.
3. **Los servicios de aplicación** (lección «La capa de aplicación»), en `packages/nucleo/src/aplicacion/`:
   `aplicarCupon` en `armar-pedido.ts`, y `realizar-pedido.ts`.
4. **La infraestructura**, en `api/src/infraestructura/`: `repositorio-de-cupones-drizzle.ts` y `distancias-por-mapas.ts`.
5. **La app** (lección «Onion en el frontend»), en `web/src/nucleo/servicios/`: `estimador-de-envio.ts`.

Cuando no quede ningún `porEscribir`, borra `packages/nucleo/src/dominio/por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/nucleo test     # los tres anillos: sin base
pnpm --filter api test                 # el borde: rutas y mapas
pnpm --filter web test                 # la app
pnpm test:arquitectura                 # ¿algún anillo importó hacia afuera?
pnpm test:integracion                  # con PostgreSQL
```

Empieza por `packages/nucleo/pruebas/calculadora-de-envio.test.ts`. Si te trabas, compara con el proyecto final.
