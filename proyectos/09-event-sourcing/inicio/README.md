# Pedidos con Event Sourcing (punto de partida)

Todo el sistema de CQRS ya funciona, salvo Pagos: tiene su tabla de eventos y sus decisiones para cobrar, pero no sabe guardar ni
recordar. Se puede pedir y aceptar; al pagar, falla.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Abre http://localhost:5173 (cliente), http://localhost:5174 (panel), http://localhost:5175 (cocina) y http://localhost:5176 (soporte).

## Qué vas a escribir

Busca `porEscribir` y `Falta` en `api/src/modulos/pagos/interno/`, en este orden:

1. **Recordar**, en `dominio/pago.ts`: `aplicar` convierte la historia en un estado.
2. **Decidir**, en el mismo archivo: `solicitarReembolso` y `devolverTodo`. Las de cobrar ya están, como ejemplo.
3. **Guardar**, en `infraestructura/almacen-postgres.ts`: agregar al final, si nadie escribió antes.
4. **Unirlo**, en `infraestructura/repositorio-de-pagos.ts`: leer, reconstruir, decidir y agregar.
5. **Leer el pasado**, en `infraestructura/upcasters.ts`: los `PagoCapturado` antiguos no tienen moneda ni comisión.
6. **Avisar a los demás**, en `seguidores.ts`: qué eventos salen, y con qué nombre.
7. **Mostrar lo pendiente**, en `lectura/proyecciones.ts`.

Cuando no quede ningún `porEscribir`, borra `api/src/compartido/dominio/por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/api test pago         # pasos 1 y 2, sin base
pnpm --filter @pedidos/api test upcasters    # paso 5
pnpm test:integracion                        # el resto, con PostgreSQL
pnpm test:arquitectura                       # las fronteras
```

Si te trabas, compara con el proyecto final.
