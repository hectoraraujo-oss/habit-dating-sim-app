// Tarjeta de una cita: cumplir, mover (una vez) o dejarla ir. Es la única forma de resolver
// una misión; la usan el cuarto y el chat.

import { useState } from 'react';
import type { Mission } from '../../types';
import { CANCEL_PENALTY } from '../../game/constants';
import { addDays } from '../../game/dates';
import { calcHeartsEarned } from '../../game/hearts';
import { DIFFICULTY_LABEL, formatDeadline, formatShortDate } from '../format';
import { isOverdue } from '../citas';
import { Button } from './Button';

export interface CitaActions {
  onComplete: (missionId: string) => void;
  // Vencida: aceptar la pérdida. A tiempo: cancelar. Misma penalización.
  onDrop: (missionId: string) => void;
  onMove: (missionId: string, deadline: string) => void;
}

interface CitaCardProps extends CitaActions {
  mission: Mission;
  today: string;
}

export function CitaCard({ mission, today, onComplete, onDrop, onMove }: CitaCardProps) {
  const [asking, setAsking] = useState<'move' | 'drop' | null>(null);
  const overdue = isOverdue(mission, today);
  const reward = calcHeartsEarned(mission.difficulty, mission.deadline, today);
  const penalty = CANCEL_PENALTY[mission.difficulty];
  const link = 'min-h-11 px-2 text-sm font-bold underline underline-offset-4';

  return (
    <article className="box-pixel p-4 text-left">
      <p className="font-display text-2xl leading-none text-love">
        {overdue
          ? `Era para el ${formatShortDate(mission.deadline)}`
          : `Cita: ${formatDeadline(mission.deadline, today)}`}
      </p>
      <h2 className="mt-1 text-xl font-extrabold leading-tight break-words">{mission.name}</h2>
      <p className="mb-3 text-sm font-semibold text-ink-soft">
        {DIFFICULTY_LABEL[mission.difficulty]}. {overdue ? 'Tarde vale' : 'Vale'} {reward} corazones.
      </p>

      {asking === 'move' ? (
        <div>
          <p className="mb-2 font-bold">¿Para cuándo? Solo se puede mover una vez.</p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                [1, 'Mañana'],
                [3, 'En 3 días'],
                [7, 'En 7 días'],
              ] as const
            ).map(([days, label]) => (
              <button
                key={days}
                onClick={() => onMove(mission.id, addDays(today, days))}
                className="min-h-11 rounded-cta border-3 border-night bg-spot px-1 text-sm font-bold"
              >
                {label}
              </button>
            ))}
          </div>
          <button onClick={() => setAsking(null)} className={link}>
            Mejor no
          </button>
        </div>
      ) : asking === 'drop' ? (
        <div>
          <p className="mb-2 font-bold">Pierden {penalty} corazones. ¿La dejas ir?</p>
          <div className="flex gap-2">
            <Button onClick={() => setAsking(null)} variant="secondary" className="px-2! text-base!">
              Todavía no
            </Button>
            <Button onClick={() => onDrop(mission.id)} variant="destructive" className="px-2! text-base!">
              Dejarla ir
            </Button>
          </div>
        </div>
      ) : (
        <>
          <Button onClick={() => onComplete(mission.id)}>{overdue ? 'Sí la hice, tarde' : 'Ya lo hice'}</Button>
          <div className="mt-2 flex justify-between">
            {mission.moved ? (
              <span className="flex min-h-11 items-center px-2 text-sm font-semibold text-ink-soft">
                Ya la moviste una vez
              </span>
            ) : (
              <button onClick={() => setAsking('move')} className={link}>
                Mover la cita
              </button>
            )}
            <button onClick={() => setAsking('drop')} className={link}>
              {overdue ? 'No la hice' : 'Cancelar'}
            </button>
          </div>
        </>
      )}
    </article>
  );
}
