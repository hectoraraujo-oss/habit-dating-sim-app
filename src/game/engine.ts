// Motor del juego: funciones puras sobre GameState. Ninguna toca localStorage ni el reloj;
// la fecha "hoy" siempre llega como parámetro (ISO YYYY-MM-DD) para poder testear.
// Reglas vigentes: docs/REGLAS.md. Los TC-XXX vienen de docs/testing/qa-report.md.
//
// Decisiones de Hector (2026-06-11):
// - heartsTotal es el único contador y BAJA con penalizaciones (mínimo 0). El nivel no baja
//   por penalizaciones — solo por abandono.
// - El reloj de abandono nunca para: cada 21 días completos de inactividad baja un nivel;
//   en nivel 0 el personaje se va. Varias bajadas pueden acumularse en un solo check.
//
// Decisiones de Hector (2026-06-12):
// - P4 (derecho de réplica): una misión vencida ya NO se falla automáticamente al abrir la
//   app. Queda pendiente (visible como "vencida") hasta que el usuario decida: completarla
//   tarde con recompensa reducida por el multiplicador de mecanicas-detalle §4
//   (completeMission), o aceptar la pérdida (acceptMissionLoss: failed + penalización +
//   escena de cancelación). Supersede parcialmente la decisión D3 del 2026-05-31.
// - P5: el deadline mínimo de una misión es HOY (antes era mañana).

import type {
  Character,
  CharacterLook,
  Difficulty,
  Feeling,
  GameState,
  HappyEnding,
  Level,
  Mission,
  SlotNumber,
} from '../types';
import {
  ABANDONMENT_DAYS,
  AT_RISK_DAYS,
  CANCEL_PENALTY,
  LEVEL_THRESHOLDS,
  MAX_LEVEL,
  MAX_PENDING_MISSIONS_PER_CHARACTER,
  SLOT_NUMBERS,
} from './constants';
import { addDays, daysBetween } from './dates';
import { calcHeartsEarned } from './hearts';

function newId(): string {
  return crypto.randomUUID();
}

// --- Consultas ---

export function activeCharacters(state: GameState): Character[] {
  return state.characters.filter((c) => c.status === 'active');
}

export function pendingMissions(state: GameState, characterId: string): Mission[] {
  return state.missions.filter((m) => m.characterId === characterId && m.status === 'pending');
}

export function freeSlots(state: GameState): SlotNumber[] {
  const occupied = new Set(activeCharacters(state).map((c) => c.slotNumber));
  return SLOT_NUMBERS.filter((slot) => !occupied.has(slot));
}

export function daysInactive(character: Character, today: string): number {
  return Math.max(0, daysBetween(character.inactivitySince, today));
}

export function completedMissionsCount(state: GameState, characterId: string): number {
  return state.missions.filter((m) => m.characterId === characterId && m.status === 'completed').length;
}

export function daysTogether(character: Character, today: string): number {
  return Math.max(0, daysBetween(character.createdDate, today));
}

// Estado de riesgo (14-20 días sin actividad) — solo visual, ver mecanicas-detalle §7.
export function isAtRisk(character: Character, today: string): boolean {
  if (character.status !== 'active') return false;
  const days = daysInactive(character, today);
  return days >= AT_RISK_DAYS && days < ABANDONMENT_DAYS;
}

// Nivel de escalada del at-risk por días de inactividad (dirección-visual.md §5). Pura y
// testeable. 'none' fuera de la ventana de riesgo; 'soft' en días 14-17 (naranja, tristeza);
// 'strong' en días 18-20 (naranja más intenso, ya muy cerca del abandono a los 21).
export type RiskLevel = 'none' | 'soft' | 'strong';

// Umbral en el que el at-risk sube a su variante intensa (días 18-20). El abandono cae a los 21.
const RISK_STRONG_DAYS = 18;

