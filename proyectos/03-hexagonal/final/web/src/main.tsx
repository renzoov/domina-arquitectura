// La composición de la app, como el main.ts de la API: aquí se crean los adaptadores y los casos
// de uso, y se entregan a React. Es el único archivo que conoce las clases concretas.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AlmacenDelCarritoLocal } from './adaptadores/almacen-del-carrito-local';
import { ApiDePedidosHttp } from './adaptadores/api-de-pedidos-http';
import { idDelCliente } from './adaptadores/cliente';
import { CancelarPedido, HacerPedido, SeguirPedido } from './aplicacion/casos';
import { App } from './pantallas/App';
import { CasosProvider } from './pantallas/contexto';
import './estilos.css';

// #region main
const api = new ApiDePedidosHttp(import.meta.env.VITE_API_URL ?? '/api', () => idDelCliente());
const almacen = new AlmacenDelCarritoLocal(window.localStorage);
const casos = {
  hacerPedido: new HacerPedido(api, almacen),
  seguirPedido: new SeguirPedido(api),
  cancelarPedido: new CancelarPedido(api),
};

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <CasosProvider casos={casos} adaptadores={{ api, almacen }}><App /></CasosProvider>
  </StrictMode>,
);
// #endregion main
