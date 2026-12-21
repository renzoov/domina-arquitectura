# domina-arquitectura: decisiones

Acordadas el 2026-12-14 (conversación inicial, ver [`ideas/domina-arquitectura.md`](../../ideas/domina-arquitectura.md)) y el 2026-12-15 en una sesión de preguntas y respuestas (grill-me, una pregunta a la vez). El temario irá en [`temario.md`](temario.md) cuando se analicen los libros.

Desde ahora, este documento es la referencia. El documento de `ideas/` queda como historia de cómo nació la web.

## Producto

- Web de la familia domina-*, en español, para aprender **a fondo** arquitecturas de software **mientras se construye** un sistema.
- Es el siguiente escalón de la familia: domina-csharp (el lenguaje) → domina-patrones (diseño de **clases**) → domina-arquitectura (diseño de **sistemas**). domina-net aplica las arquitecturas a alto nivel y enlaza aquí para la explicación profunda.
- **Público:** quien ya programa en **cualquier** lenguaje. No se asume que pasó por domina-patrones ni por domina-net.
- **Conceptos agnósticos del lenguaje**; el código se muestra en TypeScript (ver "Código").
- En cada arquitectura: el "por qué", **"cuándo NO usarla"**, qué gana y qué cuesta. Todo es un *trade-off*.

## Temas y mapa

- Cada arquitectura es un **tema propio** con secciones numeradas, y cada sección con 4 a 8 lecciones.
- **Escalera principal (13 temas, en orden):** Fundamentos y N-capas → Clean → Hexagonal → Onion → Vertical Slice → DDD → Monolito modular → CQRS → Event Sourcing → Orientada a eventos → Escalabilidad y alta disponibilidad → Microservicios → Pruebas de arquitectura y evolución.
- **Escalabilidad y alta disponibilidad** (agregado el 2026-12-15): tema propio **antes de Microservicios**. Trata de cómo se despliega y se opera el sistema para aguantar carga y fallas (escalar horizontalmente, balanceo, caché, réplicas, *failover*, respaldos, colas, *rate limiting*, observabilidad y pruebas de carga). Escala el monolito modular **sin** microservicios, para desarmar el mito de que hacen falta para escalar; Microservicios parte de "cuando esto ya no alcanza". Lo profundo de sistemas distribuidos (consenso, funcionamiento interno de bases de datos, diseño de sistemas al estilo de entrevistas) queda fuera.
- **Ramal opcional "Arquitectura frontend"** (más adelante): MVC / MVVM / MVP, Flux / Redux, arquitectura de componentes, Feature-Sliced Design, micro-frontends y BFF.
- **Serverless no es tema propio** (es un modelo de despliegue), pero **tiene una lección completa** en Microservicios: qué es (funciones como servicio), cómo encaja con los servicios y los eventos, su costo (arranque en frío, dependencia del proveedor, depuración), cuándo conviene y cuándo no. Además, se menciona en la ruta 1, en la sección "despliegue vs. organización del código", como otra forma de desplegar.
- **El monolito a secas no es tema propio:** aparece en la ruta 1 y al inicio de Monolito modular.
- Molde de secciones de cada tema (se adapta a cada uno): el problema y el origen · principios de base · anatomía · cómo fluye una petición · construcción paso a paso · infraestructura · pruebas · errores, variantes y cuándo no usarla.
- **Versiones:** v1 = Fundamentos y N-capas + Clean; v2 Hexagonal; v3 Onion; v4 Vertical Slice; v5 DDD; v6 Monolito modular; v7 CQRS, Event Sourcing y orientada a eventos; v8 Escalabilidad y alta disponibilidad; v9 Microservicios; al final, Pruebas de arquitectura y evolución (que también va dentro de cada tema desde la v1).

## Navegación y páginas

- **Portada con el mapa de todos los temas**, en el orden de la escalera. Los temas sin publicar aparecen como **"próximamente"**. El aspecto del mapa se decide en los bocetos.
- Dentro de un tema, una **barra lateral** con sus secciones y lecciones. Arriba: el tema actual (con un menú para cambiar de tema), el buscador y el acceso a Proyectos.
- **En la v1:** glosario bilingüe, Mi progreso (con exportar e importar), buscador (Pagefind) y Proyectos.
- **Desde la v4:** la **tabla comparativa** (complejidad, curva de aprendizaje, tamaño de equipo, proyecto ideal) y la herramienta **"¿qué arquitectura me conviene?"**.