export function riskLevel(daysInactiveCount: number): RiskLevel {
  if (daysInactiveCount < AT_RISK_DAYS || daysInactiveCount >= ABANDONMENT_DAYS) return 'none';
  return daysInactiveCount >= RISK_STRONG_DAYS ? 'strong' : 'soft';
}

// Días que le quedan al personaje antes de marcharse (al cruzar ABANDONMENT_DAYS de
// inactividad baja de nivel; desde nivel 0 se va). Pura, para el copy del banner de riesgo.
// Mínimo 0 (no devuelve negativos si ya cruzó el umbral).
export function daysUntilLeaving(daysInactiveCount: number): number {
  return Math.max(0, ABANDONMENT_DAYS - daysInactiveCount);
}

// --- Helpers internos ---

function patchCharacter(state: GameState, id: string, patch: Partial<Character>): GameState {
  return {
    ...state,
    characters: state.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  };
}

function patchMission(state: GameState, id: string, patch: Partial<Mission>): GameState {
  return {
    ...state,
    missions: state.missions.map((m) => (m.id === id ? { ...m, ...patch } : m)),
  };
}

function getCharacter(state: GameState, id: string): Character | undefined {
  return state.characters.find((c) => c.id === id);
}

// Penalización compartida por cancelación manual y vencimiento: heartsTotal baja
// (clamp a 0, mecanicas-detalle §3 — sin "deuda"), el nivel NO baja, y se agenda
// la escena de cancelación.
function applyPenalty(state: GameState, characterId: string, penalty: number): GameState {
  const character = getCharacter(state, characterId);
  if (!character) return state;
  return patchCharacter(state, characterId, {
    heartsTotal: Math.max(0, character.heartsTotal - penalty),
    pendingCancellationScene: true,
  });
}

// --- Acciones ---

export type CreateCharacterResult =
  | { ok: true; state: GameState; character: Character }
  | { ok: false; error: 'no_free_slot' };

export function createCharacter(
  state: GameState,
  name: string,
  today: string,
  look?: CharacterLook,
): CreateCharacterResult {
  const slot = freeSlots(state)[0];
  if (slot === undefined) return { ok: false, error: 'no_free_slot' };
  const character: Character = {
    id: newId(),
    name,
    slotNumber: slot,
    status: 'active',
    level: 0,
    heartsTotal: 0,
    createdDate: today,
    lastMissionCompletedDate: null,
    inactivitySince: today,
    pendingAbandonmentScene: false,
    pendingCancellationScene: false,
    milestonesShown: [],
    ...(look && { look }),
  };
  return { ok: true, state: { ...state, characters: [...state.characters, character] }, character };
}

// Quién es el personaje para el jugador: su temperamento y por qué lo eligió.
export function describeCharacter(
  state: GameState,
  characterId: string,
  personality: Pick<Character, 'temperament' | 'reason'>,
): GameState {
  return patchCharacter(state, characterId, personality);
}

// Cómo le fue al jugador en una cita ya cumplida. No toca corazones.
export function rememberFeeling(state: GameState, missionId: string, feeling: Feeling): GameState {
  const mission = state.missions.find((m) => m.id === missionId);
  if (mission?.status !== 'completed') return state;
  return patchMission(state, missionId, { feeling });
}

export type DeleteCharacterResult =
  | { ok: true; state: GameState }
  | { ok: false; error: 'character_not_found' };

// Eliminar un personaje completo y todas sus misiones (decision de Hector, 2026-06-11:
// el usuario quiere poder dejar un habito ya, sin esperar a que falle solo). Libera el
// slot para crear un personaje nuevo. No toca happyEndings: son registro historico
// independiente del personaje que los origino.
export function deleteCharacter(state: GameState, characterId: string): DeleteCharacterResult {
  if (!getCharacter(state, characterId)) return { ok: false, error: 'character_not_found' };
  return {
    ok: true,
    state: {
      ...state,
      characters: state.characters.filter((c) => c.id !== characterId),
      missions: state.missions.filter((m) => m.characterId !== characterId),
    },
  };
}

