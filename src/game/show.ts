// Cierre de show semanal (decisión de Hector, 2026-12-22). Capa de lectura: resume a quién se
// le dio más atención, a quién se olvidó y el ranking. No quita ni da corazones.
//
// El show sale cada domingo y cubre de domingo a sábado. Si el jugador no abre la app ese día,
// lo ve la siguiente vez. Tras varias semanas de ausencia solo se emite el más reciente.

import type { Character, GameState, HappyEnding } from '../types';
import { addDays, daysBetween } from './dates';

export interface ShowRow {
  character: Character;
  completed: number;
  hearts: number;
  // null si esa semana no tuvo ninguna cita: sin atención no hay lugar en la tabla.
  place: number | null;
  // null si todavía no existía la semana anterior.
  previousCompleted: number | null;
  daysAway: number;
}

export interface ShowReport {
  from: string;
  to: string;
  rows: ShowRow[];
  // Más de uno cuando hay empate en el primer lugar.
  stars: ShowRow[];
  forgotten: ShowRow | null;
  weddings: HappyEnding[];
  totalCompleted: number;
  totalHearts: number;
}

// Días sin citas a partir de los cuales alguien cuenta como olvidado (un recién llegado no).
const FORGOTTEN_DAYS = 4;

export function lastSunday(today: string): string {
  return addDays(today, -new Date(`${today}T00:00:00Z`).getUTCDay());
}

export function buildReport(state: GameState, from: string, to: string, today: string): ShowReport {
  const within = (date: string | null, start: string, end: string) =>
    date !== null && date >= start && date <= end;
  const weddings = state.happyEndings.filter((h) => within(h.weddingDate, from, to));

  const tally = (characterId: string, start: string, end: string) => {
    const done = state.missions.filter(
      (m) => m.characterId === characterId && m.status === 'completed' && within(m.completedDate, start, end),
    );
    return { completed: done.length, hearts: done.reduce((sum, m) => sum + (m.heartsAwarded ?? 0), 0) };
  };

  const entries = state.characters
    .filter(
      (c) =>
        c.createdDate <= to &&
        (c.status === 'active' || weddings.some((w) => w.originalCharacterId === c.id)),
    )
    .map((character) => ({
      character,
      ...tally(character.id, from, to),
      previousCompleted:
        character.createdDate < from
          ? tally(character.id, addDays(from, -7), addDays(from, -1)).completed
          : null,
      daysAway: Math.max(
        0,
        daysBetween(character.lastMissionCompletedDate ?? character.createdDate, today),
      ),
    }))
    .sort((a, b) => b.completed - a.completed || b.hearts - a.hearts || a.daysAway - b.daysAway);

  const beats = (a: { completed: number; hearts: number }, b: { completed: number; hearts: number }) =>
    a.completed > b.completed || (a.completed === b.completed && a.hearts > b.hearts);
  const rows: ShowRow[] = entries.map((e) => ({
    ...e,
    place: e.completed === 0 ? null : 1 + entries.filter((other) => beats(other, e)).length,
  }));

  const forgotten =
    rows
      .filter(
        (r) => r.character.status === 'active' && r.completed === 0 && r.daysAway >= FORGOTTEN_DAYS,
      )
      .sort((a, b) => b.daysAway - a.daysAway)[0] ?? null;

  return {
    from,
    to,
    rows,
    stars: rows.filter((r) => r.place === 1),
    forgotten,
    weddings,
    totalCompleted: rows.reduce((sum, r) => sum + r.completed, 0),
    totalHearts: rows.reduce((sum, r) => sum + r.hearts, 0),
  };
}

// El último show emitido (domingo a sábado). null si todavía no había nadie en la casa.
export function latestShow(state: GameState, today: string): ShowReport | null {
  const aired = lastSunday(today);
  const report = buildReport(state, addDays(aired, -7), addDays(aired, -1), today);
  return report.rows.length > 0 ? report : null;
}

// El show que falta por ver, o null.
export function dueShow(state: GameState, today: string): ShowReport | null {
  const { lastAired } = state.show;
  if (lastAired !== null && lastAired >= lastSunday(today)) return null;
  return latestShow(state, today);
}

// Cómo va la semana en curso, para la pestaña Show.
export function currentWeek(state: GameState, today: string): ShowReport {
  return buildReport(state, lastSunday(today), today, today);
}

export function acknowledgeShow(state: GameState, today: string): GameState {
  return { ...state, show: { lastAired: lastSunday(today), count: state.show.count + 1 } };
}

// El episodio 1 es el tutorial, así que el primer cierre semanal es el 2.
export function nextEpisode(state: GameState): number {
  return state.show.count + 2;
}
