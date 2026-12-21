# Pedidos con Event Sourcing (proyecto final)

El sistema de pedidos de la ruta **Event Sourcing** de domina-arquitectura, en su versión 8. Parte de CQRS y cambia un solo módulo:
**Pagos** ya no guarda cómo está cada pago, sino todo lo que le pasó. Los demás siguen con su estado en tablas, a propósito.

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
- **El panel de soporte:** http://localhost:5176 (con `?agente=Inés` cambias quién atiende)

Empieza por el panel de soporte. Ya hay un pago antiguo: ábrelo y lee su historia. Después haz un pedido, acéptalo, págalo y devuelve
una parte desde soporte.

Cosas para probar:

- Devuelve un monto que termine en 13 centavos, como `1.13`. La pasarela simulada lo rechaza, y el fallo queda en la historia.
- Pide devolver más de lo que queda.
- Entra a la base e intenta `delete from pagos.eventos`. No te deja.
- Pregunta algo que nadie había previsto: por qué se devuelve el dinero.

```bash
pnpm --filter @pedidos/api motivos
```

Si el puerto 5432 ya está ocupado (por un PostgreSQL instalado en tu equipo), cambia el puerto en
`docker-compose.yml`, por ejemplo `'5442:5432'`, y usa `DATABASE_URL=postgres://pedidos:pedidos@localhost:5442/pedidos`.

## Cómo se guarda un pago

```
 comando ─► repositorio ─► lee la historia ─► Pago.desde(eventos) ─► decide ─► agrega eventos
                                                                                   │
                                                                                   ▼
                                                                     pagos.eventos (solo se agrega)
                                                                      │            │            │
                                                                      ▼            ▼            ▼
                                                                pasarela      publicador      vistas
                                                              (cobrar y     (a los demás    (la lista y los
                                                               devolver)       módulos)       pendientes)
```

- **`dominio/pago.ts`:** las decisiones devuelven eventos y `aplicar` es la única que cambia el estado.
- **`infraestructura/almacen-postgres.ts`:** una tabla con dos garantías. La restricción (flujo, versión) deja entrar a uno solo cuando
  dos escriben a la vez, y un disparador impide cambiar o borrar.
- **`infraestructura/upcasters.ts`:** lleva los eventos antiguos a la forma de hoy, al leerlos.
- **`seguidores.ts`:** lo que sale de la base. Primero se guarda la decisión y después se llama a la pasarela, con una clave que no
  cambia si hay que repetir.
- **`lectura/`:** las vistas de soporte. Se pueden borrar y rehacer con `pnpm --filter @pedidos/api reconstruir`.

Por fuera nada cambió: Pedidos sigue llamando a `cobrar`, y los demás reciben `PagoConfirmado` como antes.

## Llevarse un caso real a las pruebas

```bash
pnpm --filter @pedidos/api exportar-flujo <id del pago>
```

Guarda la historia en `dominio/casos/`, sin nombres, motivos ni referencias. Desde ahí la lee `casos.test.ts`.

## Los comandos

```bash
pnpm test               # las reglas del pago, los upcasters y las apps, sin base
pnpm test:arquitectura  # las fronteras
pnpm test:integracion   # el almacén, los reembolsos y el recorrido, con PostgreSQL
pnpm tipos              # TypeScript
```

Empieza a leer por `api/src/modulos/pagos/interno/dominio/pago.test.ts`.
