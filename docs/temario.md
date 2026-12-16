# domina-arquitectura: temario (v1, aprobado)

Propuesta del 2026-12-15, armada con un análisis ligero de los libros del usuario (solo sus **índices**, para ver qué temas tocan), investigación en internet y las decisiones de [`decisiones.md`](decisiones.md). **Nada del contenido de los libros pasa a la web**: ni textos, ni ejemplos, ni estructura. El orden y los ejemplos son propios y giran alrededor del sistema de pedidos de comida.

**Todos los temas van detallados hasta el nivel de lecciones** (pedido por el usuario el 2026-12-15; reemplaza la profundidad escalonada). Las lecciones de la v2 en adelante se repasan con investigación fresca antes de escribir cada tema.

---

## 1. Libros revisados

Raíz: `F:\MATERIAL DE ESTUDIO\LIBROS\Libros\`. Se revisaron las carpetas `BackEnd_Microsoft`, `BackEnd_Otros`, `JavaScript_Frameworks`, `Otros\Varios` y `Otros\Arq. y Mas`, sin abrir los Excel. De unos 2.400 archivos se eligieron por título **59 libros** (más 3 de escalabilidad, revisados después para el tema 11) y de cada uno se leyó solo el índice (los marcadores del PDF).

### 1.1 `Otros\Arq. y Mas`

| Libro | Año aprox. | Para qué sirve aquí | Desactualizado o con cuidado |
|---|---|---|---|
| Evans, *Domain-Driven Design* (Addison Wesley) | 2003 | La base de DDD: lenguaje ubicuo, entidades, *value objects*, agregados, repositorios, *bounded contexts*, mapa de contextos, destilación del núcleo | No trae eventos de dominio como pieza táctica (llegaron después, en la *DDD Reference* de 2015), ni *Event Storming*, ni Event Sourcing. Ejemplos en Java de la época |
| Khononov, *Learning Domain-Driven Design* (O'Reilly) | 2021 | DDD moderno y práctico: subdominios, *transaction script* vs. *active record* vs. modelo de dominio, Event Sourcing, patrones de arquitectura, heurísticas de decisión | Vigente |
| Khononov, *Balancing Coupling in Software Design* (Addison Wesley) | 2024 | Acoplamiento a fondo: *connascence*, fuerza de integración, distancia y volatilidad. Base de la sección 3 de la ruta 1 | Vigente |
| Richards y Ford, *Fundamentals of Software Architecture* (1.ª ed., O'Reilly) | 2020 | Reemplazado por la 2.ª ed. (ver `BackEnd_Otros\Java`) | **Sin capítulo de monolito modular**: usar la 2.ª edición |
| Richards y otros, *Software Architecture: The Hard Parts* (O'Reilly) | 2021 | Descomposición, propiedad de los datos, transacciones distribuidas, sagas (con una tipología propia), contratos, análisis de *trade-offs*, ADR | Vigente |
| Ford y otros, *Building Evolutionary Architectures*, 2.ª ed. (O'Reilly) | 2022 | Funciones de aptitud (*fitness functions*), gobierno automático de la arquitectura, evolución. Base del tema 13 | Vigente |
| Martin, *Clean Architecture* (Prentice Hall) | 2017 | Principios de componentes, la regla de dependencias, fronteras, objetos humildes, "la base de datos es un detalle" | Las partes de programación embebida y "arqueología" no aplican. *Prentice Hall - Arquitectura Limpia.pdf* es la traducción al español: no se revisó aparte |
| Brown, *Software Architecture for Developers* (Leanpub) | ~2014–2018 | Del autor del modelo C4: el rol de arquitectura en equipos de desarrollo y los *drivers* de arquitectura | La versión que hay es parcial (106 págs.); C4 se toma de c4model.com |
| Gandhi y otros, *Head First Software Architecture* (O'Reilly) | 2024 | Dimensiones de la arquitectura, las dos "leyes", ADR, componentes lógicos y acoplamiento aferente y eferente, explicado para principiantes | Vigente |
| Richards, *Software Architecture Patterns*, 2.ª ed. (O'Reilly) | 2022 | Resumen corto de estilos: capas, microkernel, eventos, microservicios, *space-based* | Vigente; muy breve |
| *Software Architecture and Decision-Making* (Addison Wesley) | 2023 | Coordinación (cliente, orquestador, coreografía), consistencia más allá de las transacciones, decisiones de microservicios | Vigente |
| *Effective Software Architecture* (Addison Wesley) | 2024 | Proceso, decisiones y comunicación de la arquitectura | Vigente; más de liderazgo |
| Vernon y Jaskuła, *Strategic Monoliths and Microservices* (Addison Wesley) | 2021 | Monolitos "bien hechos" y su paso a microservicios, arquitectura orientada a eventos | Vigente |
| *Message- and Event-Driven Systems with CQRS and Event Sourcing* (Addison Wesley) | ~2025 | Brokers, garantías de entrega, duplicados, capas, CQRS, Event Sourcing, procesos largos, evolución de mensajes | Vigente; muy completo para la v7 |
| Bellemare, *Building Event-Driven Microservices* (O'Reilly) | 2020 | Eventos, contratos, Outbox y CDC, coreografía y orquestación, compensación, **microservicios con funciones (FaaS) y arranque en frío** | Centrado en Kafka y *streaming*, más de lo que hace falta aquí |
| Newman, *Building Microservices*, 2.ª ed. (O'Reilly) | 2021 | Modelar y dividir, estilos de comunicación, flujos, pruebas, resiliencia, interfaces de usuario, organización | Vigente |
| Newman, *Monolith to Microservices* (O'Reilly) | 2019 | *Strangler Fig*, *branch by abstraction*, ejecución en paralelo, descomposición de la base de datos, cuándo los microservicios son mala idea | Vigente |
| *Microservices: Up and Running* (O'Reilly) | 2020 | Tamaño de los servicios, *Event Storming*, *Team Topologies* | La parte de infraestructura (AWS, Kubernetes) queda fuera |
| *Enabling Microservice Success* (O'Reilly) | 2024 | ¿Son los microservicios para ti?, ley de Conway, autonomía de equipos | Vigente; muy organizacional |
| *Architecture Modernization* (Manning) | 2024 | Modernizar sistemas: *Wardley Maps*, *Event Storming*, subdominios, *Team Topologies* | Vigente; más estratégico de lo que se necesita |
| *Collaborative Software Design* (Manning) | 2024 | Modelado colaborativo con el negocio (para DDD estratégico) | Vigente; muy de facilitación |
| Hofer y Schwentner, *Domain Storytelling* (Addison Wesley) | 2021 | Técnica para descubrir el dominio y encontrar fronteras | Vigente |
| *Adaptive Systems with DDD, Wardley Mapping, and Team Topologies* (Addison Wesley) | ~2025 | DDD estratégico junto con *Team Topologies* | La copia tiene partes "en desarrollo" |
| *Bootstrapping Microservices*, 2.ª ed. (Manning) | 2024 | Microservicios con Node.js, Docker Compose y RabbitMQ: el mismo stack que la v8 | Kubernetes/Azure fuera de alcance |
| Kleppmann, *Designing Data-Intensive Applications* (O'Reilly) | 2017 | Transacciones, consistencia, sistemas distribuidos y flujos: el fondo teórico de consistencia eventual | Existe una 2.ª edición (en `BackEnd_Otros`, solo epub; no se revisó) |
| Burns, *Designing Distributed Systems* (O'Reilly) | ~2024 | Conceptos distribuidos (idempotencia, semántica de entrega), *sidecar*, **FaaS y cuándo conviene** | Muy orientado a Kubernetes |
| *Software Architecture Metrics* (O'Reilly) | 2022 | Pirámide de funciones de aptitud, índice de madurez modular | Vigente |
| *Design Patterns for Cloud Native Applications* (O'Reilly) | 2021 | Patrones de comunicación, datos y eventos en la nube | Vigente |
| Gorton, *Foundations of Scalable Systems* (O'Reilly) | 2022 | Base del tema 11: escalar horizontalmente, balanceo, caché distribuida, mensajería, escalar bases de datos, CAP, consistencia eventual y fuerte, serverless | Los casos con Google App Engine envejecieron; lo conceptual sigue vigente |
| Xu, *System Design Interview*, 2.ª ed. (ByteByteGo) | 2020 | "De cero a millones de usuarios", cálculos a mano alzada, *rate limiter*, *consistent hashing* | Orientado a entrevistas; solo se toman los capítulos de fundamentos |
| Xu y Lam, *System Design Interview*, vol. 2 (ByteByteGo) | 2022 | — | **El PDF no trae índice de marcadores**: no se revisó |
| *Unifying Business, Data, and Code* (O'Reilly) | ~2025 | Revisado y **descartado**: trata de productos de datos y JSON Schema | — |
| Fowler, *Refactoring*, 2.ª ed. (Addison Wesley) | 2018 | Refactorizar hacia otra arquitectura (tema 13) | El índice solo trae números de capítulo |

### 1.2 `Otros\Varios`

| Libro | Año aprox. | Para qué sirve aquí | Desactualizado o con cuidado |
|---|---|---|---|
| Millett y Tune, *Patterns, Principles and Practices of DDD* (Wrox) | 2015 | DDD completo: integración de contextos por mensajes y HTTP, todos los bloques tácticos, Event Sourcing, CQRS | Ejemplos en .NET de la época |
| Richardson, *Microservices Patterns* (Manning) | 2018 | Descomposición, **sagas**, agregados y eventos de dominio, Event Sourcing, CQRS, *API Gateway*, pruebas, **despliegue serverless** | Ejemplos con Eventuate y AWS; la idea sigue vigente |
| *Microservices in Action* (Manning) | 2018 | Diseño, transacciones y consultas, fiabilidad | Herramientas de despliegue antiguas |
| *Microservice Architecture* (O'Reilly) | 2016 | Principios de diseño de microservicios | Antiguo, pero conceptual |
| Fowler (Susan), *Production-Ready Microservices* (O'Reilly) | 2016 | Estabilidad, escalabilidad, tolerancia a fallos, monitoreo | Antiguo; útil como lista de control |
| *Re-Engineering Legacy Software* (Manning) | 2016 | Refactorizar, re-arquitecturar y "la gran reescritura" (tema 13) | Herramientas antiguas |
| Esposito y Saltarello, *Microsoft .NET: Architecting Applications for the Enterprise*, 2.ª ed. (Microsoft) | 2014 | La capa de presentación, la "mítica capa de negocio", modelo de dominio, CQRS y Event Sourcing | .NET antiguo; las ideas siguen vigentes |
| *SPA Design and Architecture* (Manning) | 2015 | Modularidad en el frontend (ramal opcional) | **Muy desactualizado**: Backbone, Knockout y AngularJS |

### 1.3 `BackEnd_Microsoft`

| Libro (subcarpeta) | Año aprox. | Para qué sirve aquí | Desactualizado o con cuidado |
|---|---|---|---|
| Esposito, *Clean Architecture with .NET* (`C#`, Microsoft) | 2024 | Las capas de Clean, lo esencial de DDD, microservicios vs. monolito modular, cliente vs. servidor | Vigente |
| *Clean Architecture with .NET* (`C#`, Packt) | ~2025 | Clean paso a paso: historia, **cuándo no usarla**, núcleo, infraestructura, persistencia, composición de servicios | Vigente; atado a Blazor y Azure |
| *Software Architecture with C# 14 and .NET 10*, 5.ª ed. (`C#`, Packt) | 2025 | Requisitos no funcionales, DDD y despliegue en la nube | Vigente; muy amplio y centrado en Azure |
| *.NET Microservices Architecture for Containerized .NET Applications* (`ASP.NET Web API`, Microsoft) | ~2022 | Guía de eShop: DDD y CQRS en microservicios | **El PDF no trae índice de marcadores**: no se revisó |
| Marcotte, *An Atypical ASP.NET Core 6 Design Patterns Guide*, 2.ª ed. (`.NET Core`, Packt) | 2022 | Capas, Clean, **Vertical Slice**, Mediator y CQRS | La 3.ª ed. se llama *Architecting ASP.NET Core Applications* (hay epub; no se revisó). Usa MediatR y AutoMapper, que **pasaron a licencia comercial en 2025** |
| *Microservices Design Patterns in .NET*, 2.ª ed. (`ASP.NET Web API`, Packt) | ~2025 | DDD táctico, comunicación, *aggregator*, CQRS, Event Sourcing, sagas, resiliencia, *API Gateway* y **BFF**, **micro-frontends** | Vigente |
| *Pro Microservices in .NET 10*, 2.ª ed. (`ASP.NET Web API`, Apress) | 2025 | — | **No se pudo leer el índice** (error al extraer el texto) |
| *Serverless and Microservices with C#* (`ASP.NET Web API`, Packt) | ~2024 | **Qué es serverless y si sirve para microservicios**, Onion como plantilla | Atado a Azure Functions |
| Khorikov, *Unit Testing: Principles, Practices, and Patterns* (`C#`, Manning) | 2020 | Qué es una prueba valiosa, *mocks* vs. *fakes*, pruebas de integración, probar la base de datos | Vigente |
| *Enterprise Architecture with .NET* (`C#`, Packt) | 2024 | SOLID de código a sistemas, **C4 y Clean/Hexagonal**, ley de Conway aplicada | Vigente; enfoque de arquitectura empresarial |

