import type { ReactNode } from 'react';
import { enDolares, Tarjeta } from '@/shared/ui';
import type { Plato } from '../model/plato';

// #region tarjeta-plato
/** No sabe qué se puede hacer con el plato: deja un hueco. */
export function TarjetaPlato({ plato, accion }: { plato: Plato; accion?: ReactNode }) {
  return <Tarjeta pie={plato.disponible ? accion : <span className="suave">Agotado</span>}><strong>{plato.nombre}</strong> · {enDolares(plato.precioCentavos)}</Tarjeta>;
}
// #endregion tarjeta-plato
