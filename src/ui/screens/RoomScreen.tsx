// El cuarto de un personaje: lo ves de cerca, te dice algo y cumples la cita ahí mismo.

import type { Character, GameState } from '../../types';
import { daysInactive, daysUntilLeaving, isAtRisk } from '../../game/engine';
import { citasOf, messageFrom } from '../citas';
import { CitaCard, type CitaActions } from '../components/CitaCard';
import { HeartsBar } from '../components/HeartsBar';
import { Sprite } from '../components/Sprite';
import { Button } from '../components/Button';
import cuarto1 from '../../assets/casa/cuarto-1.webp';
import cuarto2 from '../../assets/casa/cuarto-2.webp';
import cuarto3 from '../../assets/casa/cuarto-3.webp';

const ROOMS = [cuarto1, cuarto2, cuarto3];

interface RoomScreenProps extends CitaActions {
  state: GameState;
  character: Character;
  today: string;
  onBack: () => void;
  onOpenChat: () => void;
  onOpenProfile: () => void;
  onCreateMission: () => void;
}

export function RoomScreen({
  state,
  character,
  today,
  onBack,
  onOpenChat,
  onOpenProfile,
  onCreateMission,
  ...actions
}: RoomScreenProps) {
  const citas = citasOf(state, character.id);
  const atRisk = isAtRisk(character, today);
  const daysLeft = daysUntilLeaving(daysInactive(character, today));
  const tab = 'box-pixel min-h-11 px-3 font-bold';

  return (
    <div
      className="flex min-h-svh flex-col bg-night bg-cover bg-center"
      style={{ backgroundImage: `url(${ROOMS[(character.slotNumber ?? 1) - 1]})` }}
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-4">
        <div className="flex justify-between gap-2">
          <button onClick={onBack} className={tab}>
            ‹ Casa
          </button>
          <div className="flex gap-2">
            <button onClick={onOpenChat} className={tab}>
              Chat
            </button>
            <button onClick={onOpenProfile} className={tab}>
              Su ficha
            </button>
          </div>
        </div>

        <div className="box-pixel mt-3 px-3 py-2">
          <h1 className="truncate text-lg font-extrabold leading-tight">
            {character.name}, nivel {character.level}
          </h1>
          <HeartsBar character={character} atRisk={atRisk} />
        </div>

        <div className="fit-room flex flex-1 items-end justify-center">
          <Sprite character={character} size={260} sad={atRisk} sigh={atRisk} idle={!atRisk} />
        </div>

        <p className="box-pixel mb-3 px-4 py-2 font-semibold leading-snug">
          “{messageFrom(state, character, today)}”
          {atRisk && (
            <span className="mt-1 block text-sm font-bold text-risk-strong">
              {daysLeft === 1 ? 'Le queda 1 día' : `Le quedan ${daysLeft} días`} de paciencia.
            </span>
          )}
        </p>

        {citas.length > 0 ? (
          <>
            <CitaCard key={citas[0].id} mission={citas[0]} today={today} {...actions} />
            {citas.length > 1 && (
              <button onClick={onOpenChat} className="mt-3 min-h-11 self-center rounded-cta bg-night px-4 font-bold text-bg">
                {citas.length === 2 ? 'Hay 1 cita más en el chat' : `Hay ${citas.length - 1} citas más en el chat`}
              </button>
            )}
          </>
        ) : (
          <Button onClick={onCreateMission}>Proponerle una cita</Button>
        )}
      </div>
    </div>
  );
}
