import { useUnidades } from '@/entities/carrito';
import { irA } from '@/shared/lib';
import { Boton } from '@/shared/ui';

export function Cabecera() {
  const unidades = useUnidades();
  return <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><a href="#/">Restaurantes</a><Boton variante="secundario" insignia={unidades} onClick={() => irA('/carrito')}>Carrito</Boton></nav>;
}
