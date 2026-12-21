import { useCarrito } from '@/entities/carrito';
import { Boton } from '@/shared/ui';

// #region boton-agregar
interface Props { restauranteId: string; platoId: string; nombre: string }
export function BotonAgregar({ restauranteId, platoId, nombre }: Props) {
  const agregar = useCarrito((s) => s.agregar);
  const cantidad = useCarrito((s) => s.lineas.find((l) => l.platoId === platoId)?.cantidad);
  return <Boton onClick={() => agregar(restauranteId, platoId)} insignia={cantidad} aria-label={`Agregar ${nombre}`}>Agregar</Boton>;
}
// #endregion boton-agregar
