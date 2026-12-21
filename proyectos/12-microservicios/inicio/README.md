# Pedidos en microservicios (punto de partida)

Los servicios ya están separados, cada uno con su base. Lo que falta es lo que la red obliga a escribir: qué pasa cuando alguien no contesta,
quién puede llamar a quién, y cómo se ve una pantalla que necesita datos de tres lugares.

## Ponerlo en marcha

Necesitas Node 22 o superior, pnpm (`corepack enable` lo activa) y Docker.

```bash
pnpm install
docker compose up -d db
pnpm dev:sin-broker
```

Con eso corren todos los servicios en un proceso, cada uno en su puerto, y las cinco apps: 5173 (cliente), 5174 (restaurante), 5175 (cocina),
5176 (soporte) y 5177 (reparto). Para levantarlos separados, con RabbitMQ y el gateway: `pnpm completo`.

## Qué vas a escribir

Busca `Falta:`, en este orden:

1. **Quién puede pasar**, en `packages/plataforma/src/identidad.ts`: comprobar el pase de quien llama.
2. **La puerta de Pagos**, en `servicios/pagos/src/rutas-internas.ts`: recibir el cobro que antes era una función.
3. **La llamada**, en `monolito/src/modulos/pedidos/interno/infraestructura/cobrador-http.ts`: con límite de tiempo, reintento e interruptor.
4. **Lo que cuentan los demás**, en `monolito/src/compartido/infraestructura/lo-de-afuera.ts`: una copia local, para no preguntar.
5. **Una pantalla, tres servicios**, en `servicios/bff-soporte/src/aplicacion.ts` y el mamparo de `packages/plataforma/src/reintentar.ts`.
6. **Sin señal**, en `app-repartidor/src/cola.ts` y `servicios/reparto/src/entregas.ts`: guardar, enviar después, y tolerar que llegue dos veces.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter @pedidos/plataforma test           # pasos 1 y 5
pnpm --filter @pedidos/pagos test:integracion    # paso 2: aquí está el contrato que espera Pedidos
pnpm --filter @pedidos/monolito test cobrador    # paso 3: el mismo contrato, del otro lado
pnpm --filter @pedidos/sistema test:integracion  # paso 4, y todo junto
pnpm --filter @pedidos/bff-soporte test          # paso 5
pnpm --filter app-repartidor test                # paso 6
pnpm test:arquitectura                           # un servicio no importa a otro
```

Al terminar, `pnpm completo` y en otra terminal `pnpm ensayo:apagar-pagos`: apaga un servicio mientras hay pedidos, y no se debería perder ninguno.

Si te trabas, compara con el proyecto final.