export type CreateMissionError =
  | 'character_not_found'
  | 'character_not_active'
  | 'pending_limit_reached'
  | 'deadline_in_past';

export type CreateMissionResult =
  | { ok: true; state: GameState; mission: Mission }
  | { ok: false; error: CreateMissionError };

export function createMission(
  state: GameState,
  characterId: string,
  name: string,
  difficulty: Difficulty,
  deadline: string,
  today: string,
): CreateMissionResult {
  const character = getCharacter(state, characterId);
  if (!character) return { ok: false, error: 'character_not_found' };
  if (character.status !== 'active') return { ok: false, error: 'character_not_active' };
  if (pendingMissions(state, characterId).length >= MAX_PENDING_MISSIONS_PER_CHARACTER) {
    return { ok: false, error: 'pending_limit_reached' };
  }
  // Decisión P5 de Hector (2026-06-12): el deadline mínimo es HOY ("hoy hago X"), ya no
  // mañana. Ojo con la semántica de vencimiento: las fechas se comparan por día (dates.ts,
  // TC-039), así que una misión con deadline hoy se considera vencida mañana al abrir.
  if (daysBetween(today, deadline) < 0) {
    return { ok: false, error: 'deadline_in_past' };
  }
  const mission: Mission = {
    id: newId(),
    characterId,
    name,
    difficulty,
    deadline,
    status: 'pending',
    completedDate: null,
    heartsAwarded: null,
  };
  return { ok: true, state: { ...state, missions: [...state.missions, mission] }, mission };
}

export type CompleteMissionResult =
  | {
      kind: 'completed';
      state: GameState;
      heartsEarned: number;
      leveledUp: boolean;
      newLevel: Level;
      wedding: boolean;
    }
  | { kind: 'invalid'; error: 'mission_not_found' | 'mission_not_pending' };

// Decisión P4 de Hector (2026-06-12) — derecho de réplica: una misión vencida SÍ se puede
// completar ("Sí lo hice (tarde)"). calcHeartsEarned aplica el multiplicador por retraso de
// mecanicas-detalle §4 (75% / 50% / 25%, redondeo hacia arriba). El camino alternativo
// ("Aceptar la pérdida") es acceptMissionLoss, abajo.
export function completeMission(state: GameState, missionId: string, today: string): CompleteMissionResult {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission) return { kind: 'invalid', error: 'mission_not_found' };
  if (mission.status !== 'pending') return { kind: 'invalid', error: 'mission_not_pending' };

  const heartsEarned = calcHeartsEarned(mission.difficulty, mission.deadline, today);
  let next = patchMission(state, mission.id, {
    status: 'completed',
    completedDate: today,
    heartsAwarded: heartsEarned,
  });

  const character = getCharacter(next, mission.characterId);
  if (!character) return { kind: 'invalid', error: 'mission_not_found' };

  const heartsTotal = character.heartsTotal + heartsEarned;
  let level = character.level;
  let leveledUp = false;
  // Sube de a un nivel por misión, aunque heartsTotal cruce más de un umbral (TC-012).
  if (level < MAX_LEVEL && heartsTotal >= LEVEL_THRESHOLDS[level + 1]) {
    level = (level + 1) as Level;
    leveledUp = true;
  }

  next = patchCharacter(next, character.id, {
    heartsTotal,
    lastMissionCompletedDate: today,
    inactivitySince: today,
    level,
  });

  const wedding = leveledUp && level === MAX_LEVEL;
  if (wedding) next = applyWedding(next, character.id, today);

  return { kind: 'completed', state: next, heartsEarned, leveledUp, newLevel: level, wedding };
}

