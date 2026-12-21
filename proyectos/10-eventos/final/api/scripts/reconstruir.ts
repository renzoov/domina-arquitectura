// pnpm --filter @pedidos/api reconstruir · vacía todas las vistas y las llena otra vez desde el primer evento.
import { crearAplicacion } from '../src/aplicacion';
import { leerConfig } from '../src/configuracion';
import { externosDe } from '../src/externos';

const externos = externosDe(leerConfig());
console.table(await crearAplicacion(externos).reconstruir());
await externos.db.$client.end();
