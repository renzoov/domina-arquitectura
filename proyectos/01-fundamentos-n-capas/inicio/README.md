# Pedidos en N-capas (punto de partida)

El mismo proyecto que el final, con la capa de pedidos de la API **por escribir**. Lo demás ya funciona:
la base de datos, los restaurantes con su menú y la app de React.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter api db:migrar
pnpm --filter api db:sembrar
pnpm dev
```

Abre http://localhost:5173: verás los restaurantes y sus menús. Al tocar «Pedir», la app dirá que no
encuentra lo que buscas, porque la ruta todavía no existe.

## Qué vas a escribir

Sigue la sección «Construir el sistema de pedidos en capas». Cada archivo tiene su `porEscribir(...)`:

1. `api/src/datos/pedidos.repositorio.ts`: guardar, buscar, cambiar el estado y listar.
2. `api/src/negocio/reglas.ts`: `estaAbierto`, también si cierra después de medianoche.
3. `api/src/negocio/pedidos.servicio.ts`: realizar, cancelar, ver y listar.
4. `api/src/presentacion/pedidos.rutas.ts`: las cuatro rutas.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter api test                  # reglas y servicios, sin base de datos
pnpm --filter api test:integracion      # la API completa, con PostgreSQL
pnpm --filter api test:arquitectura     # ¿alguna capa se saltó a otra?
```

Si te trabas, compara con el proyecto final.
