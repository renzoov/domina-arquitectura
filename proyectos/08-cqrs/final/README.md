# Pedidos con CQRS (proyecto final)

El sistema de pedidos de la ruta **CQRS** de domina-arquitectura, en su versión 7. Parte del monolito modular y agrega dos modelos
de lectura: la **pantalla de la cocina** y el **seguimiento del pedido**. El resto sigue con un solo modelo, a propósito.

## Qué necesitas

- Node 22 o superior
- pnpm (`corepack enable` lo activa)
- Docker, para PostgreSQL. Si ya tienes un PostgreSQL, apunta `DATABASE_URL` a él.

## Ponerlo en marcha

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

- **La app del cliente:** http://localhost:5173
- **El panel del restaurante:** http://localhost:5174
- **La pantalla de la cocina:** http://localhost:5175

Abre las tres. Haz un pedido a la Pollería Don Lucho con una nota para la cocina, acéptalo en el panel y págalo. La comanda aparece
sola en la cocina. Avánzala y mira cómo el cliente ve cada paso con su hora.

Cosas para probar:

- Abre la cocina en dos ventanas y toca «Empezar» en las dos a la vez: una la toma, la otra se entera.
- Detén la API un momento: la cocina avisa que no hay conexión. Al volver, pide la lista otra vez.
- Mira http://localhost:3000/salud: dice cuántos eventos le faltan a cada proyección.
- Borra las tablas de lectura y reconstrúyelas:

```bash
pnpm --filter @pedidos/api reconstruir
```

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Los dos lados

```
 botón ─► comando ─► agregado Comanda ─► outbox
                                           │ despachador
                                           ▼
                                   registro.eventos (1, 2, 3…)
                                      │             │
                                      ▼             ▼
                      cocina.filas_de_cocina   pedidos.seguimiento
                                      │             │
                              SSE ─► tablet      app del cliente
```

| | Escribir | Leer |
| --- | --- | --- |
| Cocina | `interno/comandos.ts`, `interno/dominio/comanda.ts` | `interno/lectura/` |
| Pedidos | `interno/funcionalidades/`, `interno/dominio/` | `interno/lectura/` |

- Un comando nunca escribe en una tabla de lectura, ni la consulta para decidir.
- Una proyección copia lo que dicen los eventos. No conoce el agregado.
- Cada proyección recuerda por qué evento va, en la misma transacción en que cambia su tabla.

`pnpm test:arquitectura` revisa las dos primeras, además de las fronteras entre módulos.

## Los comandos

```bash
pnpm test               # las reglas y las apps, sin base, y las fronteras
pnpm test:integracion   # el recorrido, las proyecciones y la reconstrucción, con PostgreSQL
pnpm tipos              # TypeScript
```

Empieza a leer por `api/pruebas/proyecciones.test.ts`.
