// La composición de la app, como componer.ts en la API: aquí se crean los adaptadores y los casos
// de uso, y se entregan a React. Es el único archivo que conoce las clases concretas.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CarritoEnLocalStorage } from './borde/almacen/carrito-en-localstorage';
import { idDelCliente } from './borde/almacen/cliente';
import { ApiDePedidosFetch, DESTINO } from './borde/api/api-de-pedidos-fetch';
import { App } from './borde/ui/pantallas/App';
import { CasosProvider } from './borde/ui/pantallas/contexto';
import { AplicarCupon } from './nucleo/casos-de-uso/aplicar-cupon';
import { HacerPedido } from './nucleo/casos-de-uso/hacer-pedido';
import { CancelarPedido, SeguirPedido } from './nucleo/casos-de-uso/seguir-y-cancelar';
import './estilos.css';

// #region main
const api = new ApiDePedidosFetch(import.meta.env.VITE_API_URL ?? '/api', () => idDelCliente());
const almacen = new CarritoEnLocalStorage(window.localStorage);
const casos = {
  hacerPedido: new HacerPedido(api, almacen),
  aplicarCupon: new AplicarCupon(api),
  seguirPedido: new SeguirPedido(api),
  cancelarPedido: new CancelarPedido(api),
};

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <CasosProvider casos={casos} adaptadores={{ api, almacen, destino: DESTINO }}><App /></CasosProvider>
  </StrictMode>,
);
// #endregion main
