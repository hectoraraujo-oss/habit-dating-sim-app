// Modelo de datos del juego — ver docs/REGLAS.md y docs/ARQUITECTURA.md.
//
// Convención de corazones (decisión de Hector, 2026-06-11 — alineada con bubble-schema.md):
// - heartsTotal es el ÚNICO contador. Sube al completar misiones y BAJA con penalizaciones
//   (cancelar / dejar vencer), con mínimo 0. El progreso hacia el siguiente nivel retrocede.
// - level es un campo independiente: sube al cruzar umbrales (20/60/140) y solo baja por
//   abandono (inactividad de 21 días) — nunca por penalizaciones de corazones.

export type Difficulty = 'easy' | 'medium' | 'hard';
export type CharacterStatus = 'active' | 'happy_ending' | 'abandoned';
export type MissionStatus = 'pending' | 'completed' | 'failed' | 'cancelled';
export type SlotNumber = 1 | 2 | 3;
export type Level = 0 | 1 | 2 | 3;

export type Hair = 'corto' | 'largo';
export type Accessory = 'boina' | 'bigote';
export type Outfit = 'pintor' | 'deporte';
export type WeddingOutfit = 'traje' | 'vestido';

// Cómo vistió el jugador a su personaje. El nombre del hábito va escrito en la cara.
export interface CharacterLook {
  hair: Hair;
  accessories: Accessory[];
  outfit: Outfit;
  wedding: WeddingOutfit;
}

// Cómo es el personaje: cambia todas sus frases (ver game/voices.ts).
export type Temperament = 'timido' | 'intenso' | 'bromista';

// Cómo le fue al jugador en una cita.
export type Feeling = 'encanto' | 'bien' | 'costo';

export interface Character {
  // Ausentes en partidas anteriores: se preguntan la próxima vez que se entra a su cuarto.
  temperament?: Temperament;
  // Lo que el jugador contestó a "¿Por qué yo?". Solo vive en su celular.
  reason?: string;
  // Ausente en partidas anteriores al vestidor: se deriva del id (ver ui/look.ts).
  look?: CharacterLook;
  id: string;
  name: string;
  // null cuando el slot fue liberado (boda o abandono)
  slotNumber: SlotNumber | null;
  status: CharacterStatus;
  level: Level;
  heartsTotal: number;
  // Fecha ISO (YYYY-MM-DD)
  createdDate: string;
  lastMissionCompletedDate: string | null;
  // Ancla del reloj de abandono: arranca en createdDate, se reinicia al completar una misión
  // y avanza 21 días por cada bajada de nivel aplicada (el reloj nunca para — decisión de
  // Hector, 2026-06-11). lastMissionCompletedDate queda como dato histórico/visible.
  inactivitySince: string;
  pendingAbandonmentScene: boolean;
  pendingCancellationScene: boolean;
  // A1 (motor de reactividad, P8-a): ids de hitos ya mostrados ('week1' | 'missions10' |
  // 'day30' | 'firstHard' | 'day66'). Es la ÚNICA memoria persistente del motor: el resto
  // es capa de lectura. Default []. Migración suave en storage.ts (respaldos viejos sin el
  // campo se normalizan a [], igual que onboarded) — NO sube SCHEMA_VERSION.
  milestonesShown: string[];
}

export interface Mission {
  id: string;
  characterId: string;
  name: string;
  difficulty: Difficulty;
  deadline: string;
  status: MissionStatus;
  completedDate: string | null;
  // Delta aplicado: +5/+10/+18 al completar, -3/-5/-8 al cancelar o vencer. null si pendiente.
  heartsAwarded: number | null;
  // La fecha se puede mover una sola vez sin costo (decisión de Hector, 2026-12-22).
  moved?: boolean;
  // Respuesta a "¿Cómo te fue?". Ausente si no contestó.
  feeling?: Feeling;
}

export interface HappyEnding {
  id: string;
  characterName: string;
  originalCharacterId: string;
  weddingDate: string;
}

export interface GameState {
  schemaVersion: number;
  // true = el jugador ya pasó (o saltó) el onboarding alguna vez. Vive en la raíz, no en
  // Character: es un hecho de la partida, no de un personaje (un veterano puede quedarse sin
  // personajes y seguir siendo veterano). Default en createEmptyState: false. Compatibilidad:
  // un respaldo viejo sin el campo se normaliza a true al cargar (no se re-onboardea a quien
  // ya jugó) — ver normalizeLoaded en storage.ts. NO sube SCHEMA_VERSION.
  onboarded: boolean;
  // Fecha ISO (YYYY-MM-DD) del último respaldo exportado, o null si nunca se exportó.
  // Alimenta el nudge de respaldo del Home (ICE 504: mitiga el riesgo #1 — pérdida de datos
  // de localStorage). Migración suave en storage.ts: respaldos viejos sin el campo se
  // normalizan a null al cargar (igual que onboarded) — NO sube SCHEMA_VERSION.
  lastExportDate: string | null;
  // Cierre de show semanal: último domingo ya visto y cuántos cierres van. Las partidas
  // anteriores no lo traen; storage.ts lo inyecta al leer.
  show: { lastAired: string | null; count: number };
  // Último día que se abrió la app y cuántos regresos van (ver game/comeback.ts). Ausentes en
  // partidas anteriores.
  lastOpened?: string;
  comebacks?: number;
  characters: Character[];
  missions: Mission[];
  happyEndings: HappyEnding[];
}