## El sistema: plataforma de pedidos de comida

- **Un solo sistema** como hilo principal, para comparar: con el mismo problema, solo cambia la arquitectura. El sistema evoluciona con las rutas.
- **Contextos:** Menú/Restaurantes · Pedidos · Pagos · Cocina · Reparto · Notificaciones.
- **Reglas reales:** no aceptar pedidos fuera de horario, mínimo de compra, no cancelar un pedido que ya se cocina, cupones con condiciones.
- **Eventos:** `PedidoRealizado` → `PagoConfirmado` → `PedidoEnPreparacion` → `PedidoListo` → `RepartidorAsignado` → `PedidoEntregado`. Saga de compensación si falla el pago o el restaurante rechaza el pedido.
- **Qué se construye en cada ruta:**
  - Fundamentos y N-capas, Clean, Hexagonal, Onion y Vertical Slice: **solo el núcleo de Pedidos** (hacer un pedido, cancelarlo, ver su estado, listarlos).
  - DDD: modela Pedidos a fondo y dibuja el mapa de contextos.
  - Monolito modular: primera ruta con **el sistema completo**.
  - CQRS, Event Sourcing y orientada a eventos: pantalla de cocina y seguimiento en vivo, historial de pagos y la saga.
  - Escalabilidad y alta disponibilidad: el monolito modular con varias instancias, balanceador, caché, réplica de lectura y pruebas de carga de la "hora del almuerzo".
  - Microservicios: extrae servicios del monolito modular.
- **Frontend:** en la v1, solo la **app del cliente** en React, con las cuatro funciones del núcleo. En N-capas se organiza en capas; en Clean, el dominio y los casos de uso van en TypeScript puro, y React y la API son adaptadores. Las demás apps llegan con las rutas que las necesitan (la cocina con CQRS, el repartidor con eventos).
- Cada ruta tiene un recuadro **"En el frontend"** cuando aplica; si no aplica, se dice y se explica por qué.
- **Ejemplos de contraste** (CRUD de tareas, blog) para el "cuándo no": **solo dentro de las lecciones**, con el árbol de carpetas de la versión simple y la "ceremoniosa" lado a lado. Como mejora posible queda anotada su versión descargable.

## Stack de los proyectos

- **TypeScript de punta a punta**, en un monorepo con **pnpm workspaces**. Fijo para todas las rutas.
- **Backend:** Node + **Express**; en la ruta Hexagonal se cambia por **Hono** sin tocar el dominio, para mostrar en vivo qué es un adaptador.
- **Datos:** **PostgreSQL** con **Drizzle** detrás de repositorios; adaptadores en memoria para las pruebas.
- **Pruebas:** **Vitest**. Pruebas de arquitectura con **dependency-cruiser**.
- **Frontend:** **React + Vite + TypeScript**. Angular y Vue, solo como notas comparativas.
- **Eventos (más adelante):** bus en memoria (monolito modular), después **RabbitMQ**, con Outbox en PostgreSQL. Event Sourcing con una tabla de eventos en PostgreSQL.
- Tiempo real (cuando llegue): WebSockets o *Server-Sent Events*.
- **Escalabilidad (v8, orientativo):** caché con **Redis o Valkey** (por decidir: Redis cambió de licencia en 2024 y Valkey es el *fork* abierto), un balanceador (nginx o Caddy), una réplica de lectura de PostgreSQL y pruebas de carga con **k6**.
- Todo se levanta con **Docker Compose**.
- **Más adelante:** versión en C# / ASP.NET Core de los proyectos clave, enlazando con domina-net.

## Proyectos descargables

- Viven en **este repositorio**, en `proyectos/`, con una carpeta por ruta y dentro `inicio/` y `final/` (por ejemplo, `proyectos/01-fundamentos-n-capas/final`). Cada proyecto es un monorepo con `api/` y `web/`.
- Cada ruta ofrece **dos .zip**: el **punto de partida** y el **proyecto final**. Se generan con un script **al compilar el sitio**. No se usan ramas de git.
- **Verificación:**
  - La compilación en **Cloudflare Pages** ejecuta las pruebas **unitarias y de arquitectura** de todos los proyectos, y falla si alguna no pasa. Lo hace `herramientas/probar-proyectos.mjs`, dentro de `npm run build`; en local se salta, y se ejecuta con `npm run probar-proyectos`.
  - Una **GitHub Action** levanta PostgreSQL en cada *push* y corre **todas** las pruebas, incluidas las de integración.

