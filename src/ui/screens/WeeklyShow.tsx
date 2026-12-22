// Cierre de show: el episodio de cada domingo. Resumen, estrella, quien quedó en el olvido y la tabla.
// Es una lectura de la semana: no quita ni da corazones.

import { useState, type ReactNode } from 'react';
import type { ShowReport, ShowRow } from '../../game/show';
import { formatDayMonth } from '../format';
import { PresenterDialog } from '../components/PresenterDialog';
import { Ranking } from '../components/Ranking';
import { Sprite } from '../components/Sprite';
import type { CupidoPose } from '../components/Cupido';

interface WeeklyShowProps {
  report: ShowReport;
  episode: number;
  onFinish: () => void;
  // Cierra el show e invita al olvidado.
  onInvite: (characterId: string) => void;
}

interface Segment {
  pose: CupidoPose;
  telop: string;
  text: string;
  stage?: ReactNode;
}

const citas = (n: number) => `${n} ${n === 1 ? 'cita' : 'citas'}`;
const names = (rows: ShowRow[]) => rows.map((r) => r.character.name).join(' y ');

function Cast({ rows, sad = false }: { rows: ShowRow[]; sad?: boolean }) {
  return (
    <div className={`flex items-end justify-center ${rows.length === 1 ? 'fit-stage' : ''}`}>
      {rows.map((r) => (
        <Sprite key={r.character.id} character={r.character} size={rows.length > 1 ? 150 : 240} sad={sad} sigh={sad} idle={!sad} />
      ))}
    </div>
  );
}

function segmentsFor(report: ShowReport): Segment[] {
  const { stars, forgotten, weddings, rows, totalCompleted, totalHearts } = report;
  const segments: Segment[] = [
    {
      pose: 'saludo',
      telop: 'Cierre de show',
      text:
        totalCompleted > 0
          ? `¡Buenas noches, planeta! Semana del ${formatDayMonth(report.from)} al ${formatDayMonth(report.to)}: ${citas(totalCompleted)} y ${totalHearts} corazones. ¡Que pase el elenco!`
          : `Buenas noches. Semana del ${formatDayMonth(report.from)} al ${formatDayMonth(report.to)}. Cero citas. En el foro se oye un grillo. Se llama Kenji.`,
    },
  ];

  for (const wedding of weddings) {
    const row = rows.find((r) => r.character.id === wedding.originalCharacterId);
    segments.push({
      pose: 'celebrar',
      telop: '¡Hubo boda!',
      text: `¡${wedding.characterName} se casó contigo esta semana! Sigo llorando. Maquillaje, por favor. ¡MAQUILLAJE!`,
      stage: row && <Cast rows={[row]} />,
    });
  }

  if (stars.length === 1) {
    const [star] = stars;
    segments.push({
      pose: 'celebrar',
      telop: 'La estrella',
      text: `¡${star.character.name}! ${citas(star.completed)} esta semana. Mira nada más ese brillo. ¡Eso se llama atención!`,
      stage: <Cast rows={stars} />,
    });
  } else if (stars.length > 1) {
    segments.push({
      pose: 'celebrar',
      telop: '¡Empate!',
      text: `${names(stars)} terminaron iguales, con ${citas(stars[0].completed)} cada quien. ¡El corazón te alcanza para todos! ¡Qué escándalo!`,
      stage: <Cast rows={stars} />,
    });
  }

  segments.push(
    forgotten
      ? {
          pose: 'serena',
          telop: 'En el olvido',
          text: `Bajen la música. Hace ${forgotten.daysAway} días que no tienes una cita con ${forgotten.character.name}. Dice que está bien. Nadie que dice eso está bien.`,
          stage: <Cast rows={[forgotten]} sad />,
        }
      : {
          pose: 'corazon',
          telop: 'Nadie olvidado',
          text: 'Busqué lágrimas detrás del escenario. ¡No encontré ni una! Tuve que traer las mías.',
        },
    {
      pose: 'explicar',
      telop: 'La tabla',
      text: 'Así quedó la semana. ¿Quién sube el próximo domingo? ¡Eso lo decides tú!',
      stage: <Ranking rows={rows} />,
    },
  );
  return segments;
}

export function WeeklyShow({ report, episode, onFinish, onInvite }: WeeklyShowProps) {
  const [index, setIndex] = useState(0);
  const segments = segmentsFor(report);
  const segment = segments[index];
  const last = index === segments.length - 1;
  const { forgotten } = report;

  return (
    <PresenterDialog
      pose={segment.pose}
      telop={segment.telop}
      badge={`Episodio ${episode}`}
      stage={segment.stage}
      onSkip={onFinish}
      skipLabel="Saltar show"
      cta={!last ? 'Seguir' : forgotten ? 'Darle una cita' : 'Volver a casa'}
      onAdvance={() =>
        !last ? setIndex(index + 1) : forgotten ? onInvite(forgotten.character.id) : onFinish()
      }
      extra={
        last &&
        forgotten && (
          <button onClick={onFinish} className="mt-2 min-h-11 w-full font-bold underline underline-offset-4">
            Volver a casa
          </button>
        )
      }
    >
      {segment.text}
    </PresenterDialog>
  );
}