// Nivel 3 alcanzado: boda, archivo en HappyEnding y liberación del slot (bubble-decisions Workflow 4).
function applyWedding(state: GameState, characterId: string, today: string): GameState {
  const character = getCharacter(state, characterId);
  if (!character) return state;

  let next = patchCharacter(state, characterId, { status: 'happy_ending', slotNumber: null });
  // Las misiones pendientes restantes se cierran sin penalización (TC-029).
  next = {
    ...next,
    missions: next.missions.map((m) =>
      m.characterId === characterId && m.status === 'pending' ? { ...m, status: 'cancelled' as const } : m,
    ),
  };
  const happyEnding: HappyEnding = {
    id: newId(),
    characterName: character.name,
    originalCharacterId: characterId,
    weddingDate: today,
  };
  return { ...next, happyEndings: [...next.happyEndings, happyEnding] };
}

export type CancelMissionResult =
  | { ok: true; state: GameState; penalty: number }
  | { ok: false; error: 'mission_not_found' | 'mission_not_pending' };

export function cancelMission(state: GameState, missionId: string): CancelMissionResult {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission) return { ok: false, error: 'mission_not_found' };
  if (mission.status !== 'pending') return { ok: false, error: 'mission_not_pending' };

  const penalty = CANCEL_PENALTY[mission.difficulty];
  let next = patchMission(state, mission.id, { status: 'cancelled', heartsAwarded: -penalty });
  next = applyPenalty(next, mission.characterId, penalty);
  return { ok: true, state: next, penalty };
}

export type RescheduleMissionResult =
  | { ok: true; state: GameState; penalty: number; newMission: Mission }
  | { ok: false; error: 'mission_not_found' | 'mission_not_pending' | 'deadline_in_past' };

// Cambiar la fecha límite = cancelar la misión original (con penalización) y crear una
// nueva con la fecha nueva (TC-023, bubble-decisions Workflow 6).
export function rescheduleMission(
  state: GameState,
  missionId: string,
  newDeadline: string,
  today: string,
): RescheduleMissionResult {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission) return { ok: false, error: 'mission_not_found' };

  // Validar la fecha nueva ANTES de cancelar: si es inválida (P5: mínimo hoy), no se
  // penaliza al usuario por un cambio que no va a suceder.
  if (daysBetween(today, newDeadline) < 0) return { ok: false, error: 'deadline_in_past' };

  const cancelled = cancelMission(state, missionId);
  if (!cancelled.ok) return cancelled;

  const created = createMission(
    cancelled.state,
    mission.characterId,
    mission.name,
    mission.difficulty,
    newDeadline,
    today,
  );
  // Al cancelar se liberó un slot de pendientes y la fecha ya se validó, así que crear no puede fallar.
  if (!created.ok) return { ok: false, error: 'mission_not_found' };

  return { ok: true, state: created.state, penalty: cancelled.penalty, newMission: created.mission };
}

export type PostponeMissionResult =
  | { ok: true; state: GameState }
  | { ok: false; error: 'mission_not_found' | 'mission_not_pending' | 'already_moved' | 'deadline_in_past' };

// Mover la cita (decisión de Hector, 2026-12-22): sin costo y una sola vez por misión.
// No toca el reloj de abandono: mover no es cumplir.
export function postponeMission(
  state: GameState,
  missionId: string,
  newDeadline: string,
  today: string,
): PostponeMissionResult {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission) return { ok: false, error: 'mission_not_found' };
  if (mission.status !== 'pending') return { ok: false, error: 'mission_not_pending' };
  if (mission.moved) return { ok: false, error: 'already_moved' };
  if (daysBetween(today, newDeadline) < 0) return { ok: false, error: 'deadline_in_past' };
  return { ok: true, state: patchMission(state, missionId, { deadline: newDeadline, moved: true }) };
}

function failMission(state: GameState, mission: Mission): GameState {
  const penalty = CANCEL_PENALTY[mission.difficulty];
  const next = patchMission(state, mission.id, { status: 'failed', heartsAwarded: -penalty });
  return applyPenalty(next, mission.characterId, penalty);
}

export type AcceptMissionLossResult =
  | { ok: true; state: GameState; penalty: number }
  | { ok: false; error: 'mission_not_found' | 'mission_not_pending' };

