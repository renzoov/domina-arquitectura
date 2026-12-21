# Pedidos en Vertical Slice (punto de partida)

El proyecto ya dejó atrás los anillos: hay una carpeta por funcionalidad, un dominio y una infraestructura.
Las rebanadas `ver-pedido` y las de `restaurantes` están escritas, para que tengas un ejemplo. Faltan las demás.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Abre http://localhost:5173: verás los restaurantes y sus menús, pero no podrás pedir todavía.

## Qué vas a escribir

Busca `porEscribir` y `Falta`. Un orden que funciona:

1. **Listar pedidos**, en `pedidos/listar-pedidos/`: una consulta con filtros y páginas.
2. **Cancelar un pedido**, en `pedidos/cancelar-pedido/handler.ts`: la regla está en `dominio/pedido.ts`.
3. **Realizar un pedido**, en `pedidos/realizar-pedido/handler.ts`: las consultas ya están en `datos.ts`.
4. **El pipeline** (lección «Construir el pipeline sin librerías»): `componer`, en `infraestructura/pipeline.ts`.
   Mientras no lo escribas, las peticiones no se validan ni abren una transacción.
5. **Aplicar un cupón**, en `cupones/aplicar-cupon/handler.ts`: una rebanada nueva, sin tocar las otras.
6. **Devolver el cupón** al cancelar, en `cupones/devolver-cupon/reaccion.ts`: responde a un evento.
7. **La app**, en `web/src/funcionalidades/aplicar-cupon/useAplicarCupon.ts`.

Cuando no quede ningún `porEscribir`, borra los dos archivos `por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm test:integracion                          # todas las rebanadas, con PostgreSQL
pnpm test:integracion listar-pedidos           # solo una
pnpm --filter @pedidos/api test                # el dominio y el pipeline, sin base
pnpm test:arquitectura                         # ¿alguna rebanada importó a otra?
```

Si te trabas, compara con el proyecto final.
