import { crearApp } from './app';
import { leerConfiguracion } from './compartido/configuracion';
import { registro } from './compartido/registro';

const { PUERTO } = leerConfiguracion();
crearApp().listen(PUERTO, () => registro.info(`API de Pedidos en http://localhost:${PUERTO}`));
