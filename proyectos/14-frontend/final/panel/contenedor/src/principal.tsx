import '@pedidos/ui/estilos.css';
import type { Contexto } from '@pedidos/contrato-panel';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Parte } from './Parte';

// Lo que todas necesitan saber, y nada más. En un sistema real saldría de la sesión.
const ctx: Contexto = { api: '/api', restauranteId: new URLSearchParams(location.search).get('restaurante') ?? 'polleria', idioma: 'es' };

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <main>
      <nav>Panel de <a href="?restaurante=polleria">Pollería Don Lucho</a> · <a href="?restaurante=pizzeria">Pizzería La Esquina</a></nav>
      <Parte nombre="pedidos" ctx={ctx} /><Parte nombre="repartidores" ctx={ctx} /><Parte nombre="menu" ctx={ctx} />
    </main>
  </StrictMode>,
);
