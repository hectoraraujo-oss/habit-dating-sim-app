// El regreso (decisión de Hector, 2026-12-22): tras varios días sin abrir la app, un personaje
// te recibe y te cuenta qué hizo. Capa de lectura: no da ni quita corazones y nunca reclama.

import type { Character, GameState } from '../types';
import { COMEBACK_DAYS } from './constants';
import { daysBetween } from './dates';
import { activeCharacters } from './engine';

export type Keepsake = 'taza' | 'dibujo' | 'planta' | 'lampara' | 'carta' | 'cojin';

// Tres anécdotas por regreso; se alternan para que no se repitan la siguiente vez.
const ROUNDS: readonly (readonly Keepsake[])[] = [
  ['planta', 'taza', 'dibujo'],
  ['lampara', 'cojin', 'carta'],
];

export function keepsakesFor(state: GameState): readonly Keepsake[] {
  return ROUNDS[(state.comebacks ?? 0) % ROUNDS.length];
}

export function comebackFor(state: GameState, today: string): { character: Character; days: number } | null {
  // Las partidas anteriores no traen la fecha: su cuenta empieza hoy.
  if (!state.lastOpened) return null;
  const days = daysBetween(state.lastOpened, today);
  if (days < COMEBACK_DAYS) return null;
  // Recibe quien lleva más tiempo sin cita.
  const lastSeen = (c: Character) => c.lastMissionCompletedDate ?? c.createdDate;
  const [character] = activeCharacters(state).sort((a, b) => lastSeen(a).localeCompare(lastSeen(b)));
  return character ? { character, days } : null;
}

export function registerVisit(state: GameState, today: string): GameState {
  return state.lastOpened === today ? state : { ...state, lastOpened: today };
}

export function acknowledgeComeback(state: GameState, today: string): GameState {
  return { ...registerVisit(state, today), comebacks: (state.comebacks ?? 0) + 1 };
}
