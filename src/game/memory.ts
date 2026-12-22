// Lo que el personaje recuerda de ti: por qué lo elegiste y cómo te fue. Capa de lectura.
// La memoria nunca se usa para reclamar: solo aparece cuando todo va en calma.

import type { Character, Mission } from '../types';
import { daysBetween } from './dates';
import type { ReactionState } from './reaction';

const CALM: readonly ReactionState[] = ['default', 'goodStreak', 'firstDone', 'firstHardDone'];
const REASON_AFTER = 3;

function completedOf(missions: Mission[], characterId: string): Mission[] {
  return missions
    .filter((m) => m.characterId === characterId && m.status === 'completed' && m.completedDate !== null)
    .sort((a, b) => (a.completedDate as string).localeCompare(b.completedDate as string));
}

// Un recuerdo para hoy, o null si no toca. Aparece un día sí y un día no.
export function memoryLine(
  character: Character,
  missions: Mission[],
  today: string,
  state: ReactionState,
): string | null {
  const days = Math.max(0, daysBetween(character.createdDate, today));
  if (!CALM.includes(state) || days % 2 === 0) return null;

  const completed = completedOf(missions, character.id);
  const last = completed.at(-1);
  const memories: string[] = [];
  if (character.reason && completed.length >= REASON_AFTER) {
    memories.push(`Me dijiste: “${character.reason}”. Llevamos ${completed.length} citas. No se me olvida.`);
  }
  if (last?.feeling === 'encanto') memories.push(`Sigo pensando en “${last.name}”. Dijiste que te encantó.`);
  if (last?.feeling === 'bien') memories.push(`“${last.name}” salió bien. Me gusta vernos así.`);
  if (last?.feeling === 'costo') memories.push(`“${last.name}” te costó, y viniste igual. Eso lo guardo.`);
  return memories.length > 0 ? memories[Math.floor(days / 2) % memories.length] : null;
}

// En cuántos días proponer la siguiente cita: el mismo ritmo que traen, de 1 a 7. Sin historia, 2.
export function daysToRepeat(missions: Mission[], characterId: string): number {
  const dates = [...new Set(completedOf(missions, characterId).map((m) => m.completedDate as string))];
  if (dates.length < 2) return 2;
  return Math.min(7, Math.max(1, daysBetween(dates[dates.length - 2], dates[dates.length - 1])));
}
