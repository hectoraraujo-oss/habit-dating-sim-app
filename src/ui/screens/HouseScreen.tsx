// La casa: pantalla principal. Un piso por personaje, con su cita más próxima en un letrero.

import type { Character, GameState } from '../../types';
import { SLOT_NUMBERS } from '../../game/constants';
import { activeCharacters, isAtRisk } from '../../game/engine';
import { formatLongDate } from '../format';
import { citasOf, isOverdue, messageFrom, needsYou, plateFor } from '../citas';
import { Face } from '../components/Face';
import { Sprite } from '../components/Sprite';
import casa from '../../assets/casa/casa.webp';

// Línea del piso de cada nivel dentro de casa.webp (992 x 1586), en % desde abajo.
const FLOOR_BOTTOM = [68, 36.5, 4];

interface HouseScreenProps {
  state: GameState;
  today: string;
  // Recién mudado: aparece con animación de nacimiento.
  bornId?: string;
  showNotice: boolean;
  onDismissNotice: () => void;
  onOpenRoom: (characterId: string) => void;
  onOpenChat: (characterId: string) => void;
  onCreateCharacter: () => void;
  onOpenData: () => void;
}

export function HouseScreen({
  state,
  today,
  bornId,
  showNotice,
  onDismissNotice,
  onOpenRoom,
  onOpenChat,
  onCreateCharacter,
  onOpenData,
}: HouseScreenProps) {
  const active = activeCharacters(state);
  const citas = active.flatMap((c) => citasOf(state, c.id));
  const todayCount = citas.filter((m) => m.deadline === today).length;
  const overdueCount = citas.filter((m) => isOverdue(m, today)).length;
  const headline =
    active.length === 0
      ? 'Casa vacía'
      : todayCount > 0
        ? `Hoy: ${todayCount} ${todayCount === 1 ? 'cita' : 'citas'}`
        : overdueCount > 0
          ? 'Te esperan'
          : 'Hoy: libre';
  const caller = active.find((c) => needsYou(state, c, today));

  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center bg-night">
      <header className="flex w-full max-w-md items-center justify-between px-5 py-2 text-bg">
        <div>
          <p className="text-sm font-semibold">{formatLongDate(today)}</p>
          <h1 className="font-display text-4xl leading-none text-spot">{headline}</h1>
        </div>
        <button onClick={onOpenData} className="min-h-11 px-2 text-sm font-bold underline underline-offset-4">
          Respaldo
        </button>
      </header>

      {showNotice && caller && (
        <div className="absolute inset-x-3 top-2 z-20 mx-auto flex max-w-md animate-card-born items-center box-pixel">
          <button onClick={() => onOpenChat(caller.id)} className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left">
            <Face character={caller} size={48} />
            <span className="min-w-0 leading-tight">
              <b className="block truncate font-extrabold">{caller.name}</b>
              <span className="line-clamp-2 text-sm font-semibold">{messageFrom(state, caller, today)}</span>
            </span>
          </button>
          <button onClick={onDismissNotice} aria-label="Cerrar aviso" className="size-11 shrink-0 text-2xl font-bold">
            ×
          </button>
        </div>
      )}

      {/* La casa completa siempre cabe: se ajusta al alto o al ancho disponible. */}
      <div className="grid min-h-0 w-full flex-1 place-items-center [container-type:size]">
        <div
          className="relative aspect-[992/1586] w-[min(100cqw,calc(100cqh*992/1586))] bg-cover [container-type:inline-size]"
          style={{ backgroundImage: `url(${casa})` }}
        >
          {SLOT_NUMBERS.map((slot, i) => {
            const character = active.find((c) => c.slotNumber === slot);
            const bottom = `${FLOOR_BOTTOM[i]}%`;
            return character ? (
              <Floor
                key={slot}
                state={state}
                character={character}
                today={today}
                bottom={bottom}
                born={character.id === bornId}
                onOpen={() => onOpenRoom(character.id)}
              />
            ) : (
              <button
                key={slot}
                onClick={onCreateCharacter}
                className="absolute inset-x-[4%] flex h-[24%] items-center justify-center"
                style={{ bottom }}
              >
                <span className="box-pixel px-4 py-2 font-extrabold">+ Mudar un hobby</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const PLATE = { today: 'bg-spot', alert: 'bg-primary', quiet: 'bg-bg' };

function Floor({
  state,
  character,
  today,
  bottom,
  born,
  onOpen,
}: {
  state: GameState;
  character: Character;
  today: string;
  bottom: string;
  born: boolean;
  onOpen: () => void;
}) {
  const atRisk = isAtRisk(character, today);
  const plate = plateFor(state, character, today);
  return (
    <button
      onClick={onOpen}
      aria-label={`Entrar al cuarto de ${character.name}. ${plate.text}`}
      className="absolute inset-x-[3%] h-[26%]"
      style={{ bottom }}
    >
      <span
        className={`absolute bottom-0 left-[20%] block h-[38cqw] w-[38cqw] ${born ? 'animate-card-born' : ''} [&>svg]:h-full! [&>svg]:w-full!`}
      >
        <Sprite character={character} sad={atRisk} sigh={atRisk} idle={!atRisk && !born} />
      </span>
      <span
        className={`absolute top-[26%] right-[1%] w-[38%] rounded-cta border-3 border-night px-1 py-0.5 text-center text-[clamp(13px,3.9cqw,17px)] font-bold leading-tight text-ink ${PLATE[plate.tone]}`}
      >
        <span className="line-clamp-2 break-words">{plate.text}</span>
      </span>
    </button>
  );
}
