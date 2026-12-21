# Las pantallas por dentro (proyecto final)

El frontend del sistema de pedidos, de la ruta **Frontend** de domina-arquitectura, en su versión 13. Son dos aplicaciones: la del cliente, organizada con
Feature-Sliced Design y con un backend propio, y el panel del restaurante, dividido en partes que se publican por separado.

## Qué necesitas

- Node 22.18 o superior
- pnpm (`corepack enable` lo activa)

Nada más: los servicios son de mentira y viven en memoria. Al reiniciarlos, todo empieza de cero.

## Ponerlo en marcha

```bash
pnpm install
pnpm dev
```

- **La app del cliente:** http://localhost:5173
- **El panel del restaurante:** http://localhost:5174
- `pnpm patrones` abre http://localhost:5180: el mismo carrito con MVC, MVP, MVVM, Flux y Redux.

Abre la app y el panel, uno al lado del otro. Haz un pedido, y prepáralo y entrégalo desde el panel.

### Cosas para probar

- Agrega algo al carrito y recarga la página. Sigue ahí, con los precios de ahora.
- Filtra por categoría y copia la dirección en otra pestaña: se ve lo mismo.
- Con el carrito abierto, cambia un precio desde el panel y paga. La app no cobra: avisa.
- Los cupones son `HOLA5` (US$ 5.00 menos) y `DIEZ` (10 %).
- Tumba Reparto y recarga un pedido. La pantalla sale igual, sin la hora de llegada:
  `curl -X POST localhost:4003/ensayo -H "content-type: application/json" -d '{"caido":true}'`
- Detén solo la parte del menú y recarga el panel. Las otras siguen, y esa se puede reintentar.

`pnpm publicado` compila todo y lo sirve como en producción.

## Las piezas

```
 app-cliente ──► bff-app ──┬─► Menú
   (FSD)      una llamada  ├─► Pedidos       servicios/
             por pantalla  └─► Reparto
                                  ▲
 panel/contenedor ────────────────┘
   carga al abrir:  panel/pedidos · panel/menu · panel/repartidores
```

- **`app-cliente/src/`:** `app`, `pages`, `widgets`, `features`, `entities` y `shared`. Se importa solo hacia abajo.
- **`bff-app/`:** arma la respuesta exacta de cada pantalla. Sin reglas del negocio.
- **`panel/`:** cada parte publica un `entrada.js`. El contenedor las encuentra por su dirección, y no las tiene como dependencia.
- **`packages/ui/`:** el design system, que usan las dos aplicaciones.
- **`packages/contratos-app/` y `packages/contrato-panel/`:** lo que se prometen el BFF y la app, y el contenedor y sus partes.
- **`patrones/`:** los patrones clásicos, sin ningún framework.

**Lo que cuesta dividir el panel:** cada parte trae su copia de React. Míralo con `pnpm build`: son entre 77 y 102 kB comprimidos por parte. Module Federation permite
compartirla, a cambio de coordinar las versiones. Con un solo equipo, lo más sano sería no dividirlo.

## Los comandos

```bash
pnpm test               # reglas, pantallas y BFF; y las fronteras
pnpm test:arquitectura  # Steiger cuida las capas de la app; dependency-cruiser, lo demás
pnpm tipos              # TypeScript
```

Empieza a leer por `app-cliente/src/widgets/resumen-del-pedido/`: ahí se juntan tres acciones que no se conocen.
