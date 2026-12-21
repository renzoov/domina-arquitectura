// La autenticación queda fuera de este tema: cada navegador se inventa un identificador y lo recuerda.
const CLAVE = 'pedidos:cliente';

export function idDelCliente(almacen: Storage = localStorage): string {
  const guardado = almacen.getItem(CLAVE);
  if (guardado) return guardado;
  const nuevo = crypto.randomUUID();
  almacen.setItem(CLAVE, nuevo);
  return nuevo;
}
