<p align="center">
  <img src="public/favicon.svg" alt="" width="72" height="72" />
</p>

<h1 align="center">domina-arquitectura</h1>

<p align="center">
  <b>Aprende arquitectura de software construyendo.</b><br />
  El mismo sistema de pedidos de comida, rehecho en N-capas, Clean, Hexagonal, DDD, monolito modular, eventos y microservicios.<br />
  Curso gratis, en español.
</p>

<p align="center">
  <a href="https://domina-arquitectura.pages.dev">domina-arquitectura.pages.dev</a> ·
  <a href="#los-14-temas">Temas</a> ·
  <a href="#los-proyectos-para-descargar">Proyectos</a> ·
  <a href="#trabajar-en-el-sitio">Trabajar en el sitio</a> ·
  <a href="https://github.com/renzoov/domina-arquitectura/issues/new/choose">Reportar un error</a>
</p>

<p align="center"><img src="docs/capturas/01-portada.png" alt="Portada: «Dibuja el sistema entre todos», con la animación del sistema que pasa de espagueti a capas, módulos y microservicios" /></p>

## Qué es

domina-arquitectura enseña **a diseñar sistemas**, no solo clases. Construyes una plataforma de pedidos de comida, con clientes, restaurantes, cocina, repartidores y pagos, y la rehaces una y otra vez. En cada arquitectura ves qué duele y por qué existe la siguiente.

- **Para quién:** para quien ya programa, en cualquier lenguaje. No hace falta haber visto patrones de diseño antes.
- **Conceptos agnósticos, código en TypeScript.** Las ideas sirven en cualquier lenguaje. El código es real: sale de los proyectos y compila.
- **Todo es un _trade-off_.** Cada tema explica qué ganas, qué cuesta y, sobre todo, **cuándo no usar** esa arquitectura.
- **Hecho para entender, no para memorizar.** Cada lección tiene diagramas interactivos, preguntas para ponerte a prueba y el código del proyecto.

Es parte de la familia **domina-\***: domina-csharp enseña el lenguaje, domina-patrones el diseño de clases y domina-arquitectura el diseño de sistemas.

## Los 14 temas

Una escalera de 13 temas, más un ramal de frontend. Cada uno es una versión nueva del mismo sistema.

| # | Tema | Versión del sistema | Secciones | Lecciones | El proyecto usa |
| ---: | --- | :---: | ---: | ---: | --- |
| 01 | Fundamentos y N-capas | v1 | 8 | 56 | Node · Express · Drizzle · PostgreSQL · React · Vite |
| 02 | Clean Architecture | v1 | 9 | 61 | Node · Express · Drizzle · PostgreSQL · React · Vite |
| 03 | Hexagonal: puertos y adaptadores | v2 | 6 | 35 | Node · Express y Hono · Drizzle · PostgreSQL · React |
| 04 | Onion | v3 | 5 | 27 | Node · Hono · Drizzle · PostgreSQL · React |
| 05 | Vertical Slice | v4 | 7 | 38 | Node · Hono · Drizzle · PostgreSQL · React |
| 06 | Domain-Driven Design | v5 | 12 | 71 | Node · Hono · Drizzle · PostgreSQL · React |
| 07 | Monolito modular | v6 | 8 | 44 | Node · Hono · Drizzle · PostgreSQL · React |
| 08 | CQRS | v7 | 5 | 27 | Node · Hono · Drizzle · PostgreSQL · React |
| 09 | Event Sourcing | v7 | 6 | 32 | Node · Hono · Drizzle · PostgreSQL · React |
| 10 | Arquitectura orientada a eventos | v7 | 6 | 34 | Node · Hono · PostgreSQL · RabbitMQ · React |
| 11 | Escalabilidad y alta disponibilidad | v8 | 9 | 56 | PostgreSQL con réplica · RabbitMQ · Valkey · nginx · k6 · Prometheus |
| 12 | Microservicios | v9 | 11 | 59 | Node · Hono · PostgreSQL · RabbitMQ · nginx · Docker |
| 13 | Pruebas de arquitectura y evolución | cierre | 4 | 21 | dependency-cruiser · ESLint · Vitest · PostgreSQL |
| F | Arquitectura frontend (ramal) | — | 6 | 31 | React · Zustand · TanStack Query · Hono · Vite · Steiger |
| | **Total** | | **102** | **592** | |

