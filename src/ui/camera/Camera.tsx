// La cámara: dibuja un plano (fondo, personaje y Cupido a distintas distancias) y lo mueve.
// Cambiar de plano es un corte; `to` es el movimiento dentro del mismo plano.
// Los personajes no tienen rostro: la distancia, la inclinación y la luz dicen lo que sienten.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { CharacterLook } from '../../types';
import { frameFor, type Scene } from '../look';
import { CharacterArt, type Parts } from '../components/CharacterArt';
import { Cupido, type CupidoPose } from '../components/Cupido';
import { place, STAGE, type Box, type Frame, type Size } from './framing';
import foro from '../../assets/fondo-intro.png';
import cuarto1 from '../../assets/casa/cuarto-1.webp';
import cuarto2 from '../../assets/casa/cuarto-2.webp';
import cuarto3 from '../../assets/casa/cuarto-3.webp';
import casa from '../../assets/casa/casa.webp';

const SETS = {
  foro: { src: foro, ratio: 0.5625 },
  'cuarto-1': { src: cuarto1, ratio: 1.78 },
  'cuarto-2': { src: cuarto2, ratio: 1.78 },
  'cuarto-3': { src: cuarto3, ratio: 1.78 },
  casa: { src: casa, ratio: 1.6 },
};
export type SetName = keyof typeof SETS;

export interface Shot {
  id: string;
  set?: { name: SetName; from: Frame; to?: Frame; blur?: number };
  // Oscurece el fondo, no al personaje. 0 a 1.
  dark?: number;
  character?: {
    name: string;
    look: CharacterLook;
    parts?: Parts;
    from?: Frame;
    to?: Frame;
    // Parado en un punto del fondo (la casa), en vez de un punto de la pantalla.
    onSet?: { width: number; at: readonly [number, number] };
    silhouette?: boolean;
    tilt?: number;
  };
  cupido?: { pose: CupidoPose; from: Frame; to?: Frame; blur?: number };
  // Escena completa del juego en lugar del set.
  scene?: { scene: Scene; name: string; look: CharacterLook; zoom: readonly [number, number] };
  // Cuánto dura el movimiento, en ms.
  move?: number;
  flash?: number;
  shake?: boolean;
  telop?: string;
  // Narración, abajo.
  caption?: string;
  // Lo que dice el personaje. `y` en pantalla de 720.
  says?: { text: string; y: number; delay?: number };
  extra?: ReactNode;
  // Con controles la cámara espera al jugador. Sin ellos, avanza sola después de `lasts`.
  controls?: ReactNode;
  controlsDelay?: number;
  lasts?: number;
}

interface CameraProps {
  shot: Shot;
  onNext: () => void;
  skip?: { label: string; onSkip: () => void };
}

