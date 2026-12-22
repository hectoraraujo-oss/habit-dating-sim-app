// El regreso: tu personaje oye la puerta, corre a recibirte y te cuenta qué hizo mientras no
// estabas. Aprobado por Hector como animatic el 2026-12-22.

import { useState } from 'react';
import type { Character } from '../../types';
import type { Keepsake } from '../../game/comeback';
import { VOICES } from '../../game/voices';
import { lookFor } from '../look';
import { Button } from '../components/Button';
import { Camera, type Shot } from '../camera/Camera';
import taza from '../../assets/objetos/taza.webp';
import dibujo from '../../assets/objetos/dibujo.webp';
import planta from '../../assets/objetos/planta.webp';
import lampara from '../../assets/objetos/lampara.webp';
import carta from '../../assets/objetos/carta.webp';
import cojin from '../../assets/objetos/cojin.webp';

const OBJECTS: Record<Keepsake, string> = { taza, dibujo, planta, lampara, carta, cojin };
// Dónde está parado en casa.webp, por piso.
const FLOOR_Y = [0.315, 0.635, 0.955];

// Tres encuadres, uno por anécdota.
const LAYOUTS = [
  { from: [330, [0.5, 0.5], [115, 440]], tilt: 7, object: 'right-[3%] top-[27%] w-[46%]' },
  { from: [430, [0.5, 0.5], [195, 300]], tilt: -9, object: 'left-[52%] top-[49%] w-[36%]' },
  { from: [400, [0.5, 0.5], [195, 760]], to: [400, [0.5, 0.5], [195, 520]], tilt: 0, object: 'left-[14%] top-[7%] w-[72%] -rotate-3' },
] as const;

interface ComebackScreenProps {
  character: Character;
  days: number;
  keepsakes: readonly Keepsake[];
  // false cuando ya tiene el máximo de citas pendientes.
  canInvite: boolean;
  onAccept: () => void;
  onLeave: () => void;
}

export function ComebackScreen({ character, days, keepsakes, canInvite, onAccept, onLeave }: ComebackScreenProps) {
  const [index, setIndex] = useState(0);
  const voice = VOICES[character.temperament ?? 'timido'];
  const who = { name: character.name, look: lookFor(character) };
  const slot = character.slotNumber ?? 1;
  const room = `cuarto-${slot}` as const;
  const next = () => setIndex((i) => i + 1);

  const shots: Shot[] = [
    {
      id: 'days',
      // En pantallas bajas la casa no cabe completa: el último piso se encuadra desde abajo.
      set: { name: 'casa', from: slot === 3 ? [390, [0.5, 1], [195, 720]] : [390, [0.5, 0.5], [195, 360]] },
      character: { ...who, onSet: { width: 0.27, at: [0.41, FLOOR_Y[slot - 1]] } },
      extra: <Night />,
      telop: `${days} días después`,
      lasts: 2800,
    },
    {
      id: 'noise',
      set: { name: room, from: [900, [0.5, 0.5], [195, 360]] },
      character: { ...who, from: [250, [0.5, 0.5], [195, 470]], tilt: 9 },
      extra: <Night />,
      says: { text: '¿Y ese ruido?', y: 250 },
      lasts: 2300,
    },
    {
      id: 'run',
      set: { name: room, from: [900, [0.5, 0.5], [195, 360]], to: [1300, [0.5, 0.5], [195, 360]] },
      character: { ...who, from: [250, [0.5, 0.5], [195, 470]], to: [760, [0.5, 0.34], [195, 400]] },
      move: 550,
      flash: 1,
      shake: true,
      says: { text: voice.states.cameBack[0], y: 66 },
      lasts: 3300,
    },
    ...keepsakes.map((keepsake, i): Shot => {
      const layout = LAYOUTS[i % LAYOUTS.length];
      return {
        id: `story-${keepsake}`,
        set: { name: room, from: [1500, [0.5, 0.45], [195, 360]], blur: 5 },
        character: { ...who, from: layout.from, to: 'to' in layout ? layout.to : undefined, tilt: layout.tilt },
        move: 700,
        flash: 0.6,
        extra: <img src={OBJECTS[keepsake]} alt="" className={`absolute drop-shadow-[0_6px_0_#2a124066] ${layout.object}`} />,
        telop: i === 0 ? 'Mientras tanto' : undefined,
        caption: `“${voice.comeback.stories[keepsake]}”`,
        lasts: 3700,
      };
    }),
    {
      // Se acaba el chiste: acercamiento lento, sin rótulo.
      id: 'invite',
      set: { name: room, from: [1000, [0.5, 0.5], [195, 360]], to: [1250, [0.5, 0.5], [195, 360]] },
      character: { ...who, from: [330, [0.5, 0.34], [195, 290]], to: [600, [0.5, 0.34], [195, 290]] },
      move: 4200,
      says: { text: voice.comeback.invite, y: 30 },
      controlsDelay: 1600,
      controls: canInvite ? (
        <div className="grid gap-2">
          <Button onClick={onAccept}>5 minutos, hoy</Button>
          <button type="button" onClick={next} className="min-h-11 font-bold underline underline-offset-4">
            Otro día
          </button>
        </div>
      ) : (
        <Button onClick={onLeave}>Entrar a la casa</Button>
      ),
    },
    {
      id: 'later',
      set: { name: room, from: [1000, [0.5, 0.5], [195, 360]] },
      character: { ...who, from: [400, [0.5, 0.5], [195, 430]], tilt: 5 },
      says: { text: voice.comeback.later, y: 100 },
      lasts: 2800,
    },
  ];

  const invite = shots.length - 2;
  return (
    <Camera
      shot={shots[index]}
      onNext={index === shots.length - 1 ? onLeave : next}
      skip={index < invite ? { label: 'Saltar', onSkip: () => setIndex(invite) } : undefined}
    />
  );
}

// Oscurece todo, también al personaje.
function Night() {
  return <div className="absolute inset-0 bg-[#140628] opacity-60" />;
}
