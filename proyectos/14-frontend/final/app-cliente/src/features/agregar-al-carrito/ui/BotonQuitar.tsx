import { useCarrito } from '@/entities/carrito';
import { Boton } from '@/shared/ui';

export function BotonQuitar({ platoId, nombre }: { platoId: string; nombre: string }) {
  const quitar = useCarrito((s) => s.quitar);
  return <Boton variante="secundario" onClick={() => quitar(platoId)} aria-label={`Quitar ${nombre}`}>Quitar</Boton>;
}
