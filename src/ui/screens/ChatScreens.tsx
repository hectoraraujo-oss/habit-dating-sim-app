// El celular: lista de mensajes y conversación con cada personaje. Los mensajes se derivan de
// las citas; no se guarda ninguna conversación aparte.

import type { Character, GameState, Mission } from '../../types';
import { MAX_PENDING_MISSIONS_PER_CHARACTER } from '../../game/constants';
import { daysBetween } from '../../game/dates';
import { activeCharacters } from '../../game/engine';
import { citasOf, messageFrom, needsYou } from '../citas';
import { formatShortDate } from '../format';
import { Button } from '../components/Button';
import { CitaCard, type CitaActions } from '../components/CitaCard';
import { Cupido } from '../components/Cupido';
import { Face } from '../components/Face';

// Cada cuántos días sin respaldar vuelve Cupido a sugerirlo.
const BACKUP_NUDGE_DAYS = 14;

interface ChatListProps {
  state: GameState;
  today: string;
  onOpenChat: (characterId: string) => void;
  onOpenData: () => void;
  onOpenShow: () => void;
}

export function ChatListScreen({ state, today, onOpenChat, onOpenData, onOpenShow }: ChatListProps) {
  const active = activeCharacters(state).sort(
    (a, b) => Number(needsYou(state, b, today)) - Number(needsYou(state, a, today)),
  );
  const needsBackup =
    active.length > 0 &&
    (state.lastExportDate === null || daysBetween(state.lastExportDate, today) > BACKUP_NUDGE_DAYS);
  const row = 'flex w-full items-center gap-4 border-b-2 border-border px-5 py-4 text-left';

  return (
    <div className="flex-1 bg-bg text-ink">
      <header className="bg-night px-5 py-5 text-bg">
        <h1 className="mx-auto max-w-md font-display text-5xl leading-none">Mensajes</h1>
      </header>
      <ul className="mx-auto max-w-md">
        {active.map((character) => (
          <li key={character.id}>
            <button onClick={() => onOpenChat(character.id)} className={row}>
              <Face character={character} />
              <span className="min-w-0 flex-1 leading-tight">
                <b className="block truncate text-lg font-extrabold">{character.name}</b>
                <span className="line-clamp-2 font-semibold text-ink-soft">{messageFrom(state, character, today)}</span>
              </span>
              {needsYou(state, character, today) && (
                <span className="shrink-0 rounded-full bg-primary px-3 text-sm font-extrabold">Nuevo</span>
              )}
            </button>
          </li>
        ))}
        <li>
          <button onClick={needsBackup ? onOpenData : onOpenShow} className={row}>
            <span className="grid size-14 shrink-0 place-items-center rounded-full border-2 border-night bg-spot">
              <Cupido pose="saludo" size={46} />
            </span>
            <span className="leading-tight">
              <b className="block text-lg font-extrabold">Cupido</b>
              <span className="font-semibold text-ink-soft">
                {needsBackup
                  ? 'Tu casa vive solo en este celular. ¡Guarda un respaldo, por lo que más quieras!'
                  : '¡El próximo show es el domingo! ¿Quieres ver cómo va la tabla?'}
              </span>
            </span>
          </button>
        </li>
      </ul>
    </div>
  );
}

interface ChatProps extends CitaActions {
  state: GameState;
  character: Character;
  today: string;
  onBack: () => void;
  onOpenRoom: () => void;
  onCreateMission: () => void;
}

export function ChatScreen({ state, character, today, onBack, onOpenRoom, onCreateMission, ...actions }: ChatProps) {
  const citas = citasOf(state, character.id);
  const history = state.missions
    .filter((m) => m.characterId === character.id && m.status !== 'pending')
    .slice(-3);

  return (
    <div className="flex min-h-svh flex-col bg-surface-soft text-ink">
      <header className="sticky top-0 z-10 bg-night text-bg">
        <div className="mx-auto flex max-w-md items-center gap-3 px-3 py-3">
          <button onClick={onBack} aria-label="Volver" className="size-11 text-3xl leading-none">
            ‹
          </button>
          <button onClick={onOpenRoom} className="flex min-w-0 items-center gap-3 text-left">
            <Face character={character} size={48} />
            <span className="min-w-0 leading-tight">
              <h1 className="truncate text-xl font-extrabold">{character.name}</h1>
              <span className="text-sm font-semibold text-spot">en su cuarto</span>
            </span>
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-4 py-4">
        {history.map((mission) => (
          <Memory key={mission.id} mission={mission} />
        ))}
        <Bubble>{messageFrom(state, character, today)}</Bubble>
        {citas.map((mission) => (
          <CitaCard key={mission.id} mission={mission} today={today} {...actions} />
        ))}
      </main>

      <footer className="mx-auto w-full max-w-md px-4 pb-6">
        {citas.length < MAX_PENDING_MISSIONS_PER_CHARACTER ? (
          <Button onClick={onCreateMission} variant={citas.length > 0 ? 'secondary' : 'primary'}>
            {citas.length > 0 ? 'Proponer otra cita' : 'Proponerle una cita'}
          </Button>
        ) : (
          <p className="text-center font-semibold text-ink-soft">Ya tienen 3 citas. Cumple una para proponer otra.</p>
        )}
      </footer>
    </div>
  );
}

function Memory({ mission }: { mission: Mission }) {
  const done = mission.status === 'completed';
  return (
    <>
      <p className="text-center text-sm font-semibold text-ink-soft">
        {formatShortDate(mission.completedDate ?? mission.deadline)}
      </p>
      <Bubble mine>{done ? `Ya lo hice: ${mission.name}` : `No pude con esto: ${mission.name}`}</Bubble>
      <Bubble>{done ? `Lo sentí. +${mission.heartsAwarded ?? 0} corazones.` : 'Te esperé un rato. Aquí sigo.'}</Bubble>
    </>
  );
}

function Bubble({ mine = false, children }: { mine?: boolean; children: React.ReactNode }) {
  return (
    <p
      className={`max-w-[80%] rounded-2xl px-4 py-2 font-semibold leading-snug break-words ${
        mine ? 'self-end rounded-br-sm bg-[#ffb7d4]' : 'self-start rounded-bl-sm border-2 border-border bg-surface'
      }`}
    >
      {children}
    </p>
  );
}
