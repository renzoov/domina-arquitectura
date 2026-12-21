import type { Contexto } from '@pedidos/contrato-panel';
import { Boton } from '@pedidos/ui';
import { useEffect, useRef, useState } from 'react';
import { cargar, type NombreDeParte } from './partes';

interface Props { nombre: NombreDeParte; ctx: Contexto; traer?: typeof cargar }

// #region parte
/** Un hueco en la página. Si lo que va dentro no llega o se rompe al montarse, las demás siguen. */
export function Parte({ nombre, ctx, traer = cargar }: Props) {
  const donde = useRef<HTMLDivElement>(null), [estado, setEstado] = useState<'cargando' | 'lista' | 'fallo'>('cargando'), [intento, setIntento] = useState(0);
  useEffect(() => {
    let sigue = true, desmontar = () => {};
    setEstado('cargando');
    traer(nombre, intento).then((montar) => {
      if (!sigue) return;                                         // se fueron de la pantalla mientras cargaba
      const hueco = donde.current!.appendChild(document.createElement('div')), quitar = montar(hueco, ctx);
      desmontar = () => { quitar(); hueco.remove(); };
      setEstado('lista');
    }).catch((e: unknown) => { console.error(`[${nombre}]`, e); if (sigue) setEstado('fallo'); });
    return () => { sigue = false; desmontar(); };
  }, [nombre, ctx, traer, intento]);
  return (
    <div>
      {estado === 'cargando' && <p role="status">Cargando {nombre}…</p>}
      {estado === 'fallo' && <p role="alert" className="aviso">No pudimos cargar «{nombre}». <Boton variante="secundario" onClick={() => setIntento((n) => n + 1)}>Reintentar</Boton></p>}
      <div ref={donde} />
    </div>
  );
}
// #endregion parte
