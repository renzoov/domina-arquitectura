// pnpm --filter @pedidos/monolito reconstruir · vacía las vistas y las llena otra vez desde el primer evento, sin preguntarle a ningún servicio.
import { crearAplicacion } from '../src/aplicacion';
import { config } from '../src/configuracion';
import { externosDe } from '../src/externos';

const externos = externosDe(config());
console.table(await crearAplicacion(externos).reconstruir());
await externos.db.$client.end();
process.exit(0);
