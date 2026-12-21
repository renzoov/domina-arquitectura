// pnpm --filter @pedidos/pagos exportar-flujo <id del pago> · guarda su historia como caso de prueba, sin datos de personas.
import { writeFileSync } from 'node:fs';
import { conectar } from '@pedidos/plataforma/db';
import { config } from '../src/configuracion';
import type { EventoDePago } from '../src/dominio/eventos';
import { AlmacenPostgres } from '../src/infraestructura/almacen-postgres';

// #region exportar
/** Quedan los tipos, el orden y los montos, que es lo que hace falta para repetir el error. */
const enmascarar = ({ tipo, datos, ocurrioEn }: EventoDePago) => ({
  tipo, ocurrioEn,
  datos: {
    ...datos,
    ...('solicitadoPor' in datos && { solicitadoPor: 'soporte', motivo: 'motivo' }),
    ...('referenciaPasarela' in datos && { referenciaPasarela: 'ref' }),
  },
});
const pagoId = process.argv[2] ?? '';
const db = conectar(config().DATABASE_URL);
const historia = await new AlmacenPostgres(db).leer(`pago-${pagoId}`);
if (historia.length === 0) throw new Error(`No hay historia para «${pagoId}»`);
writeFileSync(`src/dominio/casos/${pagoId}.json`, JSON.stringify(historia.map(enmascarar), null, 2) + '\n');
// #endregion exportar
console.log(`Listo: ${historia.length} eventos.`);
await db.$client.end();
