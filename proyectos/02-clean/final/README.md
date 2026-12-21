# Pedidos en Clean (proyecto final)

El sistema de pedidos de la ruta **Clean Architecture** de domina-arquitectura. Hace lo mismo que el de
N-capas, pero organizado alrededor de un núcleo que no conoce a nadie: las dependencias apuntan hacia adentro.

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
abre de 12:00 a 23:00 (hora de Lima; cámbiala con `ZONA_HORARIA`): pide fuera de ese horario y verás el error de negocio.

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Las pruebas

```bash
pnpm test               # dominio, casos de uso, adaptadores HTTP y la regla de dependencias: sin base
pnpm test:integracion   # el repositorio de PostgreSQL y la API completa
pnpm tipos              # TypeScript
```

Las de integración aplican las migraciones y cargan los datos de ejemplo. Las del repositorio corren
dentro de una transacción que se deshace al terminar; las de la API usan un cliente nuevo cada vez.

## Dónde está cada cosa

```
api/src/dominio/          entidades, value objects y errores del negocio: no importan nada de afuera
api/src/aplicacion/       casos de uso y los puertos que necesitan
api/src/adaptadores/      http/ (Express), postgres/ (Drizzle), reloj/, ids/, notificaciones/, configuración
api/src/main.ts           crea los adaptadores y los conecta con los casos de uso
api/pruebas/              constructores, dobles en memoria, el contrato del repositorio e integración
web/src/nucleo/           el carrito, los casos de uso de la app y sus puertos: TypeScript puro
web/src/adaptadores/      la API por HTTP y el carrito guardado en el navegador
web/src/pantallas/        React como adaptador de entrada
web/src/seguimiento/      la pantalla de seguimiento con su presentador
web/src/main.tsx          la composición de la app
packages/compartido/      el contrato HTTP (tipos) y el formato de montos y horas
```

La regla de dependencias no es una promesa: `pnpm test:arquitectura` la comprueba con
dependency-cruiser en la API (`api/.dependency-cruiser.cjs`) y en la app (`web/.dependency-cruiser.cjs`).