Cada tema sigue el mismo molde, adaptado a cada caso: el problema y el origen, los principios, la anatomía, cómo fluye una petición, la construcción paso a paso, la infraestructura, las pruebas, y los errores, las variantes y cuándo no usarla.

<p align="center"><img src="docs/capturas/02-tema.png" alt="Página del tema Clean: sus 9 secciones, el progreso en la barra lateral y los dos botones de descarga del proyecto" /></p>

## Cómo es una lección

Todas las lecciones tienen las mismas partes, en el mismo orden:

1. **El problema:** una situación concreta del sistema de pedidos que duele.
2. **La idea:** el concepto, con al menos un diagrama.
3. **En el código:** el fragmento del proyecto real o, cuando toca, un contraejemplo.
4. **En el frontend:** un recuadro, cuando la idea también aplica allí.
5. **Ojo con esto:** los errores comunes y los malentendidos.
6. **En resumen:** de 3 a 5 ideas clave.
7. **Ponte a prueba:** preguntas con alternativas, fijas a la derecha en pantallas anchas.

<p align="center"><img src="docs/capturas/03-leccion.png" alt="Lección «Caso de uso: realizar un pedido», con el temario a la izquierda, el texto al centro y el cuadro «Ponte a prueba» a la derecha" /></p>

### Diagramas que se mueven

Los diagramas son SVG hechos a mano como componentes de Astro, con el mismo lenguaje visual en todo el sitio. Los recorridos se reproducen paso a paso: puedes tocar cualquier paso, pausar o avanzar. Con «reducir movimiento» activado, cada paso aparece sin animación.

<p align="center"><img src="docs/capturas/04-diagrama.png" alt="Recorrido animado de un caso de uso: a la izquierda los ocho pasos, a la derecha el diagrama con el paso actual resaltado y los botones de reproducir" /></p>

### Código que existe de verdad

El código de las lecciones **no se copia a mano**: se extrae del proyecto de cada tema al compilar, por regiones marcadas en comentarios. Así una lección nunca muestra algo que no compila o que ya cambió.

```ts
// En el proyecto: api/src/aplicacion/realizar-pedido.ts
// #region realizar-pedido
export class RealizarPedido { /* … */ }
// #endregion realizar-pedido
```

```mdx
{/* En la lección */}
<CodigoProyecto proyecto="02-clean/final" archivo="api/src/aplicacion/realizar-pedido.ts" region="realizar-pedido" />
```

<p align="center"><img src="docs/capturas/05-codigo.png" alt="Sección «En el código» con el caso de uso RealizarPedido y su prueba, extraídos del proyecto" /></p>

## Para consultar y para seguir

