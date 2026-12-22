import type { ShowRow } from '../../game/show';
import { Face } from './Face';

// La tabla de atención: citas cumplidas y, si empatan, corazones ganados.
// `live`: semana en curso; no se compara contra una semana completa.
export function Ranking({ rows, live = false }: { rows: ShowRow[]; live?: boolean }) {
  return (
    <ol className="w-full space-y-3">
      {rows.map((row) => (
        <li
          key={row.character.id}
          className={`box-pixel flex items-center gap-3 px-3 py-2 ${row.place === 1 ? 'bg-spot!' : ''}`}
        >
          <span className="w-8 text-center font-display text-4xl leading-none">
            {row.place ?? <span aria-label="Sin lugar">·</span>}
          </span>
          <Face character={row.character} size={48} />
          <span className="min-w-0 flex-1 leading-tight">
            <b className="block truncate text-lg font-extrabold">{row.character.name}</b>
            <span className="text-sm font-semibold">{trend(row, live)}</span>
          </span>
          <span className="shrink-0 text-right leading-tight">
            <b className="block font-extrabold">
              {row.completed} {row.completed === 1 ? 'cita' : 'citas'}
            </b>
            <span className="text-sm font-semibold">+{row.hearts} corazones</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function trend({ completed, previousCompleted, daysAway }: ShowRow, live: boolean): string {
  if (previousCompleted === null) return 'Recién llegó';
  if (completed === 0) return `${daysAway} ${daysAway === 1 ? 'día' : 'días'} sin cita`;
  if (live) return `Semana pasada: ${previousCompleted}`;
  const diff = completed - previousCompleted;
  if (diff > 0) return `Subió: ${diff} más`;
  if (diff < 0) return `Bajó: ${-diff} menos`;
  return 'Igual que antes';
}
