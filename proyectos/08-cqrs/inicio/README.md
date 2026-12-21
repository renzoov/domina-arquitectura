# Pedidos con CQRS (punto de partida)

El monolito modular ya funciona: se puede pedir, aceptar y cobrar. Pero ni el cliente ni la cocina ven lo que pasa, porque faltan la
comanda y las dos pantallas.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker para PostgreSQL.

```bash
pnpm install
docker compose up -d
pnpm --filter @pedidos/api db:migrar
pnpm --filter @pedidos/api db:sembrar
pnpm dev
```

Abre http://localhost:5173 (cliente; al pedir verás «No encontramos ese pedido»), http://localhost:5174 (panel) y http://localhost:5175 (cocina, vacía por ahora).

## Qué vas a escribir

Busca `porEscribir` y `Falta`, en este orden:

1. **La comanda**, en `modulos/cocina/interno/dominio/comanda.ts`: los comandos deciden aquí.
2. **La proyección**, en `compartido/infraestructura/proyecciones.ts`: leer desde donde se quedó.
3. **La pantalla de la cocina**, en `modulos/cocina/interno/lectura/proyeccion-pantalla.ts`.
4. **El seguimiento**, en `modulos/pedidos/interno/lectura/proyeccion-seguimiento.ts`: los mismos eventos, otra forma.
5. **Leer lo que acabas de escribir**, en `modulos/pedidos/interno/lectura/consultas.ts`.
6. **Reconstruir**, otra vez en `proyecciones.ts`.
7. **La app de la cocina**, en `app-cocina/src/lectura/`: abrir el canal primero y pedir la lista después.

Cuando no quede ningún `porEscribir`, borra `api/src/compartido/dominio/por-escribir.ts`.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/api test comanda      # la comanda, sin base
pnpm --filter app-cocina test                # cómo se juntan las filas
pnpm test:integracion                        # las proyecciones y el recorrido, con PostgreSQL
pnpm test:arquitectura                       # ¿un lado miró al otro?
```

Si te trabas, compara con el proyecto final.
