# Pedidos en Clean (punto de partida)

El mismo proyecto que el final, con el **núcleo por escribir**: las reglas del dominio y los casos de uso.
Lo de afuera ya funciona: PostgreSQL, el repositorio con Drizzle, el reloj, Express, `main.ts` y la app de React.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter api db:migrar
pnpm --filter api db:sembrar
pnpm dev
```

Abre http://localhost:5173: verás los restaurantes y sus menús. Al tocar «Pedir», la app mostrará
«Algo salió mal», porque el caso de uso todavía no existe.

## Qué vas a escribir

Sigue la sección «Construir el núcleo de Pedidos», de adentro hacia afuera. Cada archivo tiene su `porEscribir(...)`:

1. `api/src/dominio/dinero.ts` y `cantidad.ts`: los value objects.
2. `api/src/dominio/restaurante.ts`: `estaAbierto` (también si cierra después de medianoche) y `aceptaTotal`.
3. `api/src/dominio/pedido.ts`: crear, el total, cancelar y los cambios de estado.
4. `api/src/aplicacion/realizar-pedido.ts`, `cancelar-pedido.ts` y `ver-pedido.ts`: los casos de uso.

Cuando no quede ningún `porEscribir`, borra `api/src/dominio/por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter api test                  # dominio y casos de uso, con dobles en memoria: sin base
pnpm --filter api test:arquitectura     # ¿el centro importó algo de afuera?
pnpm --filter api test:integracion      # la API completa, con PostgreSQL
```

Empieza por `src/dominio/*.test.ts`: son las más rápidas y las que más dicen.
Si te trabas, compara con el proyecto final.
