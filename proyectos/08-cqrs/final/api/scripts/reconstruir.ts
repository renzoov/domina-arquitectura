// pnpm --filter @pedidos/api reconstruir · vacía los modelos de lectura y los llena otra vez desde el primer evento.
import { conectar } from '../src/compartido/infraestructura/db';
import { reconstruir } from '../src/compartido/infraestructura/proyecciones';
import { leerConfig } from '../src/configuracion';
import { crearProyeccionDePantalla } from '../src/modulos/cocina/interno/lectura/proyeccion-pantalla';
import { proyeccionDeSeguimiento } from '../src/modulos/pedidos/interno/lectura/proyeccion-seguimiento';

const db = conectar(leerConfig().DATABASE_URL);
for (const p of [proyeccionDeSeguimiento, crearProyeccionDePantalla().proyeccion]) console.log(`${p.nombre}: ${await reconstruir(db, p)} eventos`);
await db.$client.end();
