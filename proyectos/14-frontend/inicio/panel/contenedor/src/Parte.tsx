import type { Contexto } from '@pedidos/contrato-panel';
import { Boton } from '@pedidos/ui';
import { useEffect, useRef, useState } from 'react';
import { cargar, type NombreDeParte } from './partes';

interface Props { nombre: NombreDeParte; ctx: Contexto; traer?: typeof cargar }
/** Un hueco en la página. Si lo que va dentro no llega o se rompe al montarse, las demás siguen. */
export function Parte({ nombre, ctx, traer = cargar }: Props) {
  const donde = useRef<HTMLDivElement>(null), [estado, setEstado] = useState<'cargando' | 'lista' | 'fallo'>('cargando'), [intento, setIntento] = useState(0);
  useEffect(() => {
    // Falta: qué pasa si no llega, si se rompe al montarse, o si la persona se va mientras carga. Al salir, hay que llamar a lo que devolvió montar.
    void traer(nombre, intento).then((montar) => { montar(donde.current!, ctx); setEstado('lista'); });
  }, [nombre, ctx, traer, intento]);
  return (
    <div>
      {estado === 'cargando' && <p role="status">Cargando {nombre}…</p>}
      {estado === 'fallo' && <p role="alert" className="aviso">No pudimos cargar «{nombre}». <Boton variante="secundario" onClick={() => setIntento((n) => n + 1)}>Reintentar</Boton></p>}
      <div ref={donde} />
    </div>
  );
}
