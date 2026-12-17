// Quién lo creó (docs/decisiones.md): personas, obras y fuentes, en un solo archivo.
// De aquí salen la línea de tiempo de la portada, los autores de cada tema y la franja bajo el
// título de las lecciones.
//
// Reglas: cada atribución se verifica con una fuente al escribir la lección; si las fuentes discrepan
// en una fecha, se dice en la nota; si no hay un creador claro, la franja lo dice (sinAutor).

export interface Atribucion {
  /** Año (o rango, como «1968–1972») */
  anio: string;
  /** «Formulada por», «Idea de», «Popularizada por»… */
  verbo: string;
  /** Personas, ya unidas para mostrar («Mark Richards y Neal Ford») */
  quien: string;
  /** Nota corta con la obra, en HTML simple */
  nota: string;
  /** Fuente que respalda la atribución */
  fuente: { titulo: string; url: string };
  /** El concepto no tiene un creador claro: la franja lo dice en lugar de nombrar a alguien */
  sinAutor?: boolean;
}

/** Atribuciones por clave; las lecciones la indican en su campo `autoria`. */
export const ATRIBUCIONES: Record<string, Atribucion> = {
  // Fuentes revisadas el 2026-12-15
  'johnson-decisiones-caras': {
    anio: '2003',
    verbo: 'Idea de',
    quien: 'Ralph Johnson',
    nota: 'Martin Fowler la difundió en su columna <em>Who Needs an Architect?</em> (IEEE Software, 2003), escrita a partir de un correo de Johnson',
    fuente: { titulo: 'Who Needs an Architect? (PDF)', url: 'https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf' },
  },
  'booch-arquitectura-diseno': {
    anio: '2016',
    verbo: 'Frase atribuida a',
    quien: 'Grady Booch',
    nota: '«Toda arquitectura es diseño, pero no todo diseño es arquitectura». Circula desde hace años; Booch volvió a definir la arquitectura como las decisiones caras de cambiar en su charla de SATURN 2016',
    fuente: { titulo: 'Olaf Zimmermann, From Architectural Decisions to Design Decisions', url: 'https://medium.com/olzzio/from-architectural-decisions-to-design-decisions-f05f6d57032b' },
  },
  'richards-ford-leyes': {
    anio: '2020',
    verbo: 'Formuladas por',
    quien: 'Mark Richards y Neal Ford',
    nota: 'En el libro <em>Fundamentals of Software Architecture</em> (O’Reilly, 2020; segunda edición en 2025)',
    fuente: { titulo: 'O’Reilly', url: 'https://www.oreilly.com/library/view/fundamentals-of-software/9781098175504/' },
  },
  'fowler-quien-decide': {
    anio: '2003',
    verbo: 'Idea de',
    quien: 'Martin Fowler',
    nota: 'En <em>Who Needs an Architect?</em> contrasta al arquitecto que decide todo desde arriba con el que trabaja dentro del equipo y lo ayuda a decidir mejor',
    fuente: { titulo: 'Who Needs an Architect? (PDF)', url: 'https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf' },
  },
  // Fuentes revisadas el 2026-12-16 (secciones 3 a 6 de N-capas)
  'parnas-modulos': {
    anio: '1972',
    verbo: 'Idea de',
    quien: 'David Parnas',
    nota: 'En <em>On the Criteria To Be Used in Decomposing Systems into Modules</em> propone dividir un sistema según las decisiones que pueden cambiar, y no según los pasos del proceso',
    fuente: { titulo: 'Communications of the ACM, 1972', url: 'https://dl.acm.org/doi/10.1145/361598.361623' },
  },
  'constantine-cohesion': {
    anio: '1974',
    verbo: 'Formuladas por',
    quien: 'Larry Constantine',
    nota: 'Inventó las medidas de acoplamiento y cohesión a fines de los años 60, dentro del diseño estructurado; se publicaron en <em>Structured Design</em> (Stevens, Myers y Constantine, IBM Systems Journal, 1974)',
    fuente: { titulo: 'Structured Design, IBM Systems Journal', url: 'https://doi.org/10.1147/sj.132.0115' },
  },
  'page-jones-connascence': {
    anio: '1992',
    verbo: 'Idea de',
    quien: 'Meilir Page-Jones',
    nota: 'Llamó <em>connascence</em> a la dependencia entre dos partes que obliga a cambiarlas juntas, y la midió por su fuerza, su localidad y su grado',
    fuente: { titulo: 'Connascence (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Connascence' },
  },
  'martin-estabilidad': {
    anio: '1994',
    verbo: 'Métricas de',
    quien: 'Robert C. Martin',
    nota: 'En <em>Object Oriented Design Quality Metrics: An analysis of dependencies</em> (1994) define el acoplamiento aferente y eferente y la inestabilidad; las retoma en su libro de 2002',
    fuente: { titulo: 'Software package metrics (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Software_package_metrics' },
  },
  'martin-dip': {
    anio: '1996',
    verbo: 'Formulado por',
    quien: 'Robert C. Martin',
    nota: 'En el artículo <em>The Dependency Inversion Principle</em> (C++ Report, junio de 1996); más tarde pasó a ser la D de SOLID',
    fuente: { titulo: 'Dependency inversion principle (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Dependency_inversion_principle' },
  },
  'foote-yoder-barro': {
    anio: '1997',
    verbo: 'Popularizada por',
    quien: 'Brian Foote y Joseph Yoder',
    nota: 'En el artículo <em>Big Ball of Mud</em>, presentado en la conferencia PLoP de 1997; ellos atribuyen el nombre a Brian Marick',
    fuente: { titulo: 'Big Ball of Mud', url: 'http://www.laputan.org/mud/' },
  },
  'deutsch-falacias': {
    anio: '1994',
    verbo: 'Lista de',
    quien: 'L. Peter Deutsch',
    nota: 'Escribió siete falacias en Sun Microsystems en 1994, a partir de cuatro que ya habían notado Bill Joy y Dave Lyon; James Gosling sumó la octava más tarde',
    fuente: { titulo: 'Fallacies of distributed computing (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing' },
  },
  'brown-c4': {
    anio: '2006–2011',
    verbo: 'Creado por',
    quien: 'Simon Brown',
    nota: 'El modelo C4 para dibujar la arquitectura en cuatro niveles de zoom; su web oficial la escribe el propio Brown',
    fuente: { titulo: 'c4model.com', url: 'https://c4model.com/' },
  },
  'nygard-adr': {
    anio: '2011',
    verbo: 'Propuesto por',
    quien: 'Michael Nygard',
    nota: 'En el artículo <em>Documenting Architecture Decisions</em>, con el formato corto de título, contexto, decisión, estado y consecuencias',
    fuente: { titulo: 'Documenting Architecture Decisions', url: 'https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions' },
  },
  'conway-ley': {
    anio: '1968',
    verbo: 'Observada por',
    quien: 'Melvin Conway',
    nota: 'En <em>How Do Committees Invent?</em> (Datamation, abril de 1968): los sistemas copian la forma en que se comunican los equipos que los hacen',
    fuente: { titulo: 'How Do Committees Invent?', url: 'https://www.melconway.com/Home/Committees_Paper.html' },
  },
  'n-capas-sin-autor': {
    anio: 'Años 90',
    verbo: '',
    quien: '',
    nota: 'La arquitectura en capas creció con las aplicaciones cliente-servidor y se volvió común en los años 90, en muchas empresas a la vez',
    fuente: { titulo: 'Multitier architecture (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Multitier_architecture' },
    sinAutor: true,
  },
  'fowler-transaction-script': {
    anio: '2002',
    verbo: 'Nombrados por',
    quien: 'Martin Fowler',
    nota: '<em>Transaction script</em> y <em>domain model</em> son dos patrones de su libro <em>Patterns of Enterprise Application Architecture</em>',
    fuente: { titulo: 'Catálogo de PoEAA', url: 'https://martinfowler.com/eaaCatalog/transactionScript.html' },
  },
  'fowler-anemico': {
    anio: '2003',
    verbo: 'Nombre de',
    quien: 'Martin Fowler',
    nota: 'Llamó <em>Anemic Domain Model</em> a las clases del dominio que solo guardan datos, sin comportamiento',
    fuente: { titulo: 'AnemicDomainModel', url: 'https://martinfowler.com/bliki/AnemicDomainModel.html' },
  },
  // Fuentes revisadas el 2026-12-16 (tema Clean)
  'martin-clean': {
    anio: '2012',
    verbo: 'Propuesta por',
    quien: 'Robert C. Martin',
    nota: 'En el artículo <em>The Clean Architecture</em> de su blog, que junta Hexagonal, Onion, DCI y las ideas de Jacobson bajo una sola regla; la amplió en el libro <em>Clean Architecture</em> (2017)',
    fuente: { titulo: 'The Clean Architecture', url: 'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html' },
  },
  'martin-screaming': {
    anio: '2011',
    verbo: 'Idea de',
    quien: 'Robert C. Martin',
    nota: 'En <em>Screaming Architecture</em>: al mirar las carpetas de un sistema debería verse de qué trata, como al mirar el plano de una casa o de una biblioteca',
    fuente: { titulo: 'Screaming Architecture', url: 'https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html' },
  },
  'jacobson-ecb': {
    anio: '1992',
    verbo: 'Idea de',
    quien: 'Ivar Jacobson',
    nota: 'Su método OOSE, guiado por casos de uso, separa los objetos en entidades, controles y fronteras; Clean toma de ahí sus entidades y casos de uso',
    fuente: { titulo: 'Entity-control-boundary (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Entity-control-boundary' },
  },
  'martin-componentes': {
    anio: '1996',
    verbo: 'Principios de',
    quien: 'Robert C. Martin',
    nota: 'Los principios de cohesión (REP, CCP, CRP) y de acoplamiento (ADP, SDP, SAP) de los componentes, publicados en el <em>C++ Report</em> desde 1996 y reunidos después en sus libros',
    fuente: { titulo: 'Package principles (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Package_principles' },
  },
  'meszaros-humble': {
    anio: '2007',
    verbo: 'Patrón descrito por',
    quien: 'Gerard Meszaros',
    nota: 'El objeto humilde (<em>Humble Object</em>) en <em>xUnit Test Patterns</em>, a partir de ideas de Michael Feathers: lo difícil de probar se deja tan simple que casi no necesita pruebas',
    fuente: { titulo: 'Humble Object', url: 'http://xunitpatterns.com/Humble%20Object.html' },
  },
  'hombergs-mapeo': {
    anio: '2019',
    verbo: 'Estrategias de',
    quien: 'Tom Hombergs',
    nota: 'En <em>Get Your Hands Dirty on Clean Architecture</em> nombra y compara las formas de mapear entre capas: sin mapeo, en dos sentidos, completo y en un sentido',
    fuente: { titulo: 'reflectoring.io', url: 'https://reflectoring.io/book/' },
  },
  'evans-value-object': {
    anio: '2003',
    verbo: 'Popularizado por',
    quien: 'Eric Evans',
    nota: 'El <em>value object</em> es una de las piezas de <em>Domain-Driven Design</em>: un objeto que se define por su valor y no por una identidad',
    fuente: { titulo: 'ValueObject (Martin Fowler)', url: 'https://martinfowler.com/bliki/ValueObject.html' },
  },
  'fowler-unit-of-work': {
    anio: '2002',
    verbo: 'Patrón de',
    quien: 'Martin Fowler',
    nota: 'La unidad de trabajo, de <em>Patterns of Enterprise Application Architecture</em>: lleva la cuenta de lo que cambió y lo guarda todo junto',
    fuente: { titulo: 'Catálogo de PoEAA', url: 'https://martinfowler.com/eaaCatalog/unitOfWork.html' },
  },
  'fowler-dobles': {
    anio: '2007',
    verbo: 'Explicado por',
    quien: 'Martin Fowler',
    nota: 'En <em>Mocks Aren’t Stubs</em> (primera versión de 2004, revisada en 2007) separa los dobles de prueba que comprueban el estado de los que comprueban las llamadas',
    fuente: { titulo: 'Mocks Aren’t Stubs', url: 'https://martinfowler.com/articles/mocksArentStubs.html' },
  },
  'freeman-pryce-tdd': {
    anio: '2009',
    verbo: 'Descrito por',
    quien: 'Steve Freeman y Nat Pryce',
    nota: 'En <em>Growing Object-Oriented Software, Guided by Tests</em>: empezar por una prueba desde afuera e ir hacia adentro, descubriendo las interfaces que hacen falta',
    fuente: { titulo: 'growing-object-oriented-software.com', url: 'http://www.growing-object-oriented-software.com/' },
  },
  'cohn-piramide': {
    anio: '2009',
    verbo: 'Idea de',
    quien: 'Mike Cohn',
    nota: 'La pirámide de pruebas, en su libro <em>Succeeding with Agile</em>: muchas pruebas pequeñas abajo y pocas de extremo a extremo arriba',
    fuente: { titulo: 'TestPyramid (Martin Fowler)', url: 'https://martinfowler.com/bliki/TestPyramid.html' },
  },
  // Fuentes revisadas el 2026-12-16 (tema Hexagonal)
  'cockburn-hexagonal': {
    anio: '2005',
    verbo: 'Idea de',
    quien: 'Alistair Cockburn',
    nota: 'En el artículo <em>Hexagonal Architecture</em> (fechado el 4 de septiembre de 2005), también llamado <em>Ports and Adapters</em>; en 2024 publicó el libro <em>Hexagonal Architecture Explained</em> con Juan Manuel Garrido de Paz',
    fuente: { titulo: 'Hexagonal Architecture', url: 'https://alistair.cockburn.us/hexagonal-architecture/' },
  },
  'cockburn-actores': {
    anio: '2005',
    verbo: 'Términos de',
    quien: 'Alistair Cockburn',
    nota: 'En <em>Hexagonal Architecture</em> llama actor primario al que maneja la aplicación y secundario al que la aplicación maneja; dice que los adaptadores también podrían llamarse <em>driving</em> y <em>driven</em>',
    fuente: { titulo: 'Hexagonal Architecture', url: 'https://alistair.cockburn.us/hexagonal-architecture/' },
  },
  'cockburn-dependencia-configurable': {
    anio: '2005–2024',
    verbo: 'Nombrada por',
    quien: 'Alistair Cockburn',
    nota: 'El artículo de 2005 ya pasa el repositorio por el constructor y cita la inyección de dependencias; el nombre <em>Configurable Dependency</em> lo usó después, y en 2023 lo cambió por <em>Configurable Receiver</em>',
    fuente: { titulo: 'Juan Manuel Garrido de Paz, Hexagonal Architecture', url: 'https://jmgarridopaz.github.io/content/hexagonalarchitecture-ig/intro.html' },
  },
  'cockburn-pruebas': {
    anio: '2005',
    verbo: 'Idea de',
    quien: 'Alistair Cockburn',
    nota: 'La intención del patrón, según <em>Hexagonal Architecture</em>: que la aplicación pueda ser manejada por igual por usuarios, programas, pruebas automáticas o scripts, y probarse aislada de sus dispositivos y bases de datos',
    fuente: { titulo: 'Hexagonal Architecture', url: 'https://alistair.cockburn.us/hexagonal-architecture/' },
  },
  // Fuentes revisadas el 2026-12-16 (tema Onion)
  'palermo-onion': {
    anio: '2008',
    verbo: 'Idea de',
    quien: 'Jeffrey Palermo',
    nota: 'En <em>The Onion Architecture</em> (29 de julio de 2008); él mismo dice que no es del todo nueva y la relaciona con Hexagonal, pero la propone como un patrón con nombre',
    fuente: { titulo: 'The Onion Architecture, parte 1', url: 'https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/' },
  },
  'palermo-reglas': {
    anio: '2008–2013',
    verbo: 'Reglas de',
    quien: 'Jeffrey Palermo',
    nota: 'Las cuatro reglas de Onion, que repasó en 2013 en <em>Onion Architecture: Part 4 – After Four Years</em>',
    fuente: { titulo: 'Onion Architecture: Part 4 – After Four Years', url: 'https://jeffreypalermo.com/2013/08/onion-architecture-part-4-after-four-years/' },
  },
  'graca-explicita': {
    anio: '2017',
    verbo: 'Nombrada por',
    quien: 'Herberto Graça',
    nota: 'En <em>Explicit Architecture</em> junta las capas de DDD, puertos y adaptadores, Onion, Clean y CQRS en un solo modelo',
    fuente: { titulo: 'DDD, Hexagonal, Onion, Clean, CQRS… How I put it all together', url: 'https://herbertograca.com/2017/11/16/explicit-architecture-01-ddd-hexagonal-onion-clean-cqrs-how-i-put-it-all-together/' },
  },
  // Fuentes revisadas el 2026-12-16 (tema Vertical Slice)
  'bogard-slices': {
    anio: '2018',
    verbo: 'Idea de',
    quien: 'Jimmy Bogard',
    nota: 'En <em>Vertical Slice Architecture</em> (19 de abril de 2018): acoplar a lo largo del eje del cambio, minimizar el acoplamiento entre rebanadas y maximizarlo dentro de cada una. El artículo no depende de ninguna librería',
    fuente: { titulo: 'Vertical Slice Architecture', url: 'https://www.jimmybogard.com/vertical-slice-architecture/' },
  },
  'feature-sliced-design': {
    anio: 'v2.1',
    verbo: 'Metodología de',
    quien: 'la comunidad de Feature-Sliced Design',
    nota: 'Capas app, pages, widgets, features, entities y shared; la capa <em>processes</em> está obsoleta',
    fuente: { titulo: 'Feature-Sliced Design: Overview', url: 'https://feature-sliced.design/docs/get-started/overview' },
  },
  // Fuentes revisadas el 2026-12-16 (tema DDD)
  'evans-ddd': {
    anio: '2003',
    verbo: 'Libro de',
    quien: 'Eric Evans',
    nota: '<em>Domain-Driven Design: Tackling Complexity in the Heart of Software</em>, el «libro azul». La edición lleva fecha de 2004 y así lo cita el propio Evans',
    fuente: { titulo: 'DDD Reference (Domain Language)', url: 'https://www.domainlanguage.com/ddd/reference/' },
  },
  'evans-referencia': {
    anio: '2015',
    verbo: 'Resumen de',
    quien: 'Eric Evans',
    nota: 'La <em>DDD Reference</em> resume los patrones del libro y marca como nuevos los eventos de dominio, los socios (<em>partnership</em>) y la gran bola de barro',
    fuente: { titulo: 'DDD Reference', url: 'https://www.domainlanguage.com/ddd/reference/' },
  },
  'brandolini-event-storming': {
    anio: '2013',
    verbo: 'Taller creado por',
    quien: 'Alberto Brandolini',
    nota: 'Presentó <em>Event Storming</em> en su blog el 18 de noviembre de 2013: un taller para explorar dominios complejos con notas adhesivas',
    fuente: { titulo: 'Introducing Event Storming', url: 'https://ziobrando.blogspot.com/2013/11/introducing-event-storming.html' },
  },
  'hofer-schwentner-storytelling': {
    anio: '2022',
    verbo: 'Método de',
    quien: 'Stefan Hofer y Henning Schwentner',
    nota: 'Autores del primer libro sobre <em>Domain Storytelling</em> (Addison-Wesley, 2022)',
    fuente: { titulo: 'domainstorytelling.org', url: 'https://domainstorytelling.org/book' },
  },
  'vernon-agregados': {
    anio: '2011',
    verbo: 'Reglas de',
    quien: 'Vaughn Vernon',
    nota: 'En <em>Effective Aggregate Design</em>: modelar invariantes verdaderas en fronteras de consistencia, agregados pequeños, referencias por identidad y consistencia eventual fuera de la frontera',
    fuente: { titulo: 'Effective Aggregate Design', url: 'https://www.dddcommunity.org/library/vernon_2011/' },
  },
  'fowler-active-record': {
    anio: '2002',
    verbo: 'Patrón descrito por',
    quien: 'Martin Fowler',
    nota: 'En <em>Patterns of Enterprise Application Architecture</em>: un objeto que envuelve una fila de una tabla y le agrega lógica',
    fuente: { titulo: 'Active Record (catálogo de PoEAA)', url: 'https://martinfowler.com/eaaCatalog/activeRecord.html' },
  },
  'conway': {
    anio: '1968',
    verbo: 'Ley de',
    quien: 'Melvin Conway',
    nota: 'Publicada en <em>Datamation</em> en abril de 1968: el diseño de un sistema copia la estructura de comunicación de la organización que lo hace',
    fuente: { titulo: "Conway's Law", url: 'https://www.melconway.com/Home/Conways_Law.html' },
  },
  'fowler-monolith-first': {
    anio: '2015',
    verbo: 'Propuesto por',
    quien: 'Martin Fowler',
    nota: 'En <em>Monolith First</em> (3 de junio de 2015): empezar con un monolito bien modularizado y separar servicios solo cuando las fronteras estén claras',
    fuente: { titulo: 'Monolith First', url: 'https://martinfowler.com/bliki/MonolithFirst.html' },
  },
  'fowler-premium': {
    anio: '2015',
    verbo: 'Descrito por',
    quien: 'Martin Fowler',
    nota: 'En <em>Microservice Premium</em> (13 de mayo de 2015): los microservicios cobran un sobrecosto que solo se justifica cuando el sistema es demasiado complejo para un monolito',
    fuente: { titulo: 'Microservice Premium', url: 'https://martinfowler.com/bliki/MicroservicePremium.html' },
  },
  'lewis-fowler-microservicios': {
    anio: '2014',
    verbo: 'Definido por',
    quien: 'James Lewis y Martin Fowler',
    nota: 'En <em>Microservices</em> (25 de marzo de 2014): servicios pequeños, desplegables por separado y organizados alrededor de capacidades del negocio',
    fuente: { titulo: 'Microservices', url: 'https://martinfowler.com/articles/microservices.html' },
  },
  'westeinde-shopify': {
    anio: '2019',
    verbo: 'Contado por',
    quien: 'Kirsten Westeinde (Shopify)',
    nota: 'En <em>Deconstructing the Monolith</em> (21 de febrero de 2019): Shopify eligió convertir su monolito en un monolito modular en vez de pasar a microservicios',
    fuente: { titulo: 'Deconstructing the Monolith', url: 'https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity' },
  },
  'grzybek-modular': {
    anio: '2019',
    verbo: 'Explicado por',
    quien: 'Kamil Grzybek',
    nota: 'En <em>Modular Monolith: A Primer</em> (2 de diciembre de 2019): un monolito es una sola unidad de despliegue; la modularidad es otra propiedad, independiente de esa',
    fuente: { titulo: 'Modular Monolith: A Primer', url: 'https://www.kamilgrzybek.com/blog/posts/modular-monolith-primer' },
  },
  'noonan-segment': {
    anio: '2018',
    verbo: 'Contado por',
    quien: 'Alexandra Noonan (Segment)',
    nota: 'En <em>Goodbye Microservices</em> (10 de julio de 2018): Segment volvió a juntar en uno sus cientos de microservicios porque la complejidad operativa los superó',
    fuente: { titulo: 'Goodbye Microservices', url: 'https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices' },
  },
  'meyer-cqs': {
    anio: '1988',
    verbo: 'Principio de',
    quien: 'Bertrand Meyer',
    nota: 'En <em>Object-Oriented Software Construction</em>: cada método debe ser un comando que cambia el estado o una consulta que devuelve datos, pero no las dos cosas',
    fuente: { titulo: 'Command Query Separation (Martin Fowler)', url: 'https://martinfowler.com/bliki/CommandQuerySeparation.html' },
  },
  'dahan-cqrs': {
    anio: '2009',
    verbo: 'Explicado por',
    quien: 'Udi Dahan',
    nota: 'En <em>Clarified CQRS</em> (9 de diciembre de 2009): separar consultas y comandos en sistemas colaborativos; Event Sourcing es solo una forma posible de procesar los comandos',
    fuente: { titulo: 'Clarified CQRS', url: 'https://udidahan.com/2009/12/09/clarified-cqrs/' },
  },
  'young-cqrs': {
    anio: '2010',
    verbo: 'Nombrado y descrito por',
    quien: 'Greg Young',
    nota: 'En <em>CQRS Documents</em> (noviembre de 2010): parte del principio de Meyer y divide un objeto en dos, uno con los comandos y otro con las consultas',
    fuente: { titulo: 'CQRS Documents', url: 'https://cqrs.wordpress.com/wp-content/uploads/2010/11/cqrs_documents.pdf' },
  },
  'fowler-cqrs': {
    anio: '2011',
    verbo: 'Advertencia de',
    quien: 'Martin Fowler',
    nota: 'En <em>CQRS</em> (14 de julio de 2011): un modelo para actualizar y otro para consultar; útil en algunos contextos, pero para la mayoría de los sistemas agrega una complejidad riesgosa',
    fuente: { titulo: 'CQRS', url: 'https://martinfowler.com/bliki/CQRS.html' },
  },
  'fowler-event-sourcing': {
    anio: '2005',
    verbo: 'Descrito por',
    quien: 'Martin Fowler',
    nota: 'En <em>Event Sourcing</em> (12 de diciembre de 2005): guardar cada cambio como un evento para poder reconstruir el estado y consultar el pasado; usa la contabilidad y el control de versiones como ejemplos',
    fuente: { titulo: 'Event Sourcing', url: 'https://martinfowler.com/eaaDev/EventSourcing.html' },
  },
  'fowler-event-driven': {
    anio: '2017',
    verbo: 'Distinguido por',
    quien: 'Martin Fowler',
    nota: 'En <em>What do you mean by “Event-Driven”?</em> (7 de febrero de 2017): notificación de eventos, transferencia de estado por eventos, Event Sourcing y CQRS son patrones distintos que suelen confundirse',
    fuente: { titulo: 'What do you mean by “Event-Driven”?', url: 'https://martinfowler.com/articles/201701-event-driven.html' },
  },
  'young-versionado': {
    anio: '2017',
    verbo: 'Explicado por',
    quien: 'Greg Young',
    nota: 'En <em>Versioning in an Event Sourced System</em>: cómo evolucionar eventos que se guardan para siempre (versiones por tipo, esquemas débiles, copiar y reemplazar)',
    fuente: { titulo: 'Versioning in an Event Sourced System', url: 'https://leanpub.com/esversioning' },
  },
  'garcia-molina-sagas': {
    anio: '1987',
    verbo: 'Propuesto por',
    quien: 'Hector Garcia-Molina y Kenneth Salem',
    nota: 'En <em>Sagas</em> (SIGMOD 1987, Universidad de Princeton): partir una transacción larga en transacciones locales que se confirman por separado, deshaciendo con transacciones compensatorias si el proceso no puede terminar',
    fuente: { titulo: 'Princeton, informe técnico TR-070-87: Sagas', url: 'https://www.cs.princeton.edu/research/techreps/598' },
  },
  'richards-topologias': {
    anio: '2015',
    verbo: 'Descrito por',
    quien: 'Mark Richards',
    nota: 'En <em>Software Architecture Patterns</em> (O’Reilly, 2015) describe dos topologías de la arquitectura orientada a eventos: con mediador, para orquestar varios pasos, y con broker, para encadenar eventos sin coordinador central',
    fuente: { titulo: 'Software Architecture Patterns, capítulo 2', url: 'https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/ch02.html' },
  },
  'brewer-cap': {
    anio: '2000',
    verbo: 'Conjeturado por',
    quien: 'Eric Brewer',
    nota: 'En una charla invitada en PODC 2000: un servicio distribuido no puede garantizar a la vez consistencia, disponibilidad y tolerancia a particiones. Seth Gilbert y Nancy Lynch lo demostraron formalmente en 2002',
    fuente: { titulo: 'Gilbert y Lynch, Brewer’s Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services (SIGACT News, 2002)', url: 'https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf' },
  },
  'abadi-pacelc': {
    anio: '2012',
    verbo: 'Propuesto por',
    quien: 'Daniel Abadi',
    nota: 'En <em>Consistency Tradeoffs in Modern Distributed Database System Design</em> (IEEE Computer, febrero de 2012): además de CAP, sin particiones también se elige entre latencia y consistencia',
    fuente: { titulo: 'ODBMS.org, Consistency Tradeoffs in Modern Distributed Database System Design', url: 'https://www.odbms.org/2012/01/consistency-tradeoffs-in-modern-distributed-database-system-design/' },
  },
  'lamport-relojes': {
    anio: '1978',
    verbo: 'Descrito por',
    quien: 'Leslie Lamport',
    nota: 'En <em>Time, Clocks, and the Ordering of Events in a Distributed System</em> (Communications of the ACM, julio de 1978): la relación «ocurrió antes» y los relojes lógicos',
    fuente: { titulo: 'Microsoft Research, Time, Clocks and the Ordering of Events in a Distributed System', url: 'https://www.microsoft.com/en-us/research/publication/time-clocks-ordering-events-distributed-system/' },
  },
  'google-senales': {
    anio: '2017',
    verbo: 'Nombradas por',
    quien: 'Rob Ewaschuk (Google SRE)',
    nota: 'En el capítulo <em>Monitoring Distributed Systems</em> del libro de SRE de Google, editado por Betsy Beyer: las cuatro señales doradas son latencia, tráfico, errores y saturación',
    fuente: { titulo: 'Google SRE Book, Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' },
  },
  'fowler-circuit-breaker': {
    anio: '2014',
    verbo: 'Explicado por',
    quien: 'Martin Fowler',
    nota: 'En <em>CircuitBreaker</em> (6 de marzo de 2014), donde señala que el libro <em>Release It!</em> de Michael Nygard popularizó el patrón para evitar fallos en cascada',
    fuente: { titulo: 'CircuitBreaker', url: 'https://martinfowler.com/bliki/CircuitBreaker.html' },
  },
  'fowler-strangler': {
    anio: '2024',
    verbo: 'Nombrado por',
    quien: 'Martin Fowler',
    nota: 'En <em>Strangler Fig</em> (versión del 22 de agosto de 2024, que reemplaza su antiguo artículo <em>Strangler Application</em>): reemplazar un sistema poco a poco, como la higuera estranguladora que vio en Queensland en 2001',
    fuente: { titulo: 'Strangler Fig', url: 'https://martinfowler.com/bliki/StranglerFigApplication.html' },
  },
  'hammant-branch': {
    anio: '2014',
    verbo: 'Nombrado por',
    quien: 'Paul Hammant',
    nota: 'Según Martin Fowler en <em>BranchByAbstraction</em> (7 de enero de 2014), Paul Hammant introdujo el nombre al defender el desarrollo en una sola rama, y atribuye la idea original a Stacy Curl',
    fuente: { titulo: 'BranchByAbstraction', url: 'https://martinfowler.com/bliki/BranchByAbstraction.html' },
  },
  'newman-bff': {
    anio: '2015',
    verbo: 'Descrito por',
    quien: 'Sam Newman',
    nota: 'En <em>Pattern: Backends For Frontends</em> (18 de noviembre de 2015), donde cuenta que vio el patrón en REA y SoundCloud y que Phil Calçado le dio el nombre',
    fuente: { titulo: 'Pattern: Backends For Frontends', url: 'https://samnewman.io/patterns/architectural/bff/' },
  },
  'jackson-micro-frontends': {
    anio: '2019',
    verbo: 'Descrito por',
    quien: 'Cam Jackson',
    nota: 'En <em>Micro Frontends</em>, publicado en martinfowler.com en junio de 2019',
    fuente: { titulo: 'Micro Frontends', url: 'https://martinfowler.com/articles/micro-frontends.html' },
  },
  'robinson-contratos': {
    anio: '2006',
    verbo: 'Descrito por',
    quien: 'Ian Robinson',
    nota: 'En <em>Consumer-Driven Contracts: A Service Evolution Pattern</em> (12 de junio de 2006): los consumidores expresan lo que esperan de un servicio y el proveedor lo verifica',
    fuente: { titulo: 'Consumer-Driven Contracts', url: 'https://martinfowler.com/articles/consumerDrivenContracts.html' },
  },
  // Fuentes revisadas el 2026-12-16 (Pruebas y evolución)
  'ford-aptitud': {
    anio: '2017',
    verbo: 'Propuestas por',
    quien: 'Neal Ford, Rebecca Parsons y Patrick Kua',
    nota: 'En <em>Building Evolutionary Architectures</em> (O’Reilly, 2017; segunda edición en 2022 con Pramod Sadalage) toman de los algoritmos genéticos la idea de «función de aptitud» para vigilar las características de una arquitectura',
    fuente: { titulo: 'O’Reilly, capítulo 2: Fitness Functions', url: 'https://www.oreilly.com/library/view/building-evolutionary-architectures/9781491986356/ch02.html' },
  },
  'cunningham-deuda': {
    anio: '1992',
    verbo: 'Metáfora de',
    quien: 'Ward Cunningham',
    nota: 'En su informe de experiencia <em>The WyCash Portfolio Management System</em> (OOPSLA 1992) compara el código inmaduro con pedir un préstamo que hay que devolver',
    fuente: { titulo: 'OOPSLA ’92 (c2.com)', url: 'https://c2.com/doc/oopsla92.html' },
  },
  'spolsky-reescritura': {
    anio: '2000',
    verbo: 'Argumento de',
    quien: 'Joel Spolsky',
    nota: 'En <em>Things You Should Never Do, Part I</em> usa el caso de Netscape para argumentar contra reescribir un producto desde cero',
    fuente: { titulo: 'Joel on Software', url: 'https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/' },
  },
  'feathers-legado': {
    anio: '2004',
    verbo: 'Definición de',
    quien: 'Michael Feathers',
    nota: 'En <em>Working Effectively with Legacy Code</em> (Prentice Hall, 2004) llama código heredado al código sin pruebas, y propone técnicas para ponerlo bajo prueba antes de cambiarlo',
    fuente: { titulo: 'O’Reilly', url: 'https://www.oreilly.com/library/view/-/0131177052/' },
  },
  // Fuentes revisadas el 2026-12-16 (Frontend)
  'reenskaug-mvc': {
    anio: '1979',
    verbo: 'Creado por',
    quien: 'Trygve Reenskaug',
    nota: 'Lo definió en dos notas técnicas de 1979 (<em>Thing-Model-View-Editor</em> en mayo y <em>Models–Views–Controllers</em> en diciembre), escritas como investigador visitante en Xerox PARC',
    fuente: { titulo: 'The original MVC reports (Universidad de Oslo)', url: 'https://www.duo.uio.no/handle/10852/9621' },
  },
  'potel-mvp': {
    anio: '1996',
    verbo: 'Descrito por',
    quien: 'Mike Potel',
    nota: 'En <em>MVP: Model-View-Presenter. The Taligent Programming Model for C++ and Java</em>; el modelo venía del entorno CommonPoint de Taligent',
    fuente: { titulo: 'Portafolio de Mike Potel', url: 'https://www.wildcrest.com/Potel/Portfolio/Portfolio.htm' },
  },
  'gossman-mvvm': {
    anio: '2005',
    verbo: 'Presentado por',
    quien: 'John Gossman',
    nota: 'En <em>Introduction to Model/View/ViewModel pattern for building WPF apps</em>, en su blog de Microsoft; el equipo de Expression Blend ya lo usaba',
    fuente: { titulo: 'Archivo de blogs de Microsoft', url: 'https://learn.microsoft.com/en-us/archive/blogs/johngossman/introduction-to-modelviewviewmodel-pattern-for-building-wpf-apps' },
  },
  'facebook-flux': {
    anio: '2014',
    verbo: 'Presentado por',
    quien: 'Facebook (Jing Chen y Bill Fisher)',
    nota: 'Jing Chen lo presentó en F8 2014; Bill Fisher y Jing Chen lo describieron en el blog de React como una arquitectura de flujo de datos en un solo sentido',
    fuente: { titulo: 'Blog de React, mayo de 2014', url: 'https://legacy.reactjs.org/blog/2014/05/06/flux.html' },
  },
  'abramov-redux': {
    anio: '2015',
    verbo: 'Creado por',
    quien: 'Dan Abramov y Andrew Clark',
    nota: 'Abramov empezó Redux a mediados de 2015 para mostrar la depuración con viaje en el tiempo; Clark, autor de Flummox, colaboró en la API. Toma ideas de Flux y de Elm',
    fuente: { titulo: 'A (Brief) History of Redux', url: 'https://redux.js.org/understanding/history-and-design/history-of-redux' },
  },
  'abramov-contenedores': {
    anio: '2015',
    verbo: 'Difundido por',
    quien: 'Dan Abramov',
    nota: 'En <em>Presentational and Container Components</em>; el propio artículo dice que el patrón circulaba con otros nombres y, en 2019, agregó que con los hooks ya no lo recomienda como regla',
    fuente: { titulo: 'Medium', url: 'https://medium.com/@dan_abramov/7ca2f9a7c7d0' },
  },
};