## Código en las lecciones

- **Solo TypeScript en la v1.** La pestaña de C# llega junto con la versión en C# de los proyectos.
- **Dominio en español** con las convenciones de TypeScript: `Pedido`, `realizarPedido()`, `PedidoRealizado`, `RepositorioDePedidos`. Lo que nadie traduce se queda en inglés: *handler*, DTO, *middleware*, *endpoint*.
- **Moneda: dólares (2026-12-16).** Los montos se guardan como enteros en centavos y se muestran como `US$ 45.90` (con punto decimal), igual en las lecciones, los proyectos y la app. Se eligió por ser neutral para toda Latinoamérica.
- **Los precios nunca vienen del cliente.** La petición trae qué platos y cuántos; el precio sale del menú del restaurante guardado en la base.
- La primera aparición de cada término enlaza al **glosario bilingüe** (por ejemplo, "agregado / *aggregate*"). Los enlaces los pone `src/lib/enlaces-glosario.ts` al compilar: las lecciones se escriben sin ellos, y los términos que en otros temas significan otra cosa («puerto», «consulta»…) llevan su regla ahí.
- **De dónde sale el código:**
  - El código del sistema de pedidos **se extrae del proyecto** al compilar, por regiones marcadas en comentarios (`// #region realizar-pedido`). La lección nunca muestra algo que no existe o no compila.
  - Los **contraejemplos** (espagueti, "Clean mal entendido", CRUD de contraste) se escriben a mano.
- Resaltado con **Expressive Code** (marcar líneas, antes y después, pestañas por archivo).
- **Sin ejecución de código en la web en la v1.** El código ejecutable está en los proyectos (`pnpm test`). Queda anotado como mejora posible para alguna lección donde ejecutar aporte de verdad.

## Lecciones

Estructura fija, siempre en este orden. Los bloques marcados con (*) son obligatorios; los demás, según la lección:

1. **El problema** (*): una situación concreta del sistema de pedidos que duele.
2. **La idea**: el concepto, con diagrama o animación.
3. **En el código**: fragmento extraído del proyecto o contraejemplo.
4. **En el frontend**: recuadro, cuando aplica.
5. **Ojo con esto**: errores comunes y malentendidos.
6. **En resumen** (*): 3 a 5 ideas clave.
7. **Ponte a prueba** (*): cuadro de preguntas **fuera del texto**, como en domina-patrones: fijo a la derecha en pantallas anchas (≥1500 px) y debajo del texto en las angostas. Una pregunta a la vez, con alternativas mezcladas; «Siguiente» se ve desde el inicio pero solo se habilita al elegir la correcta (las incorrectas se marcan y se puede seguir probando); al final, el puntaje de acertadas a la primera y «Otra vez». Las preguntas van en el frontmatter de la lección (`preguntas`, mínimo 3, una sola correcta cada una).

**TDD** (decidido el 2026-12-15): no es tema propio (es una práctica de desarrollo, no de arquitectura). Entra en dos lecciones donde la arquitectura lo hace posible: "TDD de afuera hacia adentro" (Clean, sección 8) y "TDD por los puertos: marcha alta y marcha baja" (Hexagonal, sección 6). Las pruebas a fondo quedan para una futura web **domina-pruebas** (ver `ideas/domina-pruebas.md`), a la que se enlazará con "Profundiza en…".

**Enlaces a la familia:** recuadros **"Profundiza en…"** (con el logo de la web hermana) donde la lección usa algo que otra web explica (un patrón GoF, SOLID, la inyección de dependencias → domina-patrones). La lección siempre se entiende sola.

**Fuentes:** al final de cada tema, una sección pública **"Para leer más"** con las fuentes originales (Cockburn 2005, Palermo 2008, Martin 2012, Bogard, Fowler…) y los libros recomendados por título y autor.

## Quién lo creó (decidido el 2026-12-15)

La arquitectura de software no tiene un creador: es un relevo de muchas personas. Se muestra en tres niveles, como una mezcla de domina-web y domina-patrones:

1. **Portada de la web: "Nadie la inventó sola".** Línea de tiempo de hitos (de Conway, 1968, a Cockburn, 2024), cada uno enlazado a su lección.
2. **Portada de cada tema: "Quién la creó".** Los autores principales destacados (por ejemplo, Robert C. Martin en Clean) y debajo quienes también contribuyeron (Jacobson, Cockburn, Palermo…), como `Origenes.astro` de domina-patrones.
3. **Bajo el título de la lección**, cuando el concepto tiene autor: una franja con año, quién lo propuso ("Formulado por", "Idea de"…), una nota corta con la obra y **la fuente enlazada**, como `QuienLoCreo.astro` de domina-web.

