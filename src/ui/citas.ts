// Lectura de las citas (misiones pendientes) para la casa, el cuarto y el chat.

import type { Character, GameState, Mission } from '../types';
import { daysBetween } from '../game/dates';
import { daysTogether, isAtRisk, pendingMissions } from '../game/engine';
import { memoryLine } from '../game/memory';
import { reactionFor } from '../game/reaction';
import { VOICES } from '../game/voices';
import { formatDeadline } from './format';

export function citasOf(state: GameState, characterId: string): Mission[] {
  return pendingMissions(state, characterId).sort((a, b) => a.deadline.localeCompare(b.deadline));
}

export function isOverdue(mission: Mission, today: string): boolean {
  return daysBetween(mission.deadline, today) > 0;
}

// ¿Este personaje necesita algo hoy? Alimenta el contador del chat y el aviso de la casa.
export function needsYou(state: GameState, character: Character, today: string): boolean {
  const next = citasOf(state, character.id)[0];
  return (next !== undefined && next.deadline <= today) || isAtRisk(character, today);
}

// Letrero junto al personaje en la casa.
export function plateFor(
  state: GameState,
  character: Character,
  today: string,
): { text: string; tone: 'today' | 'alert' | 'quiet' } {
  const next = citasOf(state, character.id)[0];
  if (next && isOverdue(next, today)) return { text: '¿Qué pasó?', tone: 'alert' };
  if (next?.deadline === today) return { text: `Hoy: ${next.name}`, tone: 'today' };
  if (isAtRisk(character, today)) return { text: 'Te extraña', tone: 'alert' };
  if (next) return { text: `${formatDeadline(next.deadline, today)}: ${next.name}`, tone: 'quiet' };
  return { text: 'Sin cita', tone: 'quiet' };
}

const TODAY_LINES: readonly string[] = ['¿Sigue en pie lo de hoy?', 'Hoy nos toca. Ya me arreglé.', 'Te aparté el día.'];

// Lo que el personaje te escribe. Lo de hoy va primero; lo demás es un recuerdo o sale del
// motor de reactividad.
export function messageFrom(state: GameState, character: Character, today: string): string {
  const days = daysTogether(character, today);
  const next = citasOf(state, character.id)[0];
  if (next?.deadline === today) {
    const lines = character.temperament ? VOICES[character.temperament].today : TODAY_LINES;
    return lines[days % lines.length];
  }
  const reaction = reactionFor(character, state.missions, today, { variantIndex: days });
  return memoryLine(character, state.missions, today, reaction.state) ?? reaction.characterLine;
}
