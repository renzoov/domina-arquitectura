import type { Cupon } from '@pedidos/contratos-app';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useCarrito } from '@/entities/carrito';
import { pedir } from '@/shared/api';
import { Aviso, Boton } from '@/shared/ui';

/** Lo que se está escribiendo es de este campo. Lo que ya se aplicó es del carrito. */
export function CampoCupon() {
  const [codigo, setCodigo] = useState('');
  const { cupon, usarCupon } = useCarrito();
  const aplicar = useMutation({ mutationFn: () => pedir<Cupon>(`/cupones/${encodeURIComponent(codigo.trim())}`), onSuccess: usarCupon });
  if (cupon) return <p>Cupón {cupon.codigo} aplicado. <Boton variante="secundario" onClick={() => usarCupon(null)}>Quitar cupón</Boton></p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (codigo.trim()) aplicar.mutate(); }}>
      <label>Cupón <input value={codigo} onChange={(e) => setCodigo(e.target.value)} size={10} maxLength={20} /></label>{' '}
      <Boton type="submit" variante="secundario" disabled={aplicar.isPending}>Aplicar</Boton>
      <Aviso error={aplicar.error} />
    </form>
  );
}
