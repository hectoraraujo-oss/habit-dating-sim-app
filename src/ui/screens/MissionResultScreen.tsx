// Resultado de cumplir una cita: la escena de su nivel, los corazones y el comentario de Cupido.
// Un hito grande va en el foro de Cupido; uno menor viaja como línea del personaje.

import { useState } from 'react';
import type { Character } from '../../types';
import type { Celebration, MilestoneReaction } from '../../game/reaction';
import { lookFor, sceneForLevel } from '../look';
import { PresenterDialog } from '../components/PresenterDialog';
import { CharacterArt } from '../components/CharacterArt';
import { Cupido } from '../components/Cupido';
import { Button } from '../components/Button';
import { HeartsBar } from '../components/HeartsBar';
import { FloatingHearts } from '../components/FloatingHearts';
import { Sprite } from '../components/Sprite';
import { useCountUp } from '../hooks/useCountUp';

interface MissionResultScreenProps {
  character: Character;
  // 0 cuando solo se cruzó un hito al entrar al cuarto.
  heartsEarned: number;
  celebration: Celebration | null;
  milestone: MilestoneReaction | null;
  onAcknowledgeMilestone: (milestoneId: string) => void;
  onContinue: () => void;
}

const CHEERS = [
  '¡El público está de pie! ¡Yo también!',
  '¡Otra toma no hace falta! ¡Salió perfecta!',
  '¡Cámara tres, acércate! ¡Quiero ver ese amor!',
];

export function MissionResultScreen({
  character,
  heartsEarned,
  celebration,
  milestone,
  onAcknowledgeMilestone,
  onContinue,
}: MissionResultScreenProps) {
  const [milestoneOpen, setMilestoneOpen] = useState(heartsEarned === 0);
  const earned = useCountUp(0, heartsEarned, 800);

  function finish() {
    if (milestone) onAcknowledgeMilestone(milestone.id);
    onContinue();
  }

  if (milestoneOpen && milestone) {
    return (
      <PresenterDialog
        pose="corazon"
        telop="¡Aniversario!"
        stage={<Sprite character={character} size={240} idle />}
        onAdvance={finish}
      >
        {milestone.cupidoLine} <i>“{milestone.line}”</i>
      </PresenterDialog>
    );
  }

  const line = celebration?.characterLine ?? (milestone?.big ? undefined : milestone?.line);
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-night text-bg">
      <div className="relative h-[clamp(200px,calc(100svh-400px),52svh)] overflow-hidden">
        <CharacterArt
          name={character.name}
          look={lookFor(character)}
          scene={sceneForLevel(character.level)}
          alt={`${character.name} celebra contigo`}
          preserveAspectRatio="xMidYMid slice"
          className="animate-scene-image-in h-full w-full"
        />
        <FloatingHearts />
      </div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-6">
        <h1 className="telop animate-telop relative -mt-7 text-[clamp(2.75rem,14vw,3.75rem)]">¡Cumpliste!</h1>
        <div className="mt-4 flex items-center gap-4">
          <Cupido pose="celebrar" size={112} />
          <div className="text-lg font-bold leading-snug">
            <p>“{celebration?.cupidoLine ?? CHEERS[character.heartsTotal % CHEERS.length]}”</p>
            <p className="mt-1 text-2xl font-extrabold text-spot">+{earned} corazones</p>
          </div>
        </div>
        <div className="box-pixel mt-4 mb-5 px-4 py-3">
          {line && <p className="mb-2 font-semibold leading-snug">“{line}”</p>}
          <HeartsBar character={character} animateFromHearts={Math.max(0, character.heartsTotal - heartsEarned)} />
        </div>
        <div className="mt-auto">
          <Button onClick={() => (milestone?.big ? setMilestoneOpen(true) : finish())}>
            {milestone?.big ? 'Seguir' : 'Volver a casa'}
          </Button>
        </div>
      </div>
    </div>
  );
}
