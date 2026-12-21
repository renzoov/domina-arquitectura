# Las pantallas por dentro (punto de partida)

Las carpetas, los contratos y los servicios ya están. Falta la lógica: las cuentas del carrito, lo que arma el BFF, y que una parte del panel
pueda fallar sin llevarse a las demás.

## Ponerlo en marcha

Necesitas Node 22.18 o superior y pnpm (`corepack enable` lo activa). No hace falta ninguna base de datos.

```bash
pnpm install
pnpm dev
```

La app del cliente está en http://localhost:5173 y el panel del restaurante en http://localhost:5174. Al principio se ven, y casi nada responde.

## Qué vas a escribir

Busca `Falta:`, en este orden:

1. **Los patrones**, en `patrones/src/mvp.ts` y `patrones/src/flux.ts`. `pnpm patrones` los muestra al lado de los otros tres.
2. **Las cuentas del carrito**, en `app-cliente/src/entities/carrito/model/reglas.ts`: funciones puras, sin React.
3. **El store**, en `store.ts`, al lado: qué pasa al agregar algo de otro restaurante.
4. **Componer**, en `app-cliente/src/widgets/lista-de-platos/`: la tarjeta no conoce el botón.
5. **El BFF**, en `bff-app/src/pantallas/seguimiento.ts`: dos servicios, una respuesta, y qué hacer si uno no contesta.
6. **En vivo**, en `app-cliente/src/features/seguimiento/model/useSeguimiento.ts`: abrir, escuchar, avisar si se corta y **cerrar**.
7. **El panel**, en `packages/contrato-panel/src/index.ts` y `panel/contenedor/src/Parte.tsx`: eventos que se comprueban, y partes que fallan solas.

## Cómo saber si vas bien

Las pruebas ya están escritas. Al principio muchas fallan, y van pasando a medida que avanzas:

```bash
pnpm --filter patrones test                    # paso 1
pnpm --filter app-cliente test                 # pasos 2, 3, 4 y 6
pnpm --filter bff-app test                     # paso 5
pnpm --filter @pedidos/contrato-panel --filter panel-contenedor --filter panel-repartidores test     # paso 7
pnpm test:arquitectura                         # nadie importa hacia arriba, ni de lado
```

Si te trabas, compara con el proyecto final.