Reglas:
- **Cada atribución se verifica con una fuente** al escribir la lección. Si las fuentes discrepan en una fecha, se dice.
- **Si no hay un creador claro** (por ejemplo, N-capas), la franja lo dice. Nunca se inventa uno.
- Los datos viven en **un solo archivo**, `src/data/autores.ts` (personas, obras, fuentes), del que salen la portada, los temas y las lecciones.
- El diseño de las tres piezas entra en los bocetos, con alternativas.

## Ejercicios

- **Elige la respuesta:** cuadro de preguntas con alternativas en cada lección.
- **¿Dónde va este código?:** arrastrar un fragmento a la capa o al módulo correcto.
- **Detecta la dependencia prohibida:** encontrar la flecha o el *import* que rompe la regla de dependencias.
- **Elige el *trade-off*:** un escenario (equipo, plazo, dominio) y elegir una opción; la respuesta explica qué se gana y qué se pierde con cada una.
- **Autoevaluación** al cerrar cada sección: 4 preguntas, una sola oportunidad, puntaje y enlaces a las lecciones que conviene repasar.
- **Reto** práctico al final de cada sección, sobre el proyecto de pedidos.

## Diagramas y animaciones

- **Un mismo lenguaje visual en toda la web, basado en C4** (que se enseña en la ruta 1): las mismas formas para sistema, contenedor y componente, y flechas distintas para "depende de" y "envía datos a".
- Diagramas en **SVG hecho a mano como componentes Astro** (no imágenes exportadas ni Mermaid).
- Animaciones con **GSAP y línea de tiempo**, con controles para **reproducir, pausar y avanzar paso a paso**. Solo donde una animación explica más que un diagrama fijo.
- **Estilos elegidos (2026-12-16)**, sobre los bocetos de `docs/bocetos/diagramas/`:
  - **Círculos de Clean: A.** Anillos de color con el nombre sobre el arco, flechas hacia adentro y, al lado, qué va en cada anillo con ejemplos del sistema de pedidos. Colores fijos: entidades naranja, casos de uso lima, adaptadores azul, frameworks rosa.
  - **Capas de N-capas: A.** Bandas apiladas que terminan en PostgreSQL, flechas que bajan y los archivos del proyecto al lado. Colores fijos: presentación azul, negocio lima, datos rosa, base de datos amarillo.
  - **Reproductor de animaciones: B.** Lista de pasos a la izquierda (se puede tocar cualquiera y se lee como resumen), diagrama a la derecha y botones de anterior, reproducir/pausar y siguiente. Con «reducir movimiento» cada paso aparece sin transición.
  - **Toda lección lleva al menos un diagrama en «La idea».**
- **Animación central:** el mismo sistema evolucionando (espagueti → capas → módulos → microservicios), mostrando qué gana y qué cuesta cada paso.

## Diseño

- **Solo modo oscuro.** No hay modo claro ni botón para cambiar.
- Proceso en tres pasos, **siempre con varias alternativas para elegir**:
  1. **Unos 10 bocetos** en `docs/bocetos/` (en oscuro), cada uno con una metáfora distinta (planos de arquitecto, maqueta isométrica, mapa de metro, plano urbano por barrios, circuito, cuaderno de diseño…). Cada boceto muestra la portada con el mapa de temas y una lección.
  2. **Varias paletas** sobre el boceto elegido.
