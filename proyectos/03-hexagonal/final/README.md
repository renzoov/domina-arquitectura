# Pedidos en Hexagonal (proyecto final)

El sistema de pedidos de la ruta **Hexagonal** de domina-arquitectura. Es el proyecto de Clean con la frontera
a la vista: qué ofrece la aplicación (puertos de entrada), qué necesita (puertos de salida) y varios adaptadores
para cada uno. Además de pedir y cancelar, ahora cobra y estima cuándo llega el pedido.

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

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Cambiar un adaptador en vivo

La API tiene dos servidores, con las mismas rutas y detrás del mismo puerto. Hono es el de siempre; para usar Express,
define `SERVIDOR=express` antes de `pnpm dev`. Mira http://localhost:3000/salud para saber cuál responde.

```bash
SERVIDOR=express pnpm dev              # macOS, Linux o Git Bash
$env:SERVIDOR='express'; pnpm dev      # PowerShell
```

Y hay otra puerta, la línea de comandos. Cancela con las mismas reglas y los mismos avisos que la web:

```bash
pnpm --filter api pedidos cancelar <pedidoId> --cliente <clienteId>
```

El número del pedido está en la dirección de su pantalla, y el del cliente, en el navegador
(herramientas de desarrollo › almacenamiento local › `pedidos:cliente`).

## Elegir los demás adaptadores

Se eligen con variables de entorno, en `api/src/arranque/`:

| Puerto | Por defecto | Para usar el real |
| --- | --- | --- |
| `Cobrador` | simulado, siempre aprueba | `PAGOS=real`, `PAGOS_URL`, `PAGOS_CLAVE` |
| `EstimadorDeEntrega` | por distancia en línea recta | `MAPAS=real`, `MAPAS_URL`, `MAPAS_CLAVE` |
| `Notificador` | por consola | `ENTORNO=produccion`, `SMTP_URL`, `AVISOS_CORREO`, `PUSH_URL`, `PUSH_CLAVE` |

Con `ENTORNO=produccion`, la API se niega a arrancar si el cobrador es simulado. Los adaptadores de la pasarela,
los mapas y el push hablan con una API genérica: para un proveedor de verdad, cambia solo su archivo.

## Las pruebas

```bash
pnpm test               # la aplicación por sus puertos, los adaptadores y las reglas: sin base
pnpm test:integracion   # el repositorio de PostgreSQL y la API completa
pnpm tipos              # TypeScript
```

## Dónde está cada cosa

```
api/src/aplicacion/
  dominio/                entidades, value objects y errores
  casos-de-uso/           realizar, cancelar y ver un pedido
  puertos/entrada/        lo que la aplicación ofrece
  puertos/salida/         lo que la aplicación necesita
api/src/adaptadores/
  conductores/            http/ (Express y Hono) y cli/: usan los puertos de entrada
  conducidos/             postgres/, memoria/, pagos/, avisos/, mapas/, reloj/, ids/: cumplen los de salida
api/src/arranque/         elige los adaptadores y arma la aplicación, para el servidor y para la CLI
api/pruebas/              un actor más: preparar.ts arma la aplicación con dobles
web/src/aplicacion/       el carrito, los casos de uso de la app y sus puertos: TypeScript puro
web/src/adaptadores/      la API por HTTP y el carrito guardado en el navegador
packages/compartido/      el contrato HTTP (tipos) y el formato de montos y horas
```

`pnpm test:arquitectura` comprueba con dependency-cruiser que la aplicación no importe adaptadores ni librerías,
y que los adaptadores no se conozcan entre ellos (`api/.dependency-cruiser.cjs`).
