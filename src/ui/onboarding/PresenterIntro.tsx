// Apertura del episodio 1. "Saltar intro" va directo al casting: crear el primer personaje
// nunca se salta.

import { useState } from 'react';
import { PresenterDialog } from '../components/PresenterDialog';
import { INTRO_FRAMES, TUTORIAL_BADGE } from './script';

export function PresenterIntro({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const frame = INTRO_FRAMES[index];
  const last = index === INTRO_FRAMES.length - 1;

  return (
    <PresenterDialog
      pose={frame.pose}
      telop={frame.telop}
      badge={TUTORIAL_BADGE}
      cta={last ? '¡Al casting!' : 'Seguir'}
      onAdvance={() => (last ? onDone() : setIndex(index + 1))}
      onSkip={onDone}
    >
      {frame.text}
    </PresenterDialog>
  );
}
