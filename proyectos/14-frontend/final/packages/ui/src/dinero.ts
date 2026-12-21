/** No sabe de pedidos: solo cómo se escribe un monto. */
export const enDolares = (centavos: number) => `US$ ${(centavos / 100).toFixed(2)}`;
