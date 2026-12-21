// Proyectos descargables de cada tema. Los .zip los arma herramientas/proyectos.mjs a partir de
// proyectos/<carpeta>/{inicio,final}. Para publicar el proyecto de otro tema, se agrega aquí su entrada.

export interface Proyecto {
  /** Carpeta dentro de proyectos/ y nombre de los .zip */
  carpeta: string;
  /** Sección del tema que construye el proyecto (su primera lección es «El proyecto») */
  seccion: string;
  /** Qué falta en el punto de partida */
  falta: string;
  /** Tecnologías, para la página Proyectos */
  stack: string;
}

export const PROYECTOS: Record<string, Proyecto> = {
  'n-capas': {
    carpeta: '01-fundamentos-n-capas',
    seccion: 'construir-el-sistema-de-pedidos',
    falta: 'La capa de pedidos de la API está por escribir y sus pruebas, en rojo.',
    stack: 'Node · Express · Drizzle · PostgreSQL · React · Vite',
  },
  clean: {
    carpeta: '02-clean',
    seccion: 'construir-el-nucleo-de-pedidos',
    falta: 'El núcleo (las entidades y los casos de uso) está por escribir y sus pruebas, en rojo.',
    stack: 'Node · Express · Drizzle · PostgreSQL · React · Vite',
  },
  hexagonal: {
    carpeta: '03-hexagonal',
    seccion: 'construir-pedidos-con-puertos-y-adaptadores',
    falta: 'Los puertos ya están escritos. Faltan los casos de uso, las rutas de Hono y la línea de comandos, con sus pruebas en rojo.',
    stack: 'Node · Express y Hono · Drizzle · PostgreSQL · React · Vite',
  },
  onion: {
    carpeta: '04-onion',
    seccion: 'construir-pedidos-en-capas-de-cebolla',
    falta: 'Los anillos ya están armados. Faltan el costo de envío y los cupones, de adentro hacia afuera, con sus pruebas en rojo.',
    stack: 'Node · Hono · Drizzle · PostgreSQL · React · Vite',
  },
  'vertical-slice': {
    carpeta: '05-vertical-slice',
    seccion: 'construir-pedidos-por-funcionalidades',
    falta: 'Ver un pedido ya está, como ejemplo. Faltan las rebanadas de listar, cancelar, realizar y los cupones, y el pipeline.',
    stack: 'Node · Hono · Drizzle · PostgreSQL · React · Vite',
  },
  ddd: {
    carpeta: '06-ddd',
    seccion: 'construir-pedidos-a-fondo',
    falta: 'Los contextos, sus fronteras y los eventos ya están. Falta el modelo de Pedidos: horario, cupones, cancelación, versión y reembolsos.',
    stack: 'Node · Hono · Drizzle · PostgreSQL · React · Vite',
  },
  'monolito-modular': {
    carpeta: '07-monolito-modular',
    seccion: 'construir-el-sistema-completo',
    falta: 'Los seis módulos ya tienen sus tablas y sus rutas. Falta lo que los une: la API de Menú, el bus, el outbox y las reacciones, con sus pruebas en rojo.',
    stack: 'Node · Hono · Drizzle · PostgreSQL · React · Vite',
  },
  cqrs: {
    carpeta: '08-cqrs',
    seccion: 'construir-la-cocina-y-el-seguimiento',
    falta: 'El monolito modular ya está. Faltan la comanda, las dos proyecciones y la app de la cocina, con sus pruebas en rojo.',
    stack: 'Node · Hono · Drizzle · PostgreSQL · React · Vite',
  },
  'event-sourcing': {
    carpeta: '09-event-sourcing',
    seccion: 'construir-el-historial-de-pagos',
    falta: 'El sistema de CQRS ya está, con la tabla de eventos creada. Faltan recordar, decidir, guardar y publicar los pagos, con sus pruebas en rojo.',
    stack: 'Node · Hono · Drizzle · PostgreSQL · React · Vite',
  },
  eventos: {
    carpeta: '10-eventos',
    seccion: 'la-saga-de-pago-y-cancelacion',
    falta: 'El sistema de Event Sourcing ya está, con su bandeja de salida. Faltan el inbox, la saga que cancela un pedido pagado y el bus sobre RabbitMQ, con sus pruebas en rojo.',
    stack: 'Node · Hono · Drizzle · PostgreSQL · RabbitMQ · React · Vite',
  },
  escalabilidad: {
    carpeta: '11-escalabilidad',
    seccion: 'escalar-la-aplicacion',
    falta: 'El sistema con eventos ya funciona con una copia, y el balanceador, la réplica y Valkey están listos. Faltan los candados, la caché, los límites y la clave de idempotencia para que funcione con tres.',
    stack: 'Node · Hono · PostgreSQL · RabbitMQ · Valkey · nginx · k6 · Prometheus',
  },
  microservicios: {
    carpeta: '12-microservicios',
    seccion: 'extraer-servicios-del-monolito-modular',
    falta: 'Los servicios ya están separados, cada uno con su base. Falta lo que la red obliga a escribir: la llamada con límites y reintentos, la identidad entre servicios, las copias locales y la pantalla que se arma con tres.',
    stack: 'Node · Hono · PostgreSQL · RabbitMQ · nginx · Docker',
  },
  'pruebas-y-evolucion': {
    carpeta: '13-pruebas-y-evolucion',
    seccion: 'funciones-de-aptitud',
    falta: 'El monolito modular, unos años después. Faltan dos reglas de arquitectura, la línea base, y reemplazar sin miedo dos partes viejas: los precios y las liquidaciones.',
    stack: 'dependency-cruiser · ESLint · Vitest · Node · PostgreSQL',
  },
  frontend: {
    carpeta: '14-frontend',
    seccion: 'feature-sliced-design-a-fondo',
    falta: 'La estructura, los contratos y los servicios ya están. Faltan las cuentas del carrito, lo que arma el BFF, el seguimiento en vivo y que una parte del panel pueda fallar sin llevarse a las demás.',
    stack: 'React · Zustand · TanStack Query · Hono · Vite · Steiger',
  },
};
