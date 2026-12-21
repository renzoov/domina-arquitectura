export interface DetalleDeRestaurante {
  id: string;
  nombre: string;
  abre: number;
  cierra: number;
  minimoCentavos: number;
  menu: { id: string; nombre: string; precioCentavos: number }[];
}

/** La tercera conversación: qué restaurantes hay y qué venden. */
export interface ConsultarRestaurantes {
  listar(): Promise<DetalleDeRestaurante[]>;
  ver(restauranteId: string): Promise<DetalleDeRestaurante>;
}
