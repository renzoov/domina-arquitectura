import { useEffect, useState } from 'react';
import { SIGUIENTE } from './comandos';
import type { FilaDeCocina } from './lectura/filas';
import { useFilasDeCocina } from './lectura/useFilasDeCocina';

const ESPERA_MAXIMA_MS = 3_000;

export function PantallaDeCocina() {
  const { filas, conectada } = useFilasDeCocina();
  const ahora = useAhora();
  return (
    <main>
      <h1>Cocina</h1>
      {!conectada && <p role="alert">Sin conexión: lo que ves puede estar desactualizado.</p>}
      {filas.length === 0 && <p>Nada por preparar.</p>}
      <ul className="tarjetas">{filas.map((f) => <Tarjeta key={f.comandaId} fila={f} ahora={ahora} />)}</ul>
    </main>
  );
}

// #region tarjeta
function Tarjeta({ fila: f, ahora }: { fila: FilaDeCocina; ahora: number }) {
  const [enviadoEn, setEnviadoEn] = useState<FilaDeCocina['estado']>();      // en qué estado estaba al pulsar
  const [error, setError] = useState<string>();
  const siguiente = SIGUIENTE[f.estado], enviando = enviadoEn === f.estado;    // dura hasta que llega la fila nueva
  const minutos = Math.max(0, Math.floor((ahora - Date.parse(f.recibidaEn)) / 60_000));

  const pulsar = async () => {
    setEnviadoEn(f.estado);
    setError(undefined);
    try {
      await siguiente?.enviar(f.comandaId);
      setTimeout(() => setEnviadoEn(undefined), ESPERA_MAXIMA_MS);             // por si la fila no llega
    } catch (e) {
      setError((e as Error).message);
      setEnviadoEn(undefined);
    }
  };
  return (
    <li className={f.estado}>
      <h2>{f.codigo} <small>hace {minutos} min</small></h2>
      <ul>{f.platos.map((p) => <li key={p}>{p}</li>)}</ul>
      {f.notas && <p><strong>Nota:</strong> {f.notas}</p>}
      {siguiente
        ? <button className="principal" disabled={enviando} onClick={pulsar}>{enviando ? 'Enviando…' : siguiente.texto}</button>
        : <p role="status">Lista · {f.repartidor ? `la lleva ${f.repartidor}` : 'esperando repartidor'}</p>}
      {error && <p role="alert">{error}</p>}
    </li>
  );
}
// #endregion tarjeta

/** «Hace 12 min» no se guarda en ninguna tabla: se calcula al mostrar. */
function useAhora() {
  const [ahora, setAhora] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setAhora(Date.now()), 15_000); return () => clearInterval(id); }, []);
  return ahora;
}
