// pnpm --filter api pedidos cancelar <pedidoId> --cliente <clienteId>
import { ejecutarCli } from '../adaptadores/conductores/cli/comandos-cli-de-pedidos';
import { armarAplicacion } from './armar-aplicacion';
import { leerConfig } from './configuracion';

// #region cli
const { gestionar, cerrar } = armarAplicacion(leerConfig());
process.exitCode = await ejecutarCli(process.argv.slice(2), gestionar);
await cerrar();
// #endregion cli
