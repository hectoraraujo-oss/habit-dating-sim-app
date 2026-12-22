import { describe, expect, it } from 'vitest';
import type { Character, Feeling, GameState, Mission } from '../types';
import { createEmptyState, exportStateJson, importStateJson } from '../storage';
import { addDays } from './dates';
import { completeMission, createCharacter, createMission, describeCharacter, rememberFeeling } from './engine';
import { daysToRepeat, memoryLine } from './memory';
import { reactionFor } from './reaction';
import { STATE_COPY } from './reactionCopy';
import { TEMPERAMENTS, VOICES } from './voices';

const START = '2026-06-01';

function born(extra: Partial<Character> = {}): { state: GameState; character: Character } {
  const made = createCharacter(createEmptyState(), 'Pintar', START);
  if (!made.ok) throw new Error('sin lugar');
  const state = describeCharacter(made.state, made.character.id, extra);
  return { state, character: state.characters[0] };
}

function done(characterId: string, day: number, feeling?: Feeling): Mission {
  const date = addDays(START, day);
  return {
    id: `m-${day}`, characterId, name: 'Pintar 20 minutos', difficulty: 'easy', deadline: date,
    status: 'completed', completedDate: date, heartsAwarded: 5, ...(feeling && { feeling }),
  };
}

describe('temperamento', () => {
  it('cambia la voz sin tocar el estado', () => {
    const lines = TEMPERAMENTS.map((temperament) => {
      const { state, character } = born({ temperament });
      const reaction = reactionFor(character, state.missions, START);
      expect(reaction.state).toBe('brandNew');
      expect(VOICES[temperament].states.brandNew).toContain(reaction.characterLine);
      return reaction.characterLine;
    });
    expect(new Set(lines).size).toBe(3);
  });

  it('sin temperamento conserva las frases neutras', () => {
    const { state, character } = born();
    expect(STATE_COPY.brandNew.character).toContain(reactionFor(character, state.missions, START).characterLine);
  });

  it('cada voz cubre todos los estados', () => {
    for (const voice of Object.values(VOICES)) {
      for (const key of Object.keys(STATE_COPY) as (keyof typeof STATE_COPY)[]) {
        expect(voice.states[key].length).toBeGreaterThan(0);
      }
    }
  });
});

describe('memoria', () => {
  const day = (n: number) => addDays(START, n);

  it('recuerda por qué lo elegiste después de tres citas', () => {
    const { character } = born({ reason: 'Quiero algo mío' });
    const missions = [1, 2, 3].map((n) => done(character.id, n));
    expect(memoryLine(character, missions.slice(0, 2), day(5), 'default')).toBeNull();
    expect(memoryLine(character, missions, day(5), 'default')).toContain('Quiero algo mío');
    expect(memoryLine(character, missions, day(5), 'default')).toContain('3 citas');
  });

  it('recuerda cómo te fue en la última cita', () => {
    const { character } = born();
    expect(memoryLine(character, [done(character.id, 1, 'costo')], day(3), 'firstDone')).toContain('te costó');
  });

  it('se calla en riesgo, con una cita vencida y un día sí y otro no', () => {
    const { character } = born({ reason: 'Me calmas' });
    const missions = [1, 2, 3].map((n) => done(character.id, n, 'encanto'));
    expect(memoryLine(character, missions, day(17), 'atRisk')).toBeNull();
    expect(memoryLine(character, missions, day(5), 'overdueDebt')).toBeNull();
    expect(memoryLine(character, missions, day(4), 'default')).toBeNull();
  });

  it('guarda cómo te fue solo en citas cumplidas y sin tocar corazones', () => {
    const { state, character } = born();
    const made = createMission(state, character.id, 'Pintar', 'easy', START, START);
    if (!made.ok) throw new Error('sin cita');
    expect(rememberFeeling(made.state, made.mission.id, 'bien')).toBe(made.state);
    const completed = completeMission(made.state, made.mission.id, START);
    if (completed.kind !== 'completed') throw new Error('no cumplida');
    const after = rememberFeeling(completed.state, made.mission.id, 'bien');
    expect(after.missions[0].feeling).toBe('bien');
    expect(after.characters).toEqual(completed.state.characters);
  });

  it('propone repetir con el ritmo que traen, de 1 a 7 días', () => {
    expect(daysToRepeat([], 'a')).toBe(2);
    expect(daysToRepeat([done('a', 1), done('a', 4)], 'a')).toBe(3);
    expect(daysToRepeat([done('a', 1), done('a', 20)], 'a')).toBe(7);
    expect(daysToRepeat([done('a', 1), done('a', 1)], 'a')).toBe(2);
  });
});

describe('respaldo', () => {
  it('conserva temperamento, motivo y cómo te fue', () => {
    const { state, character } = born({ temperament: 'timido', reason: 'Me calmas' });
    const full = { ...state, missions: [done(character.id, 1, 'bien')] };
    const back = importStateJson(exportStateJson(full));
    expect(back.ok && back.state).toEqual(full);
  });

  it('acepta partidas anteriores y rechaza valores inventados', () => {
    expect(importStateJson(exportStateJson(born().state)).ok).toBe(true);
    const bad = born({ temperament: 'enojado' as never }).state;
    expect(importStateJson(exportStateJson(bad)).ok).toBe(false);
  });
});
