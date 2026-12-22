// Pestaña Show: cómo va la semana, repetición del último cierre y el álbum de bodas.

import type { GameState } from '../../types';
import { currentWeek, lastSunday } from '../../game/show';
import { addDays, daysBetween } from '../../game/dates';
import { formatShortDate } from '../format';
import { Button } from '../components/Button';
import { Ranking } from '../components/Ranking';

interface ShowScreenProps {
  state: GameState;
  today: string;
  // undefined si todavía no hay ningún cierre que repetir.
  onReplay?: () => void;
}

export function ShowScreen({ state, today, onReplay }: ShowScreenProps) {
  const report = currentWeek(state, today);
  const daysLeft = daysBetween(today, addDays(lastSunday(today), 7));

  return (
    <div className="flex-1 bg-bg text-ink">
      <header className="bg-night px-5 py-5 text-bg">
        <div className="mx-auto max-w-md">
          <h1 className="font-display text-5xl leading-none">El show</h1>
          <p className="mt-1 font-semibold text-spot">
            {daysLeft === 1 ? 'El próximo cierre es mañana' : `Próximo cierre: domingo, en ${daysLeft} días`}
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-md space-y-8 px-4 py-6">
        <section>
          <h2 className="mb-3 text-xl font-extrabold">Así va la semana</h2>
          {report.rows.length > 0 ? (
            <Ranking rows={report.rows} live />
          ) : (
            <p className="font-semibold text-ink-soft">Muda a alguien a la casa para empezar la tabla.</p>
          )}
          {onReplay && (
            <Button onClick={onReplay} variant="secondary" className="mt-5">
              Repetir el último cierre
            </Button>
          )}
        </section>
        <section>
          <h2 className="mb-3 text-xl font-extrabold">Álbum de bodas</h2>
          {state.happyEndings.length === 0 ? (
            <p className="font-semibold text-ink-soft">Aquí van a quedar tus bodas.</p>
          ) : (
            <ul className="space-y-2">
              {state.happyEndings.map((h) => (
                <li key={h.id} className="box-pixel flex justify-between gap-3 px-4 py-3 font-bold">
                  <span className="truncate">{h.characterName}</span>
                  <span className="shrink-0 text-ink-soft">{formatShortDate(h.weddingDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
