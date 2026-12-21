// pnpm --filter api pedidos cancelar <pedidoId> --cliente <clienteId>
import { componer } from './componer';
import { leerConfig } from './configuracion';
import { ejecutarCli } from './interfaz/comandos-cli-de-pedidos';

const { cancelar, cerrar } = componer(leerConfig());
process.exitCode = await ejecutarCli(process.argv.slice(2), cancelar);
await cerrar();
