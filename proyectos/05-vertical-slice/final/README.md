# Pedidos en Vertical Slice (proyecto final)

El sistema de pedidos de la ruta **Vertical Slice** de domina-arquitectura, en su versión 4. El código está ordenado
por funcionalidad: todo lo que hace falta para cancelar un pedido está en `cancelar-pedido/`.

Frente al proyecto de Onion desaparecen el paquete `nucleo`, las interfaces de repositorio y los DTO escritos a mano.
Las reglas siguen aparte, en `dominio/`, y se prueban sin base de datos.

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

La app queda en http://localhost:5173 y la API en http://localhost:3000.

La Pollería Don Lucho abre las 24 horas, para que siempre puedas probar. La Pizzería La Esquina
abre de 12:00 a 23:00 (hora de Lima; cámbiala con `ZONA_HORARIA`).

Haz un pedido y, en su pantalla, aplica un cupón: **HOLA5** (US$ 5.00 menos desde US$ 15.00, una vez por cliente) o
**VERANO**, que ya venció. Si cancelas el pedido, recuperas el cupón.

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Dónde está cada cosa

```
api/src/funcionalidades/
  pedidos/        realizar-pedido/  cancelar-pedido/  ver-pedido/  listar-pedidos/
  cupones/        aplicar-cupon/  devolver-cupon/ (reacciona cuando se cancela un pedido)
  restaurantes/   ver-restaurantes/  cambiar-horario/  panel-del-dia/
api/src/dominio/            las reglas que usan varias rebanadas, sin librerías
api/src/infraestructura/    la base, el pipeline, los eventos, los errores HTTP, los mapas
api/src/app.ts              monta las rebanadas: una línea por cada una
web/src/funcionalidades/    los mismos nombres, en la app
web/src/pantallas/          juntan funcionalidades que no se conocen entre sí
```

Cada rebanada tiene la profundidad que necesita: `cambiar-horario` es una regla y una consulta en un archivo;
`realizar-pedido` se reparte en cuatro y usa el dominio.

La app no tiene ningún tipo de la API escrito a mano: los deduce de las rutas con el cliente de Hono.

El horario y el panel del restaurante no tienen pantalla. Puedes probarlos con el identificador de un restaurante,
que sale de `GET /api/restaurantes`:

```bash
curl "http://localhost:3000/api/mi-restaurante/panel?dia=2027-01-10" -H "x-restaurante-id: <id>"
```

## Las pruebas

```bash
pnpm test               # el dominio, el pipeline, la app y las reglas entre rebanadas: sin base
pnpm test:integracion   # cada rebanada, desde su endpoint hasta PostgreSQL
pnpm tipos              # TypeScript
```

`pnpm test:arquitectura` comprueba con dependency-cruiser que ninguna rebanada importe a otra.
