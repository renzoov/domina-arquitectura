/** Marca lo que falta. Al terminar el proyecto, nadie debería usarla: bórrala. */
export function porEscribir(que: string): never {
  throw new Error(`Por escribir: ${que}`);
}
