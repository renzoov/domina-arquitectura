import type { PlatoDto, RestauranteDto } from '@pedidos/compartido';
import { useState } from 'react';
import * as c from './carrito';

export function useCarrito(restaurante: RestauranteDto) {
  const [carrito, setCarrito] = useState(() => c.carritoVacio(restaurante));
  const [enviando, setEnviando] = useState(false);

  async function hacerPedido() {
    setEnviando(true);
    try {
      const pedido = await c.hacerPedido(carrito);
      setCarrito(c.carritoVacio(restaurante));   // solo se vacía si el pedido se hizo
      return pedido;
    } finally {
      setEnviando(false);
    }
  }

  return {
    lineas: carrito.lineas,
    total: c.total(carrito),
    falta: c.falta(carrito),
    puedePedir: c.puedePedir(carrito) && !enviando,
    agregar: (plato: PlatoDto) => setCarrito((x) => c.agregar(x, plato)),
    quitar: (platoId: string) => setCarrito((x) => c.quitar(x, platoId)),
    hacerPedido,
  };
}
