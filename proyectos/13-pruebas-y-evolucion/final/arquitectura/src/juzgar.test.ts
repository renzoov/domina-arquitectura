import { describe, expect, it } from 'vitest';
import { explicar, juzgar, seDetiene } from './juzgar';

// #region prueba-juzgar
const v = (from: string, severity = 'error', name = 'solo-api-publica') => ({ from, to: 'pagos/interno/x.ts', rule: { name, severity } });
const hoy = '2026-03-01';
const excepcion = (vence: string) => ({ regla: 'solo-api-publica', archivo: 'a.ts', motivo: 'pagos caídos', aprobo: 'guardia', vence });

describe('qué detiene un cambio', () => {
  it('lo que ya estaba en la foto, no; lo nuevo, sí', () => {
    const j = juzgar([v('viejo.ts'), v('nuevo.ts')], [v('viejo.ts')], [], hoy);
    expect(j.nuevas.map((x) => x.from)).toEqual(['nuevo.ts']);
    expect(seDetiene(j)).toBe(true);
    expect(seDetiene(juzgar([v('viejo.ts')], [v('viejo.ts')], [], hoy))).toBe(false);
  });
  it('un archivo en la foto no tiene permiso para romper otra regla', () => {
    expect(juzgar([v('viejo.ts', 'error', 'sin-ciclos')], [v('viejo.ts')], [], hoy).nuevas).toHaveLength(1);
  });
  it('lo arreglado tiene que salir de la foto', () => {
    const j = juzgar([], [v('viejo.ts')], [], hoy);
    expect(j.yaArregladas).toHaveLength(1);
    expect(seDetiene(j)).toBe(true);
  });
  it('una excepción sirve hasta el día en que vence', () => {
    expect(seDetiene(juzgar([v('a.ts')], [], [excepcion(hoy)], hoy))).toBe(false);
    const despues = juzgar([v('a.ts')], [], [excepcion('2026-02-28')], hoy);
    expect(despues.nuevas).toHaveLength(1);
    expect(despues.vencidas).toHaveLength(1);
  });
  it('un aviso se cuenta, y deja pasar', () => {
    const j = juzgar([v('a.ts', 'warn')], [], [], hoy);
    expect(j.avisos).toHaveLength(1);
    expect(seDetiene(j)).toBe(false);
  });
});
// #endregion prueba-juzgar

it('el mensaje dice qué pasó, por qué y dónde leer más', () => {
  expect(explicar(v('pedidos/x.ts'), 'ADR-0012 · Solo su index.ts')).toBe('✗ pedidos/x.ts\n    importa pagos/interno/x.ts\n    solo-api-publica: ADR-0012 · Solo su index.ts');
});
