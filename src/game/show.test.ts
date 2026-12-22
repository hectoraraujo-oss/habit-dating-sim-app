import { describe, expect, it } from 'vitest';
import type { GameState } from '../types';
import { createEmptyState, exportStateJson, importStateJson } from '../storage';
import { acceptMissionLoss, completeMission, createCharacter, createMission, postponeMission } from './engine';
import { acknowledgeShow, currentWeek, dueShow, lastSunday, latestShow, nextEpisode } from './show';

// 2026-12-20 es domingo: el show cubre del 13 al 19.
const SUNDAY = '2026-12-20';

function add(state: GameState, name: string, date: string) {
  const r = createCharacter(state, name, date);
  if (!r.ok) throw new Error('sin cuarto');
  return { state: r.state, id: r.character.id };
}

function done(state: GameState, id: string, date: string, difficulty: 'easy' | 'medium' | 'hard' = 'easy') {
  const m = createMission(state, id, 'cita', difficulty, date, date);
  if (!m.ok) throw new Error(m.error);
  const c = completeMission(m.state, m.mission.id, date);
  if (c.kind !== 'completed') throw new Error(c.error);
  return c.state;
}

function threeRoommates() {
  const a = add(createEmptyState(), 'pintar', '2026-12-01');
  const b = add(a.state, 'correr', '2026-12-01');
  const c = add(b.state, 'leer', '2026-12-01');
  let state = done(c.state, a.id, '2026-12-14');
  state = done(state, a.id, '2026-12-19');
  state = done(state, b.id, '2026-12-13', 'medium');
  return { state, a: a.id, b: b.id, c: c.id };
}

describe('cierre de show semanal', () => {
  it('ubica el domingo de emisión', () => {
    expect(lastSunday(SUNDAY)).toBe(SUNDAY);
    expect(lastSunday('2026-12-19')).toBe('2026-12-13');
    expect(lastSunday('2027-01-02')).toBe('2026-12-27');
  });

  it('ordena por citas cumplidas, y nombra estrella y olvidado', () => {
    const { state, a, b, c } = threeRoommates();
    const report = dueShow(state, SUNDAY)!;
    expect(report.rows.map((r) => [r.character.id, r.place])).toEqual([[a, 1], [b, 2], [c, null]]);
    expect(report.stars.map((r) => r.character.id)).toEqual([a]);
    expect(report.forgotten?.character.id).toBe(c);
    expect(report.forgotten?.daysAway).toBe(19);
    expect(report.totalCompleted).toBe(3);
    expect(report.totalHearts).toBe(20);
  });

  it('deja fuera lo cumplido el mismo domingo o antes de la semana', () => {
    const { state, c } = threeRoommates();
    const next = done(done(state, c, '2026-12-12'), c, SUNDAY);
    const row = latestShow(next, SUNDAY)!.rows.find((r) => r.character.id === c)!;
    expect(row.completed).toBe(0);
    expect(row.previousCompleted).toBe(1);
    expect(currentWeek(next, SUNDAY).totalCompleted).toBe(1);
  });

  it('se ve una sola vez por semana, aunque se abra tarde', () => {
    const { state } = threeRoommates();
    expect(dueShow(state, '2026-12-23')).not.toBeNull();
    const seen = acknowledgeShow(state, '2026-12-23');
    expect(dueShow(seen, '2026-12-26')).toBeNull();
    expect(dueShow(seen, '2026-12-27')).not.toBeNull();
    expect([nextEpisode(state), nextEpisode(seen)]).toEqual([2, 3]);
  });

  it('no hay show si nadie vivía ahí esa semana', () => {
    expect(dueShow(createEmptyState(), SUNDAY)).toBeNull();
    expect(dueShow(add(createEmptyState(), 'pintar', SUNDAY).state, SUNDAY)).toBeNull();
  });

  it('empate comparte el primer lugar y un recién llegado no cuenta como olvidado', () => {
    const a = add(createEmptyState(), 'pintar', '2026-12-10');
    const b = add(a.state, 'correr', '2026-12-10');
    const c = add(b.state, 'leer', '2026-12-18');
    const state = done(done(c.state, a.id, '2026-12-15'), b.id, '2026-12-16');
    const report = dueShow(state, SUNDAY)!;
    expect(report.stars).toHaveLength(2);
    expect(report.forgotten).toBeNull();
  });

  it('semana sin citas: nadie es estrella', () => {
    const report = dueShow(add(createEmptyState(), 'pintar', '2026-12-01').state, SUNDAY)!;
    expect(report.stars).toEqual([]);
    expect(report.forgotten).not.toBeNull();
  });

  it('incluye a quien se casó esa semana', () => {
    const a = add(createEmptyState(), 'pintar', '2026-12-01');
    let state = a.state;
    for (let i = 0; i < 8; i++) state = done(state, a.id, '2026-12-16', 'hard');
    const report = dueShow(state, SUNDAY)!;
    expect(report.weddings).toHaveLength(1);
    expect(report.stars[0].character.name).toBe('pintar');
  });
});

describe('mover la cita', () => {
  function pending() {
    const a = add(createEmptyState(), 'pintar', '2026-12-01');
    const m = createMission(a.state, a.id, 'cita', 'medium', '2026-12-02', '2026-12-01');
    if (!m.ok) throw new Error(m.error);
    return { state: m.state, id: m.mission.id };
  }

  it('cambia la fecha sin costo, una sola vez', () => {
    const { state, id } = pending();
    const moved = postponeMission(state, id, '2026-12-08', '2026-12-05');
    if (!moved.ok) throw new Error(moved.error);
    expect(moved.state.missions[0]).toMatchObject({ deadline: '2026-12-08', moved: true, status: 'pending' });
    expect(moved.state.characters).toEqual(state.characters);
    expect(postponeMission(moved.state, id, '2026-12-12', '2026-12-05')).toEqual({ ok: false, error: 'already_moved' });
    const onTime = completeMission(moved.state, id, '2026-12-08');
    expect(onTime.kind === 'completed' && onTime.heartsEarned).toBe(10);
  });

  it('rechaza fechas pasadas y citas cerradas', () => {
    const { state, id } = pending();
    expect(postponeMission(state, id, '2026-12-04', '2026-12-05')).toEqual({ ok: false, error: 'deadline_in_past' });
    const lost = acceptMissionLoss(state, id);
    if (!lost.ok) throw new Error(lost.error);
    expect(postponeMission(lost.state, id, '2026-12-08', '2026-12-05')).toEqual({ ok: false, error: 'mission_not_pending' });
  });
});

describe('respaldo', () => {
  it('conserva show y moved, acepta respaldos viejos y rechaza datos rotos', () => {
    const { state } = threeRoommates();
    const seen = acknowledgeShow(state, SUNDAY);
    const back = importStateJson(exportStateJson(seen));
    expect(back.ok && back.state.show).toEqual({ lastAired: SUNDAY, count: 1 });
    const old = JSON.parse(exportStateJson(state));
    delete old.show;
    const imported = importStateJson(JSON.stringify(old));
    expect(imported.ok && imported.state.show).toEqual({ lastAired: null, count: 0 });
    expect(importStateJson(JSON.stringify({ ...old, show: { lastAired: 'ayer', count: 0 } })).ok).toBe(false);
  });
});