/** Un momento clave de la línea de tiempo de la portada («Nadie la inventó sola»). */
export interface Hito {
  anio: string;
  /** Obra o idea */
  obra: string;
  quien: string;
  /** Una frase sobre qué aportó */
  texto: string;
  /** Slug del tema al que lleva */
  tema: string;
  fuente: { titulo: string; url: string };
}

/**
 * Hitos de la portada, en orden. Son los momentos clave; cada tema presenta a todos sus autores.
 * Fuentes revisadas el 2026-12-15.
 */
export const HITOS: Hito[] = [
  { anio: '1968', obra: 'How Do Committees Invent?', quien: 'Melvin Conway', texto: 'Los sistemas copian la forma en que se comunican los equipos que los hacen.', tema: 'microservicios', fuente: { titulo: 'Datamation, abril de 1968', url: 'https://www.melconway.com/Home/Committees_Paper.html' } },
  { anio: '1972', obra: 'Dividir en módulos', quien: 'David Parnas', texto: 'Separar el sistema según lo que puede cambiar, no según los pasos del proceso.', tema: 'n-capas', fuente: { titulo: 'Communications of the ACM, 1972', url: 'https://dl.acm.org/doi/10.1145/361598.361623' } },
  { anio: '2003', obra: 'Domain-Driven Design', quien: 'Eric Evans', texto: 'El modelo del negocio y su lenguaje en el centro del diseño.', tema: 'ddd', fuente: { titulo: 'Domain Language', url: 'https://www.domainlanguage.com/ddd/' } },
  { anio: '2005', obra: 'Puertos y adaptadores', quien: 'Alistair Cockburn', texto: 'La aplicación en el centro; la web y la base de datos, enchufadas por fuera.', tema: 'hexagonal', fuente: { titulo: 'Hexagonal Architecture', url: 'https://alistair.cockburn.us/hexagonal-architecture/' } },
  { anio: '2008', obra: 'Onion Architecture', quien: 'Jeffrey Palermo', texto: 'Capas en anillos, con el dominio en el medio.', tema: 'onion', fuente: { titulo: 'The Onion Architecture, parte 1', url: 'https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/' } },
  { anio: '2012', obra: 'The Clean Architecture', quien: 'Robert C. Martin', texto: 'Junta Hexagonal y Onion bajo una sola regla: las dependencias apuntan hacia adentro.', tema: 'clean', fuente: { titulo: 'The Clean Code Blog', url: 'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html' } },
  { anio: '2014', obra: 'Microservices', quien: 'James Lewis y Martin Fowler', texto: 'Ponen nombre y rasgos a los sistemas hechos de servicios pequeños.', tema: 'microservicios', fuente: { titulo: 'martinfowler.com', url: 'https://martinfowler.com/articles/microservices.html' } },
  { anio: '2018', obra: 'Vertical Slice Architecture', quien: 'Jimmy Bogard', texto: 'Organizar el código por funcionalidad en lugar de por capas técnicas.', tema: 'vertical-slice', fuente: { titulo: 'jimmybogard.com', url: 'https://www.jimmybogard.com/vertical-slice-architecture/' } },
];