// Decisión P4 de Hector (2026-06-12): "Aceptar la pérdida" de una misión vencida — el flujo
// que antes era automático (checkExpiredMissions al abrir la app) ahora es una decisión del
// usuario en la Pantalla 4: la misión pasa a failed, se aplica la penalización por dificultad
// y se agenda la escena de cancelación. La UI solo ofrece esta opción para misiones vencidas;
// el motor exige únicamente que siga pendiente.
export function acceptMissionLoss(state: GameState, missionId: string): AcceptMissionLossResult {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission) return { ok: false, error: 'mission_not_found' };
  if (mission.status !== 'pending') return { ok: false, error: 'mission_not_pending' };
  return { ok: true, state: failMission(state, mission), penalty: CANCEL_PENALTY[mission.difficulty] };
}

// Las escenas se muestran una sola vez: la UI llama esto al cerrar la escena
// (botón "Cerrar este capítulo" / "Entendido") para limpiar el flag.

export function acknowledgeAbandonmentScene(state: GameState, characterId: string): GameState {
  return patchCharacter(state, characterId, { pendingAbandonmentScene: false });
}

export function acknowledgeCancellationScene(state: GameState, characterId: string): GameState {
  return patchCharacter(state, characterId, { pendingCancellationScene: false });
}

// A1 (motor de reactividad, P8-a): marca un hito como mostrado para que no vuelva a aparecer.
// Idempotente — si el id ya está en milestonesShown, no cambia nada. Es el único efecto
// secundario de estado del motor (reactionFor no muta: solo reporta el hito pendiente).
// Mismo estilo que acknowledge*Scene.
export function acknowledgeMilestone(
  state: GameState,
  characterId: string,
  milestoneId: string,
): GameState {
  const character = getCharacter(state, characterId);
  if (!character || character.milestonesShown.includes(milestoneId)) return state;
  return patchCharacter(state, characterId, {
    milestonesShown: [...character.milestonesShown, milestoneId],
  });
}

export interface AbandonmentEvent {
  characterId: string;
  previousLevel: Level;
  newLevel: Level;
  slotFreed: boolean;
}

export interface AbandonmentResult {
  state: GameState;
  events: AbandonmentEvent[];
}

// Check al abrir la app (bubble-decisions Workflow 2/5). El reloj nunca para: por cada
// 21 días completos desde inactivitySince se aplica una bajada de nivel; en nivel 0 el
// personaje se va (status abandoned, slot liberado, pendientes a failed sin penalización
// extra). El ancla avanza 21 días por bajada aplicada, así el check es idempotente y las
// bajadas se acumulan si el usuario vuelve después de mucho tiempo.
// heartsTotal nunca cambia por abandono (TC-017/TC-042).
export function checkAbandonment(state: GameState, today: string): AbandonmentResult {
  let next = state;
  const events: AbandonmentEvent[] = [];
  for (const character of state.characters) {
    if (character.status !== 'active') continue;
    const periods = Math.floor(daysInactive(character, today) / ABANDONMENT_DAYS);
    if (periods <= 0) continue;

    let level = character.level;
    let abandoned = false;
    let periodsApplied = 0;
    for (let i = 0; i < periods; i++) {
      periodsApplied++;
      if (level > 0) {
        level = (level - 1) as Level;
      } else {
        abandoned = true;
        break;
      }
    }

    if (abandoned) {
      next = patchCharacter(next, character.id, {
        level,
        status: 'abandoned',
        slotNumber: null,
        pendingAbandonmentScene: true,
      });
      next = {
        ...next,
        missions: next.missions.map((m) =>
          m.characterId === character.id && m.status === 'pending' ? { ...m, status: 'failed' as const } : m,
        ),
      };
    } else {
      next = patchCharacter(next, character.id, {
        level,
        pendingAbandonmentScene: true,
        inactivitySince: addDays(character.inactivitySince, periodsApplied * ABANDONMENT_DAYS),
      });
    }
    events.push({ characterId: character.id, previousLevel: character.level, newLevel: level, slotFreed: abandoned });
  }
  return { state: next, events };
}
