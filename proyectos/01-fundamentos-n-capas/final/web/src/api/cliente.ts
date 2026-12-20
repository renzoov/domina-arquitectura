// La autenticación queda fuera de este tema: cada navegador se inventa un identificador y lo recuerda.
const CLAVE = 'pedidos:cliente';

export function idDelCliente(): string {
  const guardado = localStorage.getItem(CLAVE);
  if (guardado) return guardado;
  const nuevo = crypto.randomUUID();
  localStorage.setItem(CLAVE, nuevo);
  return nuevo;
}
