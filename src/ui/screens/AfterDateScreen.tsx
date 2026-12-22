// Después de cumplir: el personaje pregunta cómo te fue y propone la siguiente cita.
// Contestar no da corazones; sirve para que se acuerde (game/memory.ts).

import { useState } from 'react';
import type { Character, Feeling, Mission } from '../../types';
import { VOICES } from '../../game/voices';
import { formatWeekday } from '../format';
import { lookFor } from '../look';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { Camera, type Shot } from '../camera/Camera';

const FEELINGS: [Feeling, string][] = [
  ['encanto', 'Me encantó'],
  ['bien', 'Bien'],
  ['costo', 'Me costó'],
];
const NEUTRAL: Record<Feeling, string> = {
  encanto: 'A mí también. Ya quiero la siguiente.',
  bien: 'Qué bueno. Me gusta vernos así.',
  costo: 'Y viniste igual. Eso lo guardo.',
};

interface AfterDateScreenProps {
  character: Character;
  mission: Mission;
  today: string;
  // Fecha propuesta para repetir, o null si ya no caben más citas.
  repeatOn: string | null;
  onFeeling: (feeling: Feeling) => void;
  onRepeat: () => void;
  onLeave: () => void;
}

export function AfterDateScreen({ character, mission, today, repeatOn, onFeeling, onRepeat, onLeave }: AfterDateScreenProps) {
  const [answered, setAnswered] = useState(false);
  const who = { name: character.name, look: lookFor(character) };
  const room = `cuarto-${character.slotNumber ?? 1}` as const;
  const feeling = mission.feeling;

  const shot: Shot =
    answered && feeling
      ? {
          id: 'reply',
          set: { name: room, from: [1300, [0.5, 0.5], [195, 360]], blur: 3 },
          character: { ...who, from: [560, [0.5, 0.34], [195, 330]], to: [600, [0.5, 0.34], [195, 330]], tilt: feeling === 'costo' ? 6 : -6 },
          move: 1200,
          says: { text: character.temperament ? VOICES[character.temperament].feelings[feeling] : NEUTRAL[feeling], y: 40 },
          controlsDelay: 700,
          controls: (
            <div className="grid gap-2">
              {repeatOn ? (
                <>
                  <p className="text-center font-semibold leading-snug [overflow-wrap:anywhere]">{mission.name}</p>
                  <Button onClick={onRepeat}>¿Repetimos {formatWeekday(repeatOn, today)}?</Button>
                  <button type="button" onClick={onLeave} className="min-h-11 font-bold underline underline-offset-4">
                    Luego vemos
                  </button>
                </>
              ) : (
                <Button onClick={onLeave}>Volver a casa</Button>
              )}
            </div>
          ),
        }
      : {
          id: 'ask',
          set: { name: room, from: [1000, [0.5, 0.5], [195, 360]] },
          character: { ...who, from: [380, [0.5, 0.5], [195, 370]] },
          says: { text: '¿Cómo te fue?', y: 90 },
          controls: (
            <div className="flex gap-2">
              {FEELINGS.map(([value, label]) => (
                <Chip
                  key={value}
                  on={false}
                  onClick={() => {
                    onFeeling(value);
                    setAnswered(true);
                  }}
                >
                  {label}
                </Chip>
              ))}
            </div>
          ),
        };

  return <Camera shot={shot} onNext={onLeave} skip={answered ? undefined : { label: 'Ahora no', onSkip: onLeave }} />;
}
