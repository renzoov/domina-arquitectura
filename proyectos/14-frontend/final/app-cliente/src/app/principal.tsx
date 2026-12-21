import '@pedidos/ui/estilos.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorDelServidor } from '@/shared/api';
import { App } from './App';

// Se reintenta lo que puede arreglarse solo. Un «no existe» no mejora por insistir.
const cache = new QueryClient({ defaultOptions: { queries: { retry: (n, e) => n < 2 && !(e instanceof ErrorDelServidor && e.estado >= 400 && e.estado < 500) } } });
createRoot(document.getElementById('raiz')!).render(<StrictMode><QueryClientProvider client={cache}><App /></QueryClientProvider></StrictMode>);