### 1.4 `BackEnd_Otros`

| Libro (subcarpeta) | Año aprox. | Para qué sirve aquí | Desactualizado o con cuidado |
|---|---|---|---|
| Richards y Ford, *Fundamentals of Software Architecture*, 2.ª ed. (`Java`, O'Reilly) | 2025 | El libro guía de la ruta 1: pensamiento arquitectónico, modularidad, características de arquitectura, componentes, estilos (capas, **monolito modular**, eventos, microservicios), ADR, riesgos, diagramas | Vigente |
| Hombergs, *Get Your Hands Dirty on Clean Architecture* (`Java`, dos copias iguales: *Tom Hombergs - …* y *Leanpub - …*) | 2019 | Qué falla en las capas, organizar por funcionalidad, **estrategias de mapeo**, ensamblar la aplicación, **hacer cumplir las fronteras**, atajos conscientes | Es la 1.ª ed.; existe una 2.ª (2023) que no está en la biblioteca |
| Vieira, *Designing Hexagonal Architecture with Java*, 2.ª ed. (`Java`, Packt) | 2023 | Hexagonal paso a paso: dominio, puertos, casos de uso, adaptadores *driving* y *driven* | Atado a Quarkus |
| *Practical Domain-Driven Design in Enterprise Java* (`Java`, Apress) | 2019 | DDD con monolito modular, microservicios y Event Sourcing (Cargo Tracker) | Jakarta EE y Axon; ideas vigentes |
| *Practical Microservices Architectural Patterns*, 2.ª ed. (`Java`, Apress) | 2023 | Del monolito modular a microservicios, CQRS, RabbitMQ, transacciones distribuidas, CAP | Muy atado a Spring |
| Percival y Gregory, *Architecture Patterns with Python* (`Python`, O'Reilly) | 2020 | Repositorio, capa de servicio, **Unit of Work**, agregados y concurrencia optimista, eventos y bus de mensajes, CQRS | Vigente; uno de los más cercanos al enfoque de esta web |
| *Clean Architecture with Python* (`Python`, Packt) | 2025 | Clean capa por capa, pruebas entre fronteras, **funciones de aptitud**, migrar código heredado a Clean | Vigente |
| *Serverless Applications with Node.js* (`NodeJS`, Manning) | 2019 | Serverless práctico con Node; migrar a serverless | Herramientas de 2019 (Claudia.js) |

### 1.5 `JavaScript_Frameworks` (subcarpeta `Frameworks JavaScript`)

| Libro (subcarpeta) | Año aprox. | Para qué sirve aquí | Desactualizado o con cuidado |
|---|---|---|---|
| Osmani y Djirdeh, *Building Large Scale Web Apps* (`React`) | 2024 | Modularidad, estado, organización del código, migraciones en el frontend | Vigente |
| *React Application Architecture for Production*, 2.ª ed. (`React`, Packt) | 2025 | **Estructura por funcionalidad** y **fronteras con ESLint**: confirma el enfoque de las secciones "En el frontend" | Vigente |
| *Architecting Vue.js 3 Enterprise-Ready Web Applications* (`VueJS`, Packt) | 2023 | Patrón repositorio en el frontend, arquitecturas para apps grandes | Usa Vuex (hoy se usa Pinia) |

### 1.6 Títulos que se dejaron sin abrir

Libros de patrones GoF (eso es domina-patrones), diseño de APIs REST, libros de un lenguaje o framework sin foco en arquitectura, libros muy antiguos (.NET 2.0, Enterprise Library 5.0, SOA de 2006) y los que solo existen como epub (salvo que se indique).

---

## 2. Investigación en internet (fuentes originales y novedades)

### Fuentes originales (irán en "Para leer más")
- **Hexagonal:** Alistair Cockburn, *Hexagonal Architecture* (2005), y el libro *Hexagonal Architecture Explained* (Cockburn y Garrido de Paz, 2024; edición actualizada en 2025).
- **Onion:** Jeffrey Palermo, [*The Onion Architecture*, partes 1 a 4](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/) (2008; la parte 4, en 2013).
- **Clean:** Robert C. Martin, [*The Clean Architecture*](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) (2012), [*Screaming Architecture*](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html) (2011) y [*Clean Micro-service Architecture*](https://blog.cleancoder.com/uncle-bob/2014/10/01/CleanMicroserviceArchitecture.html) (2014).
- **Vertical Slice:** Jimmy Bogard, [*Vertical Slice Architecture*](https://jimmybogard.com/vertical-slice-architecture/) (2018).
- **ADR:** Michael Nygard (2011); resumen en [martinfowler.com](https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html).
- **C4:** Simon Brown, [c4model.com](https://c4model.com/faq).
- **Outbox y sagas:** Chris Richardson, [microservices.io](https://microservices.io/patterns/data/transactional-outbox).
- **Feature-Sliced Design:** documentación oficial en feature-sliced.design.
- **Pruebas de arquitectura en TypeScript:** [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) y [eslint-plugin-boundaries](https://github.com/javierbrea/eslint-plugin-boundaries).
- **Otros clásicos:** Fowler (*Microservices*, 2014, con James Lewis; *MonolithFirst*; *Strangler Fig*; *Event Sourcing*; *CQRS*), Greg Young (documentos de CQRS, 2010), Kamil Grzybek (serie sobre monolito modular, 2019–2020).

### Novedades y correcciones a lo que dicen los libros
- **Monolito modular, ya convencional:** *Fundamentals* le dedica un capítulo en su 2.ª ed. (2025), y Spring Modulith 2.0 (fines de 2025) lo verifica con pruebas. Los libros anteriores a 2021 casi no lo mencionan.
- **EventStoreDB pasó a llamarse KurrentDB** (versión 25.0, 2025). Los libros que la nombran usan el nombre viejo.
- **MediatR y AutoMapper pasaron a licencia comercial (2025).** Muchos materiales presentan Vertical Slice como si fuera sinónimo de MediatR. En la web se explica que la idea no depende de ninguna librería (y en TypeScript no se usa).
- **Feature-Sliced Design:** la capa *processes* quedó obsoleta.
- **Pruebas de arquitectura en TS:** eslint-plugin-boundaries da aviso en el editor; dependency-cruiser valida el grafo completo en CI. Se pueden usar los dos.
- **Hexagonal:** el libro de 2024 de Cockburn aclara la terminología original (puertos *driving* y *driven*, "dependencia configurable") y que el hexágono no implica seis de nada.
- **Redis cambió de licencia** (2024, dejó de ser *open source*) y volvió con AGPLv3 en Redis 8 (2025). Mientras tanto nació **Valkey**, un *fork* con la licencia BSD original, respaldado por la Linux Foundation. Los libros solo mencionan Redis.
- **Microservicios:** la corriente actual es "empieza por un monolito modular". Hay casos públicos de vuelta atrás, como Prime Video en 2023, que sirven para "cuándo no usarlos".

---

## 3. Resumen

| # | Tema | Versión | Secciones | Lecciones |
|---|---|---|---|---|
| 1 | Fundamentos y N-capas | v1 | 8 | 56 |
| 2 | Clean Architecture | v1 | 9 | 61 |
| 3 | Hexagonal (puertos y adaptadores) | v2 | 6 | 35 |
| 4 | Onion | v3 | 5 | 27 |
| 5 | Vertical Slice | v4 | 7 | 38 |
| 6 | Domain-Driven Design | v5 | 12 | 71 |
| 7 | Monolito modular | v6 | 8 | 44 |
| 8 | CQRS | v7 | 5 | 27 |
| 9 | Event Sourcing | v7 | 6 | 32 |
| 10 | Arquitectura orientada a eventos | v7 | 6 | 34 |
| 11 | Escalabilidad y alta disponibilidad | v8 | 9 | 56 |
| 12 | Microservicios | v9 | 11 | 59 |
| 13 | Pruebas de arquitectura y evolución | cierre | 4 | 21 |
| — | Ramal opcional: Arquitectura frontend | más adelante | 6 | 31 |
| | **Total** | | **102** | **592** |

Cada tema cierra con **"Para leer más"** (fuentes originales). Cada sección cierra con **Autoevaluación** y **Reto**; no se cuentan como lecciones.

---

## 4. Tema 1 · Fundamentos y N-capas (v1)

### Sección 1 · Qué es arquitectura (y qué no)
1. El sistema que vamos a construir: la plataforma de pedidos de comida.
2. ¿Qué es la arquitectura de software? Las decisiones caras de cambiar.
3. Arquitectura y diseño: un espectro, no una línea.
4. Las dos leyes: todo es un *trade-off*, y el porqué importa más que el cómo.
5. Quién decide la arquitectura (no hace falta el cargo de arquitecto).
6. Cómo usar esta web: temas, proyectos y descargas.

### Sección 2 · Atributos de calidad y *trade-offs*
1. Requisitos funcionales y atributos de calidad.
2. El catálogo: mantenibilidad, testabilidad, escalabilidad, rendimiento, disponibilidad, seguridad, costo y desplegabilidad.
3. Descubrir los atributos en el negocio: la hora del almuerzo, el pago y la cocina.
4. Escenarios de calidad: convertir un "debe ser rápido" en algo medible.
5. Atributos que chocan: elegir la arquitectura "menos mala".
6. Priorizar: por qué no se puede tener todo.
7. Vigilar los atributos: métricas y funciones de aptitud (adelanto).

### Sección 3 · Acoplamiento, cohesión y dirección de las dependencias
1. Módulos: la unidad con la que se piensa la arquitectura.
2. Cohesión: lo que cambia junto vive junto.
3. Acoplamiento: de qué maneras se puede depender de otro módulo.
4. No todo acoplamiento es malo: fuerza, distancia y volatilidad.
5. Acoplamiento aferente y eferente; estabilidad.
6. La dirección de las dependencias: quién conoce a quién.
7. Inversión de dependencias en una lección (con "Profundiza en domina-patrones").

### Sección 4 · Despliegue vs. organización del código
1. Arquitectura lógica y arquitectura física.
2. ¿Qué es un monolito? Una sola unidad de despliegue.
3. La gran bola de barro: cómo se llega y por qué duele.
4. Organizar por dentro: particionado técnico vs. por dominio.
5. Monolítico vs. distribuido: las falacias de la computación distribuida.
6. Otras formas de desplegar: contenedores y serverless, en una mirada.

### Sección 5 · Cómo se documenta y se decide
1. Por qué fallan los diagramas de "cajas y flechas".
2. El modelo C4: contexto, contenedores, componentes y código.
3. El sistema de pedidos en C4 (y la notación de toda la web).
4. Diagramas como código: cuándo conviene.
5. ADR: registrar las decisiones, no solo el resultado.
6. Escribir un buen ADR: título, estado, contexto, decisión y consecuencias.
7. La ley de Conway y la maniobra inversa.

### Sección 6 · N-capas: origen, anatomía y cómo fluye una petición
1. De dónde viene: cliente-servidor, tres capas y el antipatrón de la "UI inteligente".
2. Las capas: presentación, negocio, acceso a datos y base de datos.
3. Capas cerradas y abiertas; la capa de servicios compartidos.
4. Cómo fluye una petición (animación paso a paso).
5. Qué viaja entre capas: entidades, DTOs y modelos anémicos.
6. *Transaction script* vs. modelo de dominio (adelanto).
7. N-capas en el frontend: presentación, servicios y acceso a la API.

### Sección 7 · Construir el sistema de pedidos en capas
1. El proyecto: monorepo, `api/` y `web/`, Docker Compose y PostgreSQL.
2. La capa de datos: esquema y repositorios con Drizzle.
3. La capa de negocio: realizar un pedido con sus reglas (horario, mínimo de compra).
4. La capa de presentación: los *endpoints* con Express.
5. Cancelar, ver el estado y listar pedidos.
6. Validación y errores a través de las capas.
7. La app del cliente en capas (React).
8. Pruebas: qué es fácil de probar y qué cuesta.
9. La primera prueba de arquitectura: "la presentación no toca los datos" (dependency-cruiser).

### Sección 8 · Dónde duele
1. Diseño guiado por la base de datos.
2. El dominio atado al framework y al ORM.
3. Pruebas lentas y frágiles.
4. Casos de uso escondidos en "servicios" gigantes.
5. El sumidero: capas que solo pasan datos de una a otra.
6. Cuándo N-capas es la decisión correcta (y no hace falta cambiar).
7. Hacia dónde vamos: invertir la dependencia (el puente a Clean).

---

## 5. Tema 2 · Clean Architecture (v1)

### Sección 1 · El problema y el origen
1. Volvemos al sistema en capas: el inventario de dolores.
2. Una idea con antecedentes: Jacobson, Hexagonal (2005), Onion (2008) y DCI (con enlaces a sus temas).
3. Martin (2012): el diagrama de los círculos.
4. *Screaming architecture*: que la estructura grite el negocio, no el framework.
5. Qué promete Clean y qué no.

### Sección 2 · Principios de base
1. De SOLID a los componentes (con "Profundiza en domina-patrones").
2. Qué es un componente.
3. Cohesión de componentes: REP, CCP, CRP y la tensión entre ellos.
4. Sin ciclos: el principio de dependencias acíclicas.
5. Depender hacia lo estable (SDP).
6. Lo estable debe ser abstracto (SAP) y la "secuencia principal".
7. La regla de dependencias.

### Sección 3 · Las capas
1. Entidades: las reglas de negocio.
2. Casos de uso: las reglas de la aplicación.
3. Adaptadores de interfaz: controladores, presentadores y *gateways*.
4. Frameworks y *drivers*: los detalles.
5. Política y nivel: qué tan lejos está cada cosa de las entradas y salidas.
6. ¿Cuatro círculos obligatorios? No.
7. Carpetas: por capa, por componente o por funcionalidad.

### Sección 4 · Cruzar fronteras
1. Anatomía de una frontera.
2. Puertos de entrada y de salida.
3. Modelos de petición y de respuesta.
4. Estrategias de mapeo: sin mapeo, en dos sentidos, completo y en un sentido.
5. Presentadores y objetos humildes.
6. El recorrido completo de una petición (animación).
7. Fronteras parciales: cuando la frontera completa es demasiado.

### Sección 5 · Construir el núcleo de Pedidos
1. Del proyecto en capas al proyecto Clean: el plan.
2. La entidad Pedido y sus invariantes.
3. *Value objects*: Dinero y Cantidad (adelanto de DDD).
4. Caso de uso: realizar un pedido.
5. Caso de uso: cancelar un pedido.
6. Casos de uso de lectura: ver el estado y listar.
7. Validar la entrada vs. validar las reglas de negocio.
8. Errores del dominio: excepciones vs. resultados.

### Sección 6 · Infraestructura y frameworks
1. Los controladores de Express como adaptadores.
2. Presentadores y formato de la respuesta.
3. El repositorio en PostgreSQL (Drizzle) como detalle.
4. Transacciones y unidad de trabajo.
5. Pasarela de pago y notificaciones: adaptadores de salida.
6. Configuración y secretos.
7. El componente *Main*: composición e inyección de dependencias sin contenedor.

### Sección 7 · Clean en el frontend
1. Dominio y casos de uso en TypeScript puro.
2. React como adaptador de entrada.
3. La API como adaptador de salida.
4. Estado y presentadores en React: los *hooks* como adaptadores.
5. Cuándo es demasiado en el frontend.

### Sección 8 · Pruebas
1. La frontera de las pruebas.
2. Probar entidades.
3. Probar casos de uso con repositorios en memoria (*fakes* vs. *mocks*).
4. TDD de afuera hacia adentro: escribir "cancelar un pedido" empezando por la prueba del caso de uso.
5. Pruebas de integración de los adaptadores.
6. Pocas pruebas de extremo a extremo.
7. La regla de dependencias como prueba (dependency-cruiser).
8. Fronteras en el frontend (eslint-plugin-boundaries).

### Sección 9 · Variantes, errores y cuándo no usarla
1. Clean mal entendido: capas vacías que solo pasan datos.
2. Sobreingeniería: interfaces para todo, mapeos innecesarios.
3. Atajos conscientes: cuándo saltarse una capa.
4. Clean, Hexagonal y Onion: lo que comparten (con enlaces).
5. Cuándo no usar Clean: el CRUD de tareas y los dos árboles de carpetas lado a lado.
6. Migrar hacia Clean en un proyecto existente.
7. ¿Y los microservicios? Clean dentro de un servicio.

---

## 6. Tema 3 · Hexagonal: puertos y adaptadores (v2)

### Sección 1 · El problema y el origen
1. Lo que Clean dejó abierto: ¿por qué hablar de puertos si ya hay capas?
2. Cockburn (2005): la lógica atrapada entre la interfaz y la base de datos.
3. Por qué un hexágono (y por qué no importan los seis lados).
4. Sin "arriba" ni "abajo": solo hay "adentro" y "afuera".
5. Hexagonal, Clean y Onion: una misma familia (con enlaces).

### Sección 2 · Anatomía
1. La aplicación: el centro que no conoce el mundo.
2. Puertos: conversaciones con un propósito.
3. Puertos de entrada (*driving*) y de salida (*driven*).
4. Adaptadores primarios y secundarios.
5. Actores: quién conduce y quién es conducido.
6. La dependencia configurable: quién arma las piezas.

### Sección 3 · Construir Pedidos con puertos y adaptadores
1. Del proyecto Clean al hexagonal: qué se renombra y qué cambia de verdad.
2. Los puertos de entrada: realizar, cancelar y consultar pedidos.
3. Los puertos de salida: guardar pedidos, cobrar y notificar.
4. El núcleo detrás de los puertos.
5. Consultas a través de puertos.
6. Cómo nombrar puertos y adaptadores.

### Sección 4 · Cambiar un adaptador en vivo
1. El adaptador HTTP con Express, revisado.
2. Cambiar Express por Hono sin tocar el dominio.
3. Un segundo adaptador de entrada: una línea de comandos.
4. Las pruebas como un actor más.
5. Qué demuestra este cambio (y qué no).

### Sección 5 · Adaptadores de salida y frontend
1. PostgreSQL y en memoria: dos adaptadores para el mismo puerto.
2. La pasarela de pago simulada.
3. Notificaciones: correo, *push* o consola.
4. Integrar un servicio externo: mapas y tiempo de entrega.
5. Elegir los adaptadores según el entorno.
6. Hexagonal en el frontend: la app del cliente con puertos.

### Sección 6 · Pruebas, errores y cuándo no usarla
1. Probar la aplicación por sus puertos.
2. TDD por los puertos: marcha alta y marcha baja.
3. Probar los adaptadores contra el puerto (pruebas de contrato).
4. Pruebas de arquitectura: nada de adentro importa lo de afuera.
5. Errores comunes: puertos de más, puertos genéricos, adaptadores con lógica.
6. Hexagonal o Clean: cuándo elegir cuál.
7. Cuándo no usarla.

---

## 7. Tema 4 · Onion (v3)

### Sección 1 · El problema y el origen
1. Palermo (2008): el problema de la dirección en N-capas.
2. Las cuatro reglas de Onion.
3. Para aplicaciones de vida larga y comportamiento complejo.
4. Qué le agregó Onion a la conversación.

### Sección 2 · Anatomía
1. El modelo de dominio en el centro.
2. Servicios de dominio.
3. Servicios de aplicación.
4. Infraestructura, interfaz y pruebas en el borde.
5. Interfaces adentro, implementaciones afuera.
6. El núcleo y su contrato con el mundo.

### Sección 3 · Construir Pedidos en capas de cebolla
1. Reorganizar el proyecto en anillos.
2. El dominio: Pedido, sus reglas y servicios de dominio (costo de envío, cupones).
3. La capa de aplicación: orquestar los casos de uso.
4. Infraestructura: repositorios y servicios externos.
5. La composición en el borde.
6. Onion en el frontend.

### Sección 4 · Pruebas
1. Probar cada anillo.
2. Dobles de prueba para las interfaces del núcleo.
3. Reglas de dependencia automáticas por anillo.
4. Pruebas de integración en el borde.
5. Qué pasa cuando alguien rompe un anillo.

### Sección 5 · Las tres arquitecturas centradas en el dominio, lado a lado
1. Clean, Hexagonal y Onion: la misma regla de dependencias.
2. Las diferencias: vocabulario, énfasis y número de capas.
3. Combinarlas: la "arquitectura explícita".
4. Errores comunes en Onion: anillos vacíos, el dominio que depende del ORM.
5. Cómo elegir entre las tres.
6. Cuándo no usar ninguna.

---

## 8. Tema 5 · Vertical Slice (v4)

### Sección 1 · El problema y el origen
1. Un cambio, cinco carpetas: el costo de las capas horizontales.
2. Bogard (2018): organizar por petición.
3. Máxima cohesión dentro de la rebanada, mínimo acoplamiento entre ellas.
4. Comandos y consultas: CQRS "de fábrica".
5. Vertical Slice no es una librería (ni MediatR ni ninguna otra).

### Sección 2 · Anatomía de una rebanada
1. Qué contiene una rebanada.
2. El *endpoint*.
3. La petición y su validación.
4. El *handler*.
5. El acceso a datos dentro de la rebanada.
6. La respuesta.
7. Cómo se ve el árbol de carpetas.

### Sección 3 · Construir Pedidos por funcionalidades
1. Del proyecto Clean al de rebanadas: qué desaparece.
2. Rebanada: realizar un pedido.
3. Rebanada: cancelar un pedido.
4. Rebanada: ver el estado.
5. Rebanada: listar pedidos.
6. Una funcionalidad nueva sin tocar las demás: aplicar un cupón.

### Sección 4 · Código compartido y transversal
1. ¿Duplicar o abstraer? La regla de tres.
2. Lo que sí se comparte: el dominio y la infraestructura.
3. Comportamientos transversales en un *pipeline*: validación, logs y transacciones.
4. Construir el *pipeline* sin librerías.
5. Rebanadas que se llaman entre sí (y por qué evitarlo).

### Sección 5 · Lógica de negocio dentro de una rebanada
1. *Transaction script*: suficiente para empezar.
2. Señales de que una rebanada creció demasiado.
3. Empujar la lógica hacia el dominio.
4. Rebanadas con un dominio rico.
5. Lecturas optimizadas sin pasar por el dominio.

### Sección 6 · Pruebas, errores y combinaciones
1. Probar una rebanada de punta a punta.
2. Pruebas de arquitectura: las rebanadas no se importan entre sí.
3. Errores comunes: rebanadas gigantes y una carpeta "compartido" que se lo come todo.
4. Vertical Slice + monolito modular.
5. Vertical Slice + un dominio al estilo Clean/DDD.
6. En el frontend: organizar por funcionalidad (primera mirada a Feature-Sliced Design).
7. Cuándo no usarla.

### Sección 7 · ¿Qué arquitectura me conviene?
1. La tabla comparativa: N-capas, Clean, Hexagonal, Onion y Vertical Slice.
2. El mismo sistema de cinco formas: los árboles de carpetas lado a lado.
3. Cómo usar la herramienta "¿qué arquitectura me conviene?".

---

## 9. Tema 6 · Domain-Driven Design (v5)

### Sección 1 · El problema y el origen
1. Software que no habla el idioma del negocio.
2. Evans (2003) y el "libro azul".
3. Lo que llegó después: eventos de dominio, *Event Storming* y el DDD de hoy.
4. Dos mitades: estratégico y táctico.
5. DDD no es una arquitectura (y cómo se relaciona con las anteriores).

### Sección 2 · Descubrir el dominio
1. Expertos del dominio: con quién hay que hablar.
2. Destilar conocimiento: preguntas, ejemplos y escenarios.
3. *Event Storming* a lo grande: el viaje de un pedido.
4. *Event Storming* de procesos.
5. *Domain Storytelling*.
6. Del taller al modelo.

### Sección 3 · Lenguaje ubicuo
1. Qué es y qué no es.
2. El glosario del sistema de pedidos.
3. El lenguaje en el código: nombres, módulos y pruebas.
4. Cuando una palabra significa dos cosas: "pedido" para la cocina y para pagos.
5. Mantener el lenguaje vivo.

### Sección 4 · Subdominios
1. Dominio y subdominios.
2. El subdominio núcleo: donde está la ventaja.
3. Subdominios de soporte y genéricos.
4. Clasificar el sistema de pedidos.
5. Construir, comprar o contratar un servicio.
6. Los subdominios cambian con el tiempo.

### Sección 5 · *Bounded contexts*
1. Un solo modelo no sirve para todo.
2. Qué es un *bounded context*.
3. Contextos vs. subdominios.
4. Cómo encontrar las fronteras.
5. Los contextos del sistema de pedidos.
6. Contextos, equipos y la ley de Conway.

### Sección 6 · Integrar contextos: el mapa
1. Para qué sirve un mapa de contextos.
2. Socios y núcleo compartido.
3. Cliente-proveedor y conformista.
4. Capa anticorrupción: la pasarela de pago externa.
5. *Open host service* y lenguaje publicado.
6. Caminos separados.
7. Dibujar el mapa del sistema de pedidos.

### Sección 7 · Cuando la lógica es simple
1. No todo merece un modelo de dominio.
2. *Transaction script*.
3. *Active record*.
4. Elegir según el subdominio.

### Sección 8 · Entidades y *value objects*
1. Identidad vs. valor.
2. Entidades: identidad y ciclo de vida.
3. *Value objects*: Dinero, Dirección y Cantidad.
4. Inmutabilidad e igualdad por valor.
5. La obsesión por los tipos primitivos.
6. *Value objects* en TypeScript: tipos de marca y clases.

### Sección 9 · Agregados
1. Invariantes: reglas que siempre se cumplen.
2. Qué es un agregado y su raíz.
3. Diseñar el agregado Pedido.
4. Agregados pequeños.
5. Referenciar otros agregados por identidad.
6. Un agregado por transacción.
7. Concurrencia optimista con versiones.

### Sección 10 · Eventos, servicios, repositorios y fábricas
1. Eventos de dominio: algo que pasó.
2. Publicar y manejar eventos de dominio dentro del proceso.
3. Servicios de dominio: cuando la regla no es de nadie.
4. Repositorios: uno por agregado.
5. Fábricas: crear agregados válidos.
6. Servicios de aplicación vs. servicios de dominio.

### Sección 11 · Construir Pedidos a fondo
1. El modelo de Pedidos: de la pizarra al código.
2. El agregado Pedido con horario y mínimo de compra.
3. Cupones con condiciones.
4. Cancelar según el estado del pedido.
5. Eventos: `PedidoRealizado` y `PedidoCancelado`.
6. Probar el modelo: las reglas como especificaciones.
7. DDD en el frontend: *value objects* y reglas en el cliente.

### Sección 12 · Errores y cuándo no usarlo
1. DDD "solo táctico".
2. El modelo anémico.
3. Agregados gigantes.
4. DDD en un CRUD.
5. Refactorizar hacia un modelo más profundo.
6. Cuándo no usar DDD.

---

## 10. Tema 7 · Monolito modular (v6)

### Sección 1 · El problema y el origen
1. El monolito en capas de pedidos, seis meses después.
2. Monolito no es sinónimo de espagueti.
3. El monolito modular: una unidad de despliegue, módulos de negocio.
4. Por qué volvió a estar de moda.
5. Monolito modular vs. microservicios: la misma división, otro despliegue.

### Sección 2 · Las reglas
1. Un módulo por *bounded context*.
2. Cada módulo es dueño de sus datos.
3. La API pública de un módulo.
4. Sin ciclos entre módulos.
5. Cada módulo se organiza por dentro como quiera.

### Sección 3 · Diseñar los módulos del sistema
1. Del mapa de contextos a los módulos.
2. Menú y restaurantes.
3. Pedidos.
4. Pagos.
5. Cocina, Reparto y Notificaciones.
6. La estructura del monorepo.

### Sección 4 · Comunicación entre módulos
1. Llamadas a la API pública.
2. Eventos en un bus en memoria.
3. Cuándo llamar y cuándo publicar un evento.
4. Eventos de dominio vs. eventos de integración.
5. Consistencia entre módulos dentro del mismo proceso.

### Sección 5 · Construir el sistema completo
1. El módulo de Menú.
2. Pedidos se apoya en Menú (sin tocar su base de datos).
3. Pagos y el pago simulado.
4. Cocina reacciona a `PagoConfirmado`.
5. Reparto y Notificaciones.
6. El recorrido completo de un pedido (animación).
7. El panel del restaurante en el frontend.

### Sección 6 · Datos
1. Un esquema por módulo en PostgreSQL.
2. Consultas que cruzan módulos.
3. Transacciones dentro de un módulo y entre módulos.
4. Datos duplicados a propósito.
5. Migraciones por módulo.

### Sección 7 · Hacer cumplir las fronteras
1. Fronteras que se erosionan.
2. Pruebas de arquitectura por módulo.
3. Fronteras en el monorepo del frontend.
4. Documentar los módulos: C4 de componentes y ADR.
5. Medir la modularidad.

### Sección 8 · Errores y evolución
1. El monolito distribuido.
2. Módulos por capa técnica: el error más común.
3. Vertical Slice dentro de cada módulo.
4. Cuándo extraer un módulo como servicio.
5. Preparar un módulo para salir.
6. Cuándo no usar un monolito modular.

---

## 11. Tema 8 · CQRS (v7)

### Sección 1 · El problema y el origen
1. La pantalla de la cocina y el seguimiento del cliente.
2. Un modelo para escribir, otro para leer.
3. De CQS (Meyer) a CQRS (Young, 2010).
4. Qué no es CQRS.
5. Lo que ya hicimos sin saberlo en Vertical Slice.

### Sección 2 · Comandos y consultas
1. Comandos: la intención de cambiar algo.
2. Consultas: preguntas sin efectos secundarios.
3. Manejadores de comandos y de consultas.
4. Validar y responder un comando.
5. Separar dentro del mismo modelo vs. separar modelos.

### Sección 3 · Modelos de lectura
1. Proyecciones.
2. Vistas en la misma base de datos.
3. Una base de lectura separada (cuándo vale la pena).
4. Mantener las vistas sincronizadas con eventos.
5. Reconstruir una vista desde cero.

### Sección 4 · Construir la cocina y el seguimiento
1. El modelo de lectura de la cocina.
2. La pantalla de cocina en tiempo real (*Server-Sent Events*).
3. El seguimiento del pedido para el cliente.
4. Los comandos de la cocina: aceptar, preparar y marcar como listo.
5. La app de cocina en React.
6. Probar comandos y proyecciones.

### Sección 5 · Consistencia, errores y cuándo no usarlo
1. Consistencia eventual en la interfaz.
2. Leer lo que acabas de escribir.
3. Errores comunes: CQRS en todo el sistema y dos bases de datos sin motivo.
4. CQRS y Event Sourcing: amigos, no gemelos.
5. Ideas parecidas en el frontend.
6. Cuándo no usarlo.

---

## 12. Tema 9 · Event Sourcing (v7)

### Sección 1 · El problema y el origen
1. ¿Qué le pasó a este pago? La pregunta que el estado actual no responde.
2. Guardar lo que pasó, no cómo quedó.
3. Los eventos como fuente de verdad.
4. Orígenes: la contabilidad, los logs y Fowler (2005).
5. Event Sourcing vs. auditoría vs. eventos de integración.

### Sección 2 · Anatomía
1. Un flujo de eventos por agregado.
2. El almacén de eventos.
3. Reconstruir el estado aplicando eventos.
4. Comandos, decisiones y eventos.
5. Concurrencia: la versión esperada.
6. Diseñar buenos eventos.

### Sección 3 · Construir el historial de pagos
1. El agregado Pago con eventos.
2. La tabla de eventos en PostgreSQL.
3. Guardar y cargar un flujo.
4. Reembolsos y pagos fallidos.
5. La línea de tiempo del pago en la interfaz.

### Sección 4 · Proyecciones e instantáneas
1. Proyecciones: de eventos a vistas.
2. Proyecciones en vivo y en lote.
3. Instantáneas (*snapshots*) para flujos largos.
4. Publicar eventos hacia otros módulos.
5. Reproducir eventos para depurar.

### Sección 5 · Evolucionar los eventos
1. Los eventos son para siempre.
2. Versionar eventos.
3. *Upcasting*.
4. Datos personales y el derecho al olvido.
5. Corregir errores sin borrar la historia.

### Sección 6 · Pruebas, herramientas y cuándo no usarlo
1. Pruebas "dado, cuando, entonces".
2. Almacenes especializados: KurrentDB (antes EventStoreDB) y otros.
3. Errores comunes.
4. En el frontend: Redux y sus acciones.
5. Solo donde importa: Event Sourcing en una parte del sistema.
6. Cuándo no usarlo.

---

## 13. Tema 10 · Arquitectura orientada a eventos (v7)

### Sección 1 · El problema y el origen
1. Pedidos llama a Pagos, que llama a Cocina: el acoplamiento temporal.
2. Reaccionar en lugar de pedir.
3. Qué es una arquitectura orientada a eventos.
4. Topologías: con *broker* y con mediador.
5. Cuándo los eventos simplifican y cuándo complican.

### Sección 2 · Mensajes
1. Eventos, comandos y consultas como mensajes.
2. Notificación de evento vs. transferencia de estado.
3. Eventos de dominio vs. eventos de integración.
4. Colas, temas y suscripciones.
5. Diseñar el contenido de un evento y su esquema.

### Sección 3 · Garantías de entrega
1. Como máximo una vez, al menos una vez, exactamente una vez.
2. Duplicados e idempotencia.
3. El orden de los mensajes.
4. Errores, reintentos y colas de mensajes muertos.
5. Contratos y versionado de mensajes.

### Sección 4 · La saga de pago y cancelación
1. Por qué no hay una transacción que lo abarque todo.
2. Qué es una saga y qué son las compensaciones.
3. Coreografía: cada módulo reacciona.
4. Orquestación: un coordinador.
5. La saga de pago y cancelación del sistema.
6. Elegir entre coreografía y orquestación.
7. Correlación, procesos largos y tiempos de espera.

### Sección 5 · Del bus en memoria a RabbitMQ
1. El problema de publicar después de guardar.
2. El patrón Outbox en PostgreSQL.
3. El relé que vacía la bandeja de salida.
4. RabbitMQ: lo esencial.
5. Mover el bus del sistema a RabbitMQ.
6. *Inbox* e idempotencia en el consumidor.

### Sección 6 · Operación, frontend y cuándo no usarla
1. Seguir un evento por todo el sistema: trazas y correlación.
2. Probar flujos con eventos.
3. Errores comunes: cadenas de eventos imposibles de seguir.
4. Eventos en el frontend: buses y estado global.
5. Notificaciones en vivo a la app del cliente.
6. Cuándo no usarla.

---

## 14. Tema 11 · Escalabilidad y alta disponibilidad (v8)

Cómo se despliega y se opera el sistema para que aguante la carga y las fallas. Parte del monolito modular (tema 7) y escala **sin** microservicios; el tema 12 empieza donde este ya no alcanza.

### Sección 1 · El problema: la hora del almuerzo
1. Diez veces más pedidos en dos horas.
2. Escalabilidad, rendimiento, disponibilidad y elasticidad: no son lo mismo.
3. Latencia, *throughput* y percentiles.
4. Cálculos a mano alzada: cuántos pedidos, cuántas consultas, cuántos datos.
5. Medir antes de escalar: encontrar el cuello de botella.
6. ¿Hacen falta microservicios para escalar? Casi nunca.

### Sección 2 · Escalar la aplicación
1. Escalar vertical u horizontalmente.
2. Aplicaciones sin estado: sacar la sesión del servidor.
3. Balanceadores de carga: qué hacen y cómo reparten.
4. Chequeos de salud: sacar de la rotación una instancia enferma.
5. Varias copias del monolito modular detrás de un balanceador (Docker Compose).
6. Tareas en segundo plano y programadas cuando hay varias instancias.

### Sección 3 · Caché
1. Qué es una caché y por qué funciona.
2. Dónde cachear: navegador, CDN, aplicación y base de datos.
3. Estrategias: *cache-aside*, *read-through*, *write-through* y *write-behind*.
4. Invalidar: tiempo de vida, por evento y por versión.
5. Cachear el menú con Redis o Valkey.
6. Caché HTTP: `Cache-Control` y `ETag`.
7. Problemas: avalancha de peticiones, datos viejos y caché fría.
8. Qué no conviene cachear.

### Sección 4 · Escalar la base de datos
1. La base de datos, el cuello de botella de siempre.
2. Lo primero y más barato: índices y consultas.
3. *Pool* de conexiones.
4. Réplicas de lectura.
5. Leer de una réplica: el retraso de replicación y "leer lo que escribiste".
6. Particionado y *sharding*: cuándo hacen falta (casi nunca al principio).
7. Una base de lectura separada con CQRS (enlace al tema 8).

### Sección 5 · Alta disponibilidad
1. Qué significa "disponible": los nueves, SLA, SLO y SLI.
2. Puntos únicos de falla.
3. Redundancia: activo-pasivo y activo-activo.
4. Si se cae la base de datos: réplica, *failover* y promoción.
5. Respaldos y restauración: RPO y RTO.
6. Probar la recuperación: un respaldo que no se probó no existe.
7. Varias zonas y regiones, en una mirada.

### Sección 6 · Picos y protección
1. Colas para absorber los picos.
2. Limitar las peticiones (*rate limiting*) y sus algoritmos.
3. Contrapresión: rechazar a tiempo.
4. Tiempos de espera y reintentos con espera exponencial.
5. *Circuit breaker* (adelanto del tema 12).
6. Degradarse con elegancia: qué apagar cuando todo arde.

### Sección 7 · Datos distribuidos: lo justo
1. El teorema CAP, sin fórmulas.
2. PACELC: también se elige cuando no hay fallas.
3. Consistencia fuerte vs. eventual.
4. Idempotencia en un sistema que reintenta.
5. Relojes y orden: por qué no confiar en la hora.

### Sección 8 · Observabilidad y pruebas de carga
1. Logs, métricas y trazas.
2. Las métricas que importan: latencia, tráfico, errores y saturación.
3. Alertas que sirven.
4. Pruebas de carga: simular la hora del almuerzo con k6.
5. Leer los resultados y decidir.

### Sección 9 · Errores y cuándo no
1. Escalar antes de tiempo.
2. La caché como curita de un problema de diseño.
3. *Sharding* prematuro.
4. Elasticidad en la nube y su costo.
5. Escalar el frontend: CDN, recursos estáticos y renderizado.
6. Cuando esto ya no alcanza: el puente a Microservicios.

---

## 15. Tema 12 · Microservicios (v9)

### Sección 1 · El problema y el origen
1. Qué es un microservicio (y qué no).
2. Lewis y Fowler (2014) y la herencia de SOA.
3. Lo que se gana: despliegue independiente, autonomía y escala selectiva.
4. Lo que se paga: la red, los datos distribuidos y la operación.
5. El monolito modular como punto de partida.

### Sección 2 · ¿Son para ti?
1. *MonolithFirst*.
2. Tamaño del equipo y ley de Conway.
3. Señales de que sí y de que no.
4. Casos de vuelta atrás.
5. El "impuesto" de los microservicios.

### Sección 3 · Dividir
1. Dividir por subdominio y por *bounded context*.
2. El tamaño correcto: ni nano servicios ni mini monolitos.
3. Fuerzas que separan y fuerzas que juntan.
4. Qué servicios saldrían del sistema de pedidos.
5. El diagrama C4 de contenedores del sistema.

### Sección 4 · Comunicación
1. Síncrona: HTTP y gRPC.
2. Asíncrona: mensajes y eventos.
3. Cadenas de llamadas y disponibilidad.
4. Contratos y versionado de APIs.
5. Descubrimiento de servicios y configuración.
6. Elegir el estilo para cada interacción.

### Sección 5 · Datos
1. Una base de datos por servicio.
2. Consultas entre servicios: composición de API.
3. CQRS entre servicios: vistas replicadas.
4. Datos de referencia compartidos.
5. Reportes.

### Sección 6 · Transacciones
1. Por qué no usar transacciones distribuidas (2PC).
2. Sagas entre servicios.
3. Outbox entre servicios.
4. Falta de aislamiento y contramedidas.
5. Consistencia eventual para el usuario.

### Sección 7 · Extraer servicios del monolito modular
1. Estrategias de migración.
2. *Strangler Fig*.
3. *Branch by abstraction*.
4. Separar la base de datos.
5. Extraer Notificaciones: el primero y el más fácil.
6. Extraer Pagos.
7. Ejecución en paralelo y vuelta atrás.

### Sección 8 · Puertas de entrada
1. *API Gateway*.
2. *Backend for Frontend* (BFF).
3. Autenticación y autorización entre servicios.
4. Micro-frontends: primera mirada.
5. La app del repartidor.

### Sección 9 · Resiliencia y operación
1. Fallas parciales en cadena entre servicios.
2. *Circuit breaker* y *bulkhead* entre servicios.
3. Trazas distribuidas: seguir una petición por varios servicios.
4. La salud de los servicios.
5. Levantar el sistema con Docker Compose.
6. Desplegar un servicio sin tocar los demás.

### Sección 10 · Pruebas
1. La pirámide de pruebas en microservicios.
2. Pruebas de componente de un servicio.
3. Pruebas de contrato.
4. Pocas pruebas de extremo a extremo.
5. Probar en producción (con cuidado).

### Sección 11 · Serverless, errores y cuándo no usarlos
1. **Serverless:** funciones como servicio, cómo encajan con servicios y eventos, arranque en frío, dependencia del proveedor, depuración, cuándo sí y cuándo no.
2. El monolito distribuido.
3. Servicios demasiado pequeños.
4. Cuándo no usar microservicios.
5. Volver atrás: de microservicios a un monolito modular.

---

## 16. Tema 13 · Pruebas de arquitectura y evolución (cierre)

### Sección 1 · Funciones de aptitud
1. Qué es una función de aptitud.
2. Tipos: atómicas y holísticas, por evento y continuas.
3. La pirámide de pruebas de arquitectura.
4. Elegir qué vigilar a partir de los atributos de calidad.
5. Funciones de aptitud en el *pipeline* de CI.

### Sección 2 · Herramientas
1. dependency-cruiser a fondo.
2. eslint-plugin-boundaries a fondo.
3. Detectar ciclos.
4. Métricas de modularidad.
5. Visualizar las dependencias.
6. Lo mismo en otros lenguajes: ArchUnit, NetArchTest y ArchUnitNET.

### Sección 3 · Evolucionar sin romper
1. Deuda técnica: cuándo pagarla.
2. Refactorizar hacia otra arquitectura en pasos pequeños.
3. *Strangler Fig* dentro de un monolito.
4. La gran reescritura y por qué casi siempre falla.
5. Modernizar sistemas heredados.

### Sección 4 · El recorrido completo
1. Espagueti → capas → Clean → módulos → servicios (la animación central completa).
2. Los ADR de cada paso.
3. Qué arquitectura usar mañana en tu trabajo.
4. Para seguir aprendiendo.
5. Repaso final y reto integrador.

---

## 17. Ramal opcional · Arquitectura frontend (más adelante)

### Sección 1 · MVC, MVP y MVVM
1. Por qué el frontend tiene su propia arquitectura.
2. MVC.
3. MVP.
4. MVVM.
5. Dónde quedan React, Angular y Vue.

### Sección 2 · Flux y Redux
1. El flujo de datos en un solo sentido.
2. Flux.
3. Redux: acciones, reductores y *store*.
4. Estado del servidor vs. estado del cliente.
5. Alternativas: estado local, contextos y librerías ligeras.
6. Cuándo hace falta un estado global.

### Sección 3 · Arquitectura de componentes
1. Componentes de presentación y contenedores.
2. Composición.
3. *Hooks* y lógica reutilizable.
4. *Design systems* y librerías de componentes.
5. Fronteras entre componentes.

### Sección 4 · Feature-Sliced Design a fondo
1. Capas, *slices* y segmentos.
2. Las capas: app, pages, widgets, features, entities y shared.
3. La API pública de un *slice*.
4. Reglas de importación y el linter Steiger.
5. La app del cliente en Feature-Sliced Design.
6. Feature-Sliced Design vs. Clean en el frontend.

### Sección 5 · Micro-frontends
1. Qué son y qué problema resuelven.
2. Componer al compilar vs. al ejecutar.
3. *Module Federation*.
4. Comunicación y estado compartido.
5. Cuándo no usarlos.

### Sección 6 · BFF
1. Un backend para cada frontend.
2. BFF vs. *API Gateway*.
3. Construir el BFF de la app del cliente.
4. Errores y cuándo no usarlo.

---

## 18. Pendiente de esta propuesta

- [x] Revisar este temario con el usuario: **aprobado** el 2026-12-15.
- [ ] Leer el índice de *.NET Microservices Architecture* (no tiene marcadores) y de *Pro Microservices in .NET 10* (falló la extracción), si se quieren incluir.
- [ ] Antes de escribir cada tema de la v2 en adelante, repasar la investigación por si hubo novedades.
