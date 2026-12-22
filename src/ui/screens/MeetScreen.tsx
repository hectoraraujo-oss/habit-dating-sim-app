// Primera entrada al cuarto de alguien sin temperamento: un personaje nuevo o uno de una
// partida anterior. Eliges cómo es y te pregunta por qué lo elegiste.

import { useState } from 'react';
import type { Character, Temperament } from '../../types';
import { lookFor } from '../look';
import { Camera } from '../camera/Camera';
import { meetShots } from '../camera/meetShots';

interface MeetScreenProps {
  character: Character;
  onDone: (personality: { temperament: Temperament; reason?: string }) => void;
}

export function MeetScreen({ character, onDone }: MeetScreenProps) {
  const [index, setIndex] = useState(0);
  const [temperament, setTemperament] = useState<Temperament>();
  const [reason, setReason] = useState<string>();

  const shots = meetShots({
    name: character.name,
    look: lookFor(character),
    room: `cuarto-${character.slotNumber ?? 1}`,
    temperament,
    onTemperament: (value) => {
      setTemperament(value);
      setIndex(1);
    },
    onBack: () => setIndex(0),
    onNext: () => setIndex(2),
    onReason: (value) => {
      setReason(value);
      if (value) setIndex(3);
      else if (temperament) onDone({ temperament });
    },
  });

  return <Camera shot={shots[index]} onNext={() => temperament && onDone({ temperament, reason })} />;
}
