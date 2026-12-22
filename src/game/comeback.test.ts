import { describe, expect, it } from 'vitest';
import type { GameState } from '../types';
import { createEmptyState, exportStateJson, importStateJson } from '../storage';
import { acknowledgeComeback, comebackFor, keepsakesFor } from './comeback';
import { addDays } from './dates';
import { createCharacter } from './engine';
import { buildStartup } from './startup';
import { TEMPERAMENTS, VOICES } from './voices';

const START = '2026-06-01';

function game(extra: Partial<GameState> = {}): GameState {
  const a = createCharacter(createEmptyState(), 'Pintar', START);
  if (!a.ok) throw new Error('sin lugar');
  const b = createCharacter(a.state, 'Leer', START);
  if (!b.ok) throw new Error('sin lugar');
  return { ...b.state, onboarded: true, lastOpened: START, ...extra };
}

describe('el regreso', () => {
  it('sale desde el quinto día sin abrir la app', () => {
    expect(comebackFor(game(), addDays(START, 4))).toBeNull();
    expect(comebackFor(game(), addDays(START, 5))?.days).toBe(5);
  });

  it('una partida anterior no recibe a nadie: su cuenta empieza hoy', () => {
    const today = addDays(START, 10);
    const result = buildStartup(game({ lastOpened: undefined }), today);
    expect(result.startupScenes).toEqual([]);
    expect(result.state.lastOpened).toBe(today);
  });

  it('recibe quien lleva más tiempo sin cita', () => {
    const state = game();
    state.characters[0] = { ...state.characters[0], lastMissionCompletedDate: addDays(START, 1) };
    expect(comebackFor(state, addDays(START, 6))?.character.name).toBe('Leer');
  });

  it('sin personajes activos no hay regreso', () => {
    expect(comebackFor({ ...createEmptyState(), lastOpened: START }, addDays(START, 30))).toBeNull();
  });

  it('si alguien bajó de nivel o se fue, esa escena va sola', () => {
    const today = addDays(START, 21);
    const result = buildStartup(game(), today);
    expect(result.startupScenes.map((s) => s.kind)).toEqual(['abandonment', 'abandonment']);
    expect(result.state.lastOpened).toBe(today);
  });

  it('si cierras la app a la mitad, vuelve a salir; al terminarlo ya no', () => {
    const today = addDays(START, 6);
    const first = buildStartup(game(), today);
    expect(first.startupScenes.map((s) => s.kind)).toEqual(['comeback']);
    expect(buildStartup(first.state, today).startupScenes).toHaveLength(1);
    const seen = acknowledgeComeback(first.state, today);
    expect(buildStartup(seen, today).startupScenes).toEqual([]);
  });

  it('las anécdotas cambian en el siguiente regreso', () => {
    const state = game();
    const again = acknowledgeComeback(state, START);
    expect(keepsakesFor(state).some((k) => keepsakesFor(again).includes(k))).toBe(false);
  });

  it('no cambia corazones ni niveles', () => {
    const state = game();
    expect(acknowledgeComeback(state, addDays(START, 6)).characters).toBe(state.characters);
  });

  it('cada temperamento tiene sus propias anécdotas', () => {
    const all = TEMPERAMENTS.flatMap((t) => Object.values(VOICES[t].comeback.stories));
    expect(all).toHaveLength(18);
    expect(new Set(all).size).toBe(18);
  });

  it('viaja en el respaldo y rechaza fechas inválidas', () => {
    const json = exportStateJson(game({ comebacks: 2 }));
    const back = importStateJson(json);
    expect(back.ok && back.state.comebacks).toBe(2);
    expect(importStateJson(json.replace(`"lastOpened": "${START}"`, '"lastOpened": "ayer"').replace(`"lastOpened":"${START}"`, '"lastOpened":"ayer"')).ok).toBe(false);
  });
});