- **Boceto elegido (2026-12-15): 14 · Pizarra digital** (`docs/bocetos/14-pizarra-blanca.html`), tras cuatro rondas (las demás en `docs/bocetos/descartados/`). Es una pizarra colaborativa de diagramas en oscuro: fondo con puntos, cajas y flechas con trazo irregular, notas de colores y letra a mano en los títulos (Kalam), texto en Atkinson Hyperlegible y código en Victor Mono. Encaja con la notación C4 hecha a mano y con los diagramas de las lecciones. El mapa de la portada agrupa los temas por barrios (capas y fronteras, dominio, eventos, escala, cierre); se puede ajustar en el paso de paletas.
- **Paleta elegida (2026-12-15): R · negro, naranja, azul eléctrico y lima** (`docs/bocetos/paletas/R.html`). Fondo `#0b0b0c` con puntos de pizarra; acento naranja `#ff4d2e` (botones, lo disponible, el centro de los diagramas); apoyo azul `#4d9bff`, lima `#c8f560`, rosa `#ff7ac6` y amarillo `#ffd23f`. Texto `#fafafa`, `#e4e4e7` y `#b0b0b8` (nada de grises oscuros). Reglas que salieron de la revisión: cada grupo del mapa y cada anillo de un diagrama lleva **su propio color vivo**, sin degradar un mismo tono hacia lo oscuro ni mezclar transparencias; el código usa colores distintos para palabras clave (`#ff7a5c`), tipos (`#6fb0ff`) y textos (`#c8f560`), con comentarios en `#a1a1aa`.
- **Logo elegido (2026-12-15): 27 · Mosaico** (`docs/bocetos/logo/`), tras tres rondas. Una cuadrícula de 3×3 módulos con bordes limpios (sin trazo a mano): cuatro apagados (`#26262a`) y cinco encendidos, con la diagonal en naranja `#ff4d2e` más un azul `#4d9bff` y un lima `#c8f560`. Representa módulos que forman un sistema, y la diagonal naranja sube como la escalera de temas. Primero se eligió el 02 (círculos), pero en la imagen para redes parecía una diana; quedó en `logo/descartado/`. Archivos: `logo.svg`, `favicon.svg` y `favicon.ico` (sobre fondo negro redondeado, con los módulos apagados algo más claros para leerse a 16 px), `apple-touch-icon.png` (180 px) y `og.png` (1200 × 630, con el logo dentro de un marco de pizarra). En la fase 1 pasan a `public/`. **El usuario no quiere el trazo tembloroso en el logo.**
- **Con esto el diseño queda cerrado:** boceto 14, paleta R y logo 27 (mosaico).
- **Estructura y navegación (2026-12-15), igual que domina-git, domina-patrones y domina-web:** barra lateral de alto completo con el **logo arriba** y las **secciones del tema** (la actual, abierta con sus lecciones); a su derecha, la cabecera con las rutas **pegadas al extremo derecho**, y el contenido **alineado a la izquierda, no centrado**. **Sin buscador en la cabecera.** (El acceso a `/buscar` está en la barra lateral y en el pie, 2026-12-21.) La portada no tiene barra lateral: la cabecera lleva el logo a la izquierda.
- **Rutas en la cabecera: F · Notas adhesivas** (`docs/bocetos/navegacion/`, tras dos rondas). El tema anterior, el actual (más grande) y el siguiente como notas de pizarra del color de su barrio, y un botón «Todas (14)» que abre las 14 notas. En el móvil solo quedan la actual y «Todas». La primera versión (los 13 temas en la barra lateral y el contenido centrado) se descartó.
- **Portada (2026-12-15):** como en las webs hermanas, muestra la barra lateral del primer tema (N-capas) sin ninguna sección marcada. Sin la etiqueta «Curso gratis en español».
- **Portada, secciones agregadas (2026-12-15):** «Cómo moverte por la web» (una copia de las notas de arriba con cuatro explicaciones numeradas y una línea sobre la barra lateral) y «Nadie la inventó sola» con el **diseño F · Ficha con índice** (`docs/bocetos/creadores/`): la lista de los ocho momentos clave a la izquierda y la ficha del elegido a la derecha (año grande, obra, autor, lo que aportó, fuente y botón a su tema). Cada hito lleva un color distinto de la paleta, no el de su barrio, para que no quede todo naranja. Debajo, «Conoce a todos los autores en cada tema» con los 13 temas.
- **Progreso y barra lateral (2026-12-15), como en domina-patrones:** las secciones de la barra lateral se despliegan con un clic para ver sus lecciones (la de la lección actual viene abierta). Al final de cada lección, antes de anterior/siguiente, está el botón lima «Marcar lección como estudiada»; al marcarla, su sección pasa de 0/6 a 1/6, la lección lleva un check en la barra y el tema muestra «X de N lecciones estudiadas» con una barra. Se guarda en `localStorage` (`src/lib/progreso.ts`), solo en ese navegador.
- **Colores del texto de las lecciones (2026-12-15):** nada de todo blanco. Título de la lección en naranja, títulos de los bloques y sus números en azul vivo (ni pastel, que se veía apagado, ni naranja, que ya es el título), subtítulos en rosa, resaltados (`strong`) en amarillo y el texto corrido en gris cálido (`#c9c9d1`). Los números de los bloques van con borde de color y número claro (el negro sobre naranja no se leía).
- **Página de cada tema (2026-12-15):** el temario va en **tarjetas sobrias** (diseño F de `docs/bocetos/temario/`; el bento colorido se descartó por cargado): dos por fila, oscuras, con el color de la paleta solo en una franja arriba. Cada una muestra sus 3 primeras lecciones y un botón «Ver las N» para el resto (sin JavaScript se ven todas; si se llega con `#seccion`, esa tarjeta viene abierta). Letra de las lecciones a 1rem y gris claro (`#d4d4d8`). Las lecciones escritas llevan «Leer ›».
- **Pie de página (2026-12-15)** (`docs/bocetos/pie/`, tras dos rondas): la estructura de las webs hermanas (adorno, lema con la nota de que el progreso se guarda en el navegador, «Creado por @renzoov» con GitHub, y a la derecha el tema actual y «Reportar un problema»). Adorno de la propuesta A (una fila de cinco notas adhesivas con los colores de la paleta) y firma de la F: **@renzoov animado, cae como el sello que aprueba un plano**; con «menos movimiento», queda quieto.
  3. **Logo, favicon e imagen para redes**, también con alternativas.