export function Camera({ shot, onNext, skip }: CameraProps) {
  const reduced = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  // Hasta medir la pantalla no se dibuja nada: si no, el primer plano se desliza a su lugar.
  const [measured, setSize] = useState<Size | null>(null);
  const size = measured ?? STAGE;
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Con movimiento reducido nadie corre: siempre se avanza a mano.
  const auto = !reduced && !shot.controls;
  const next = useRef(onNext);
  useEffect(() => {
    next.current = onNext;
  });
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => next.current(), shot.lasts ?? 3000);
    return () => clearTimeout(timer);
  }, [auto, shot.id, shot.lasts]);

  const { set, character, cupido, scene } = shot;
  const seconds = (shot.move ?? shot.lasts ?? 1000) / 1000;
  const travel = { duration: reduced ? 0 : seconds, ease: seconds > 1.5 ? ('linear' as const) : ([0.2, 0.8, 0.2, 1] as const) };
  const setBox = set && place(set.to ?? set.from, SETS[set.name].ratio, size, true);

  function characterBox(frame: Frame | undefined): Box {
    if (character?.onSet && setBox) {
      const { width, at } = character.onSet;
      const w = width * setBox.width;
      return { x: setBox.x + at[0] * setBox.width - w / 2, y: setBox.y + at[1] * setBox.height - w * 0.9, width: w, height: w };
    }
    return place(frame ?? [330, [0.5, 0.5], [195, 400]], 1, size);
  }

  return (
    <div
      ref={ref}
      className={`relative mx-auto h-svh w-full max-w-[480px] select-none overflow-hidden bg-[#140628] ${shot.shake ? 'animate-shake' : ''}`}
    >
      {measured && set && setBox && (
        <Layer key={`set-${shot.id}`} from={place(set.from, SETS[set.name].ratio, size, true)} to={setBox} travel={travel}>
          <img
            src={SETS[set.name].src}
            alt=""
            draggable={false}
            className="size-full max-w-none"
            style={{ imageRendering: 'pixelated', filter: set.blur ? `blur(${set.blur}px)` : undefined }}
          />
        </Layer>
      )}
      {shot.dark !== undefined && <div className="absolute inset-0 bg-[#140628]" style={{ opacity: shot.dark }} />}
      {measured && character && (
        <Layer
          key={`character-${shot.id}`}
          from={characterBox(character.from)}
          to={characterBox(character.to ?? character.from)}
          travel={travel}
        >
          <motion.div
            className="size-full"
            style={{
              originY: 0.6,
              filter: character.silhouette ? 'brightness(0) drop-shadow(0 0 2px #ffd23f)' : undefined,
            }}
            initial={{ rotate: 0 }}
            animate={{ rotate: character.tilt ?? 0 }}
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 14, delay: 0.25 }}
          >
            <CharacterArt name={character.name} look={character.look} parts={character.parts} className="size-full" />
          </motion.div>
        </Layer>
      )}
      {measured && cupido && (
        <Layer
          key={`cupido-${shot.id}`}
          from={place(cupido.from, 1, size)}
          to={place(cupido.to ?? cupido.from, 1, size)}
          travel={travel}
        >
          <div
            className="size-full [&>img]:size-full!"
            style={{ filter: cupido.blur ? `blur(${cupido.blur}px)` : undefined, imageRendering: 'pixelated' }}
          >
            <Cupido pose={cupido.pose} />
          </div>
        </Layer>
      )}
      {scene && (
        <motion.div
          key={`scene-${shot.id}`}
          className="absolute inset-0"
          initial={{ scale: reduced ? scene.zoom[1] : scene.zoom[0] }}
          animate={{ scale: scene.zoom[1] }}
          transition={travel}
        >
          <CharacterArt
            name={scene.name}
            look={scene.look}
            scene={scene.scene}
            className="size-full"
            preserveAspectRatio={`${frameFor(scene.scene).face.x < 380 ? 'xMinYMid' : 'xMidYMid'} slice`}
          />
        </motion.div>
      )}
      {shot.extra && <div key={`extra-${shot.id}`} className="pointer-events-none absolute inset-0">{shot.extra}</div>}
      {shot.flash && !reduced && (
        <div key={`flash-${shot.id}`} className="animate-flash pointer-events-none absolute inset-0 bg-white" style={{ '--flash': shot.flash } as React.CSSProperties} />
      )}

      {!shot.controls && (
        <button type="button" aria-label="Siguiente" onClick={onNext} className="absolute inset-0 -outline-offset-4" />
      )}

      {shot.telop && (
        <h1 key={`telop-${shot.id}`} className="telop animate-telop pointer-events-none absolute inset-x-2 top-[max(6.5%,3.6rem)] text-[clamp(2.4rem,13.5vw,3.4rem)]">
          {shot.telop}
        </h1>
      )}
      {shot.says && (
        <p
          key={`says-${shot.id}`}
          aria-live="polite"
          className="box-pixel animate-pop pointer-events-none absolute left-1/2 w-max max-w-[88%] -translate-x-1/2 px-4 py-2 text-center text-xl font-bold leading-snug [overflow-wrap:anywhere]"
          style={{ top: `${(shot.says.y / STAGE.height) * 100}%`, animationDelay: `${shot.says.delay ?? 200}ms` }}
        >
          {shot.says.text}
        </p>
      )}
      <div className="pointer-events-none absolute inset-x-4 bottom-5 flex flex-col gap-3">
        {shot.caption && (
          <p
            key={`caption-${shot.id}`}
            aria-live="polite"
            className="animate-pop rounded-cta border-3 border-spot bg-night px-4 py-3 text-center text-xl font-bold leading-snug text-bg"
          >
            {shot.caption}
          </p>
        )}
        {shot.controls && (
          <div
            key={`controls-${shot.id}`}
            className="box-pixel animate-pop pointer-events-auto p-3"
            style={{ animationDelay: `${shot.controlsDelay ?? 250}ms` }}
          >
            {shot.controls}
          </div>
        )}
        {reduced && !shot.controls && <p className="text-center font-bold text-bg">Toca para seguir</p>}
      </div>
      {skip && (
        <button
          type="button"
          onClick={skip.onSkip}
          className="absolute right-2 top-2 min-h-11 rounded-cta bg-night px-3 text-sm font-bold text-bg"
        >
          {skip.label}
        </button>
      )}
    </div>
  );
}

// El dibujo mide lo que mide al final del movimiento: así termina nítido y no se remuestrea.
function Layer({
  from,
  to,
  travel,
  children,
}: {
  from: Box;
  to: Box;
  travel: { duration: number; ease: 'linear' | readonly [number, number, number, number] };
  children: ReactNode;
}) {
  return (
    <motion.div
      className="absolute left-0 top-0"
      style={{ width: to.width, height: to.height, originX: 0, originY: 0 }}
      initial={{ x: from.x, y: from.y, scale: from.width / to.width }}
      animate={{ x: to.x, y: to.y, scale: 1 }}
      transition={{ duration: travel.duration, ease: travel.ease as 'linear' }}
    >
      {children}
    </motion.div>
  );
}
