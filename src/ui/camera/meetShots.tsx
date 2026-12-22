// Conocerlo: eliges cómo es y te hace una pregunta. Lo usan el tutorial y, con los personajes
// que todavía no tienen temperamento, la primera entrada a su cuarto.

import type { CharacterLook, Temperament } from '../../types';
import { TEMPERAMENTS, VOICES } from '../../game/voices';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import type { SetName, Shot } from './Camera';
import { ReasonForm } from './ReasonForm';

interface MeetOptions {
  name: string;
  look: CharacterLook;
  room: SetName;
  temperament: Temperament | undefined;
  onTemperament: (temperament: Temperament) => void;
  // Vuelve a elegir temperamento.
  onBack: () => void;
  onNext: () => void;
  onReason: (reason: string | undefined) => void;
}

export function meetShots({ name, look, room, temperament, onTemperament, onBack, onNext, onReason }: MeetOptions): Shot[] {
  const voice = VOICES[temperament ?? 'timido'];
  const who = { name, look };
  return [
    {
      id: 'temperament',
      set: { name: 'foro', from: [1310, [0.5, 0.5], [195, 360]] },
      character: { ...who, from: [210, [0.5, 0.5], [290, 300]] },
      cupido: { pose: 'saludo', from: [560, [0.5, 0.5], [80, 480]], blur: 3 },
      telop: '¿Cómo es?',
      controls: (
        <div className="flex gap-2">
          {TEMPERAMENTS.map((option) => (
            <Chip key={option} on={temperament === option} onClick={() => onTemperament(option)}>
              {VOICES[option].label}
            </Chip>
          ))}
        </div>
      ),
    },
    {
      id: `voice-${temperament}`,
      set: { name: 'foro', from: [1310, [0.5, 0.5], [195, 360]], to: [1600, [0.5, 0.5], [195, 360]], blur: 3 },
      character: { ...who, from: [210, [0.5, 0.5], [290, 300]], to: [560, [0.5, 0.34], [195, 330]] },
      cupido: { pose: 'saludo', from: [560, [0.5, 0.5], [80, 480]], to: [560, [0.5, 0.5], [-420, 480]], blur: 3 },
      move: 700,
      says: { text: voice.hello, y: 60, delay: 600 },
      controlsDelay: 1100,
      controls: (
        <div className="grid gap-2">
          <Button onClick={onNext}>Así es</Button>
          <button type="button" onClick={onBack} className="min-h-11 font-bold underline underline-offset-4">
            Que sea de otra forma
          </button>
        </div>
      ),
    },
    {
      // El único momento lento: sin rótulo y sin Cupido.
      id: 'question',
      set: { name: room, from: [1000, [0.5, 0.5], [195, 360]], to: [1300, [0.5, 0.5], [195, 360]] },
      dark: 0.35,
      character: { ...who, from: [330, [0.5, 0.34], [195, 290]], to: [600, [0.5, 0.34], [195, 290]] },
      move: 4200,
      says: { text: '¿Por qué yo? ¿Y por qué ahora?', y: 34, delay: 700 },
      controlsDelay: 2300,
      controls: <ReasonForm onAnswer={onReason} />,
    },
    {
      id: 'thanks',
      set: { name: room, from: [1300, [0.5, 0.5], [195, 360]] },
      dark: 0.35,
      character: { ...who, from: [600, [0.5, 0.34], [195, 330]], to: [680, [0.5, 0.34], [195, 330]], tilt: 5 },
      says: { text: voice.thanks, y: 40 },
      lasts: 3200,
    },
  ];
}