## Fuentes y método para el temario

1. **Libros que proporcionará el usuario.** Se analizan sin profundizar, solo como referencia de qué temas se tocan. **Nada del contenido de los libros pasa a la web** (ni textos, ni ejemplos, ni estructura copiada).
2. **Investigación propia en internet** para cubrir los huecos y lo desactualizado: artículos de los autores originales, blogs de referencia, *papers* y documentación.
3. **Este documento** y el de ideas.

- `docs/temario.md` incluye una tabla de libros (año, para qué sirve, qué tiene desactualizado) y las fuentes de internet consultadas por tema.
- **Profundidad:** todos los temas (13 + el ramal de frontend) detallados hasta el nivel de **lecciones** (cambio pedido por el usuario el 2026-12-15; antes eran solo las lecciones de la v1). Antes de escribir cada tema de la v2 en adelante, se repasa la investigación por si hubo novedades.

## Publicación y licencias

- **Cloudflare Pages**, en `https://domina-arquitectura.pages.dev`.
- Repositorio **`renzoov/domina-arquitectura`** en GitHub.
- Licencia **MIT** para el código (incluidos los proyectos) y **CC BY 4.0** para el contenido (`LICENSE-CONTENIDO.md`).
- El repositorio en GitHub y Cloudflare se configuran en la fase 1.
- Ajustes en Cloudflare Pages: rama `main`, orden de compilación `npm run build`, carpeta de salida `dist`. La versión de Node sale de `.node-version`.

## Fases

Antes de las fases:
- **Temario:** análisis de los libros + investigación → `docs/temario.md`.
- **Diseño:** bocetos (con alternativas) → paleta → logo.

Después:
1. **Fase 1, corte vertical:**
   - Infraestructura: layout, portada con el mapa, barra lateral, plantilla de lección, los formatos de ejercicio, Mi progreso, glosario y buscador, más `autores.ts` y las tres piezas de "Quién lo creó" (con las atribuciones de las lecciones de la fase 1).
   - Contenido: secciones 1 a 3 de la ruta 1 (qué es arquitectura, atributos de calidad y *trade-offs*, acoplamiento y cohesión).
   - La animación central.
   - El sistema de pedidos en capas (inicio y final, `api/` y `web/`), con sus pruebas, los .zip generados al compilar y al menos un fragmento extraído en una lección.
2. **Fase 2:** el resto de la ruta 1.
3. **Fase 3:** Clean completo. Con eso se cierra la **v1**.

## Pendiente

- [x] Recibir los libros y escribir `docs/temario.md` (borrador v1, 2026-12-15).
- [x] Revisar el temario con el usuario: **aprobado** el 2026-12-15 (13 temas + ramal de frontend, 102 secciones, 592 lecciones).
- [x] Diseño cerrado el 2026-12-15: boceto 14 (pizarra digital), paleta R y logo 27 (mosaico).
- [x] Fase 1 (corte vertical), terminada el 2026-12-20. Las fases 2 y 3 también, y el resto de las rutas con sus proyectos se completó el 2026-12-21. Solo falta crear el sitio en Cloudflare Pages.