| | |
| --- | --- |
| **Glosario bilingüe:** 104 términos, con su nombre en inglés y la lección donde se explican. La primera vez que un término aparece en una lección, se enlaza solo. | **Buscador:** busca en el texto y el código de las 592 lecciones, con filtro por tema. Funciona sin servidor, con [Pagefind](https://pagefind.app). |
| <img src="docs/capturas/06-glosario.png" alt="Glosario con buscador y letras" /> | <img src="docs/capturas/09-buscador.png" alt="Resultados de buscar «cancelar un pedido»" /> |
| **Mi progreso:** marca cada lección como estudiada y mira cuánto llevas por tema y por sección. Se guarda en el navegador, sin cuenta, y se puede exportar e importar. | **Proyectos:** las descargas de los 14 temas en un solo lugar, con lo que falta en cada punto de partida. |
| <img src="docs/capturas/07-progreso.png" alt="Mi progreso: 87 de 592 lecciones, con el avance de cada tema" /> | <img src="docs/capturas/08-proyectos.png" alt="Página Proyectos con los botones Punto de partida y Proyecto final" /> |

## Los proyectos para descargar

Cada tema construye el sistema con su arquitectura, y ofrece **dos .zip**:

- **Punto de partida:** la estructura y las pruebas ya escritas, con la parte del tema por hacer. Las pruebas empiezan en rojo.
- **Proyecto final:** todo resuelto y en verde, para comparar.

Viven en [`proyectos/`](proyectos), una carpeta por tema:

```
proyectos/02-clean/
├── final/     el proyecto completo
└── inicio/    solo los archivos que cambian respecto del final
```

El punto de partida es `final/` con `inicio/` encima. Así las dos versiones no se separan cuando el proyecto cambia. Los .zip los arma [`herramientas/proyectos.mjs`](herramientas/proyectos.mjs) al compilar el sitio.

Cada proyecto es un monorepo de pnpm, con su propio README que explica cómo arrancarlo y qué probar. Casi todos usan Docker para PostgreSQL y RabbitMQ; el de frontend no lo necesita.

| La app del cliente (Feature-Sliced Design) | El pedido, en vivo | El panel, hecho de micro-frontends |
| :---: | :---: | :---: |
| <img src="docs/capturas/10-app-menu.png" alt="Menú de la pollería con el carrito" /> | <img src="docs/capturas/11-app-seguimiento.png" alt="Seguimiento del pedido" /> | <img src="docs/capturas/12-app-panel.png" alt="Panel del restaurante con pedidos, entregas y menú" /> |

<p align="center"><sub>El proyecto del ramal de frontend: la app del cliente, su BFF y el panel del restaurante dividido en partes que se cargan al ejecutar.</sub></p>

## Trabajar en el sitio

### Lo que necesitas

- **Node 22.23.4 o superior** (la versión exacta está en [`.node-version`](.node-version)).
- **npm** para el sitio. Para los proyectos, **pnpm** (`corepack enable` lo activa) y, en casi todos, Docker.

### Arrancar

```bash
npm install
npm run dev          # http://localhost:4321
```

Para dejarlo corriendo en segundo plano: `npx astro dev --background`, y después `npx astro dev status`, `logs` o `stop`.

> El buscador solo funciona en el sitio compilado: usa `npm run build` y `npm run preview`.

### Los comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Sitio en desarrollo, en `localhost:4321` |
| `npm run build` | Comprueba el temario, arma los .zip, compila el sitio en `dist/` e indexa el buscador. En Cloudflare, además, prueba los 14 proyectos |
| `npm run preview` | Sirve `dist/` como en producción |
| `npm run check` | Comprueba los tipos de las páginas, los componentes y las lecciones |
| `npm run temario` | Regenera `src/data/temario.json` desde `docs/temario.md` |
| `npm run proyectos` | Arma los .zip de los proyectos en `public/descargas/` |
| `npm run probar-proyectos` | Instala y prueba los 14 proyectos (unitarias y de arquitectura). Acepta nombres: `npm run probar-proyectos -- 02-clean 14-frontend` |
| `node herramientas/proyectos.mjs --carpeta 02-clean <destino>` | Copia el punto de partida de un proyecto a una carpeta, para probarlo como lo recibe el alumno |

### Cómo está organizado

```
domina-arquitectura/
├── docs/
│   ├── decisiones.md         todas las decisiones del curso, con su porqué
│   ├── temario.md            el temario completo: la fuente de verdad de temas, secciones y lecciones
│   ├── bocetos/              las alternativas de diseño que se evaluaron
│   └── capturas/             las imágenes de este README
├── herramientas/
│   ├── temario.mjs           docs/temario.md → src/data/temario.json
│   ├── proyectos.mjs         los .zip y los puntos de partida
│   └── probar-proyectos.mjs  las pruebas de los proyectos, en la compilación
├── proyectos/                los 14 proyectos, cada uno con final/ e inicio/
├── public/                   fuentes, íconos y descargas
└── src/
    ├── content/lecciones/    las 592 lecciones en MDX: <tema>/<sección>/<lección>.mdx
    ├── components/
    │   ├── leccion/          CodigoProyecto, PontePrueba, Ojo, Resumen, QuienLoCreo, EnElFrontend…
    │   ├── diagramas/        los diagramas de cada arquitectura y el reproductor de recorridos
    │   └── portada/          la animación de la portada y la línea de tiempo «Nadie la inventó sola»
    ├── data/                 temario, glosario, autores y proyectos
    ├── lib/                  progreso, buscador, enlaces al glosario y resaltado del código
    ├── layouts/
    └── pages/                portada, temas, lecciones, glosario, buscar, progreso y proyectos
```

Está hecho con [Astro](https://astro.build), MDX, [Expressive Code](https://expressive-code.com) para el código, GSAP para las animaciones y Pagefind para el buscador. Es un sitio estático: no hay servidor ni base de datos.

### Escribir o corregir una lección

1. Si cambia el temario (un título, una lección nueva), se edita [`docs/temario.md`](docs/temario.md) y se ejecuta `npm run temario`. La compilación falla si el JSON no está al día.
2. La lección va en `src/content/lecciones/<tema>/<sección>/<lección>.mdx`. Las preguntas de «Ponte a prueba» van en el _frontmatter_, con al menos 3 y una sola respuesta correcta en cada una.
3. El código del sistema de pedidos se muestra con `<CodigoProyecto>`, nunca escrito a mano. Si la región no existe todavía, se marca en el proyecto con `// #region nombre`.
4. Antes de subir: `npm run check` y `npm run build`.

## Cómo se comprueba

Nada se publica sin pasar por estas comprobaciones:

- **Al compilar el sitio:** el temario está al día, cada enlace del glosario apunta a una lección que existe, y cada fragmento de código existe en su proyecto.
- **En Cloudflare Pages:** antes de publicar, `npm run build` instala los 14 proyectos y ejecuta sus pruebas unitarias y de arquitectura. Si alguna falla, el sitio no se publica.
- **En GitHub Actions** ([`proyectos.yml`](.github/workflows/proyectos.yml)), en cada cambio de un proyecto, se ejecuta **todo**: las pruebas de integración contra PostgreSQL, RabbitMQ y Valkey, los ensayos de caída, una prueba de carga y la comprobación de que cada punto de partida instala y compila.

## Publicación

El sitio se publica en **Cloudflare Pages**, en `https://domina-arquitectura.pages.dev`, con estos ajustes:

| Ajuste | Valor |
| --- | --- |
| Rama | `main` |
| Orden de compilación | `npm run build` |
| Carpeta de salida | `dist` |
| Versión de Node | la de [`.node-version`](.node-version) |

Probar los 14 proyectos agrega unos minutos a cada compilación. Las cabeceras de caché de las fuentes están en [`public/_headers`](public/_headers).

## Reportar un error o sugerir algo

Cada lección tiene un enlace para reportar un error, que abre el formulario con la página ya completada. También puedes [abrir un _issue_](https://github.com/renzoov/domina-arquitectura/issues/new/choose) para un error en una lección o un ejercicio, un problema del sitio, o una sugerencia.

## Licencias

- **El código**, incluidos los proyectos para descargar: [MIT](LICENSE).
- **El contenido** (las lecciones, los diagramas, el temario y los documentos de `docs/`): [CC BY 4.0](LICENSE-CONTENIDO.md). Puedes usarlo y adaptarlo, siempre que cites la fuente.
