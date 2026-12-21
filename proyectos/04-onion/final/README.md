# Pedidos en Onion (proyecto final)

El sistema de pedidos de la ruta **Onion** de domina-arquitectura, en su versión 3. El núcleo es un paquete aparte,
sin una sola dependencia, con tres anillos: modelo, servicios de dominio y servicios de aplicación. Todo lo demás
(PostgreSQL, Hono, los mapas, la línea de comandos) está en el borde.

Lo nuevo son dos reglas que no pertenecen a una sola entidad: el **costo de envío** y los **cupones**.
El cobro del proyecto de Hexagonal se deja fuera, para que lo nuevo se vea mejor.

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
abre de 12:00 a 23:00 (hora de Lima; cámbiala con `ZONA_HORARIA`).

Prueba los cupones **HOLA5** (US$ 5.00 menos desde US$ 15.00, una vez por cliente) y **VERANO**, que ya venció.

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Las reglas del precio

- El envío cuesta la tarifa por kilómetro del restaurante, con un mínimo de US$ 2.00. Es gratis desde US$ 30.00.
- Un cupón tiene vigencia, un monto mínimo y se usa una vez por cliente.

La app muestra un envío **estimado** y, al aplicar un cupón, el precio que responde la API. La API siempre calcula
el suyo: nunca acepta un total que mande la app. Si cancelas un pedido, el cupón no se devuelve.

La distancia se mide en línea recta. Para usar una API de mapas, define `MAPAS_URL` y `MAPAS_CLAVE`: el adaptador
habla con una API genérica, y para un proveedor de verdad cambias solo `distancias-por-mapas.ts`.

## Las pruebas

```bash
pnpm test               # el núcleo, el borde sin base, la app y las reglas por anillo
pnpm test:integracion   # los repositorios y la API completa, contra PostgreSQL
pnpm tipos              # TypeScript
```

## Dónde está cada cosa

```
packages/nucleo/              @pedidos/nucleo: sin dependencias
  src/dominio/modelo/         anillo 1: Pedido, Cupon, Dinero, Ubicacion…
  src/dominio/servicios/      anillo 2: envío, cupones y hora de llegada
  src/aplicacion/             anillo 3: los servicios de aplicación y sus interfaces
  src/index.ts                el contrato: lo que el borde puede usar
  pruebas/                    puras y con dobles; el contrato de los repositorios
packages/compartido/          el contrato HTTP y el formato de montos y horas
api/src/                      el borde
  interfaz/                   rutas de Hono, traducción de errores y línea de comandos
  infraestructura/            repositorios con Drizzle, mapas, reloj, avisos
  componer.ts                 la raíz de composición: el único que conoce todos los anillos
web/src/nucleo/               los anillos de la app: carrito, estimador de envío y casos de uso
web/src/borde/                React, fetch y localStorage
```

`pnpm test:arquitectura` comprueba las reglas por anillo con dependency-cruiser (`.dependency-cruiser.cjs`).
