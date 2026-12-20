# Pedidos en N-capas (proyecto final)

El sistema de pedidos de la ruta **Fundamentos y N-capas** de domina-arquitectura: una API con Express
y PostgreSQL, y una app con React, las dos organizadas en tres capas.

## Qué necesitas

- Node 22 o superior
- pnpm (`corepack enable` lo activa)
- Docker, para PostgreSQL. Si ya tienes un PostgreSQL, apunta `DATABASE_URL` a él.

## Ponerlo en marcha

```bash
pnpm install
docker compose up -d
pnpm --filter api db:migrar
pnpm --filter api db:sembrar
pnpm dev
```

La app queda en http://localhost:5173 y la API en http://localhost:3000.

La Pollería Don Lucho abre las 24 horas, para que siempre puedas probar. La Pizzería La Esquina
abre de 12:00 a 23:00: pide fuera de ese horario y verás el error de negocio.

## Las pruebas

```bash
pnpm test               # reglas, servicios y arquitectura: sin base de datos
pnpm test:integracion   # la API completa, con PostgreSQL
pnpm tipos              # TypeScript
```

Las de integración aplican las migraciones y cargan los datos de ejemplo. No borran nada: cada prueba
usa un cliente nuevo.

## Dónde está cada cosa

```
api/src/presentacion/   rutas, validación de la forma, DTO y errores HTTP
api/src/negocio/        reglas, errores con nombre y servicios
api/src/datos/          esquema, conexión y repositorios
web/src/pantallas/      muestran
web/src/servicios/      la lógica de la app
web/src/api/            el único lugar con fetch
packages/compartido/    tipos y reglas que usan las dos
```
