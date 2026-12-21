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
};
