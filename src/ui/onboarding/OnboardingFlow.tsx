// Tutorial: el episodio 1, contado con cámara. Los planos que explican avanzan solos; los que
// piden algo esperan al jugador. El personaje y su primera cita se crean al final.

import { useState } from 'react';
import type { Accessory, CharacterLook, GameState, Temperament } from '../../types';
import { createCharacter, createMission, describeCharacter } from '../../game/engine';
import { addDays } from '../../game/dates';
import { DEFAULT_LOOK } from '../look';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { FloatingHearts } from '../components/FloatingHearts';
import { Camera, type Shot } from '../camera/Camera';
import { meetShots } from '../camera/meetShots';
import { FORGOTTEN, SCRIPT, SKIP_LABEL } from './script';

interface OnboardingFlowProps {
  // Una partida nueva con onboarded ya en true (App lo marca al iniciar, no al terminar).
  initialState: GameState;
  today: string;
  onFinish: (state: GameState) => void;
}

const DAYS = [
  [0, 'Hoy'],
  [1, 'Mañana'],
  [3, 'En 3 días'],
] as const;

// Quien explica el juego no es el personaje del jugador: el suyo sigue siendo sorpresa.
const RUNNER = { name: 'Correr', look: { ...DEFAULT_LOOK, hair: 'largo', outfit: 'deporte' } satisfies CharacterLook };

// A dónde sigue cada plano. Los que faltan aquí deciden solos según lo que elija el jugador.
const ORDER = [
  'knock', 'hush', 'cut', 'list', 'someone', 'step1', 'step2', 'step3', 'why', 'action', 'steps', 'reveal',
  'naming', 'named', 'clothes', 'hair', 'accessories', 'dressed', 'temperament',
];
const ENDING = ['thanks', 'win', 'lose', 'moved', 'first-date', 'bye'];
const NEXT: Record<string, string> = Object.fromEntries(
  [ORDER, ENDING].flatMap((ids) => ids.slice(1).map((id, i) => [ids[i], id])),
);

export function OnboardingFlow({ initialState, today, onFinish }: OnboardingFlowProps) {
  const [id, setId] = useState('knock');
  const [name, setName] = useState('');
  const [look, setLook] = useState<CharacterLook>(DEFAULT_LOOK);
  const [temperament, setTemperament] = useState<Temperament>();
  const [reason, setReason] = useState<string>();
  const [plan, setPlan] = useState<string>();
  const [days, setDays] = useState(0);

  const cleanName = name.trim();
  const planName = plan ?? `${cleanName}, 10 minutos`;
  const change = (part: Partial<CharacterLook>) => setLook((prev) => ({ ...prev, ...part }));
  const toggle = (accessory: Accessory) =>
    change({
      accessories: look.accessories.includes(accessory)
        ? look.accessories.filter((a) => a !== accessory)
        : [...look.accessories, accessory],
    });

  function finish() {
    const born = createCharacter(initialState, cleanName, today, look);
    // Partida nueva: siempre hay lugar. El guard es defensivo.
    if (!born.ok) return onFinish(initialState);
    const described = describeCharacter(born.state, born.character.id, { temperament, ...(reason && { reason }) });
    const dated = createMission(described, born.character.id, planName.trim(), 'easy', addDays(today, days), today);
    onFinish(dated.ok ? dated.state : described);
  }

  const next = () => setId((current) => NEXT[current] ?? current);
  const me = { name: cleanName, look };
  const link = 'min-h-11 font-bold underline underline-offset-4';

  const shots: Shot[] = [
    {
      id: 'knock',
      set: { name: 'foro', from: [1310, [0.5, 0.5], [195, 360]] },
      dark: 0.62,
      character: { ...me, name: '', parts: 'cuerpo', silhouette: true, from: [170, [0.5, 0.9], [195, 560]] },
      shake: true,
      telop: SCRIPT.knock.telop,
      lasts: 2300,
    },
    {
      id: 'hush',
      set: { name: 'foro', from: [1500, [0.5, 0.5], [195, 360]], blur: 5 },
      dark: 0.5,
      cupido: { pose: 'explicar', from: [600, [0.5, 0.45], [195, 330]], to: [650, [0.5, 0.45], [195, 330]] },
      caption: SCRIPT.hush.caption,
      lasts: 2300,
    },
    {
      id: 'cut',
      set: { name: 'foro', from: [1310, [0.5, 0.5], [195, 360]] },
      character: { ...me, name: '', parts: 'cuerpo', silhouette: true, from: [150, [0.5, 0.9], [318, 420]] },
      cupido: { pose: 'explicar', from: [430, [0.5, 0.5], [140, 400]] },
      flash: 1,
      ...SCRIPT.cut,
      lasts: 3600,
    },
    {
      id: 'list',
      set: { name: 'cuarto-1', from: [1300, [0.5, 0.5], [195, 360]], blur: 6 },
      dark: 0.45,
      extra: (
        <div className="box-pixel absolute left-1/2 top-[17%] w-[78%] -translate-x-1/2 -rotate-3 p-5 text-2xl font-bold">
          <p className="font-display text-4xl leading-none text-love">Para luego</p>
          {FORGOTTEN.map(([hobby, since]) => (
            <p key={hobby} className="animate-forget flex items-baseline justify-between border-b-2 border-border pb-1 pt-4">
              {hobby} <span className="text-base">{since}</span>
            </p>
          ))}
        </div>
      ),
      ...SCRIPT.list,
      lasts: 4000,
    },
    {
      id: 'someone',
      set: { name: 'cuarto-1', from: [1000, [0.5, 0.5], [195, 360]] },
      character: { ...RUNNER, from: [900, [0.5, 0.34], [195, 300]], to: [430, [0.5, 0.5], [195, 350]] },
      move: 900,
      flash: 0.8,
      ...SCRIPT.someone,
      lasts: 4200,
    },
    {
      id: 'step1',
      set: { name: 'cuarto-1', from: [1000, [0.5, 0.5], [195, 360]] },
      character: { ...RUNNER, from: [400, [0.5, 0.5], [195, 430]] },
      flash: 0.5,
      telop: SCRIPT.step1.telop,
      says: { text: SCRIPT.step1.says, y: 122 },
      caption: SCRIPT.step1.caption,
      lasts: 3200,
    },
    {
      id: 'step2',
      set: { name: 'cuarto-1', from: [405, [0.5, 0.5], [195, 360]] },
      dark: 0.2,
      flash: 0.5,
      extra: (
        <p className="box-pixel absolute left-1/2 top-[45%] w-56 -translate-x-1/2 rotate-3 bg-spot! p-4 text-center text-2xl font-bold leading-snug">
          Salimos a correr. Volvemos en 20.
        </p>
      ),
      ...SCRIPT.step2,
      lasts: 3600,
    },
    {
      id: 'step3',
      set: { name: 'cuarto-1', from: [1300, [0.5, 0.5], [195, 360]], blur: 4 },
      character: { ...RUNNER, from: [600, [0.5, 0.34], [195, 350]], to: [660, [0.5, 0.34], [195, 345]], tilt: 6 },
      flash: 0.5,
      extra: <FloatingHearts />,
      ...SCRIPT.step3,
      lasts: 3600,
    },
    {
      id: 'why',
      set: { name: 'foro', from: [2000, [0.5, 0.4], [195, 360]], blur: 6 },
      dark: 0.45,
      cupido: { pose: 'corazon', from: [380, [0.5, 0.5], [195, 320]], to: [500, [0.5, 0.45], [195, 320]] },
      move: 4600,
      ...SCRIPT.why,
      lasts: 5200,
    },
    {
      id: 'action',
      set: { name: 'foro', from: [1310, [0.5, 0.5], [195, 360]] },
      dark: 0.62,
      character: { ...me, name: '', parts: 'cuerpo', silhouette: true, from: [170, [0.5, 0.9], [195, 560]] },
      flash: 1,
      shake: true,
      ...SCRIPT.action,
      lasts: 1700,
    },
    {
      id: 'steps',
      set: { name: 'foro', from: [2000, [0.5, 0.8], [195, 510]], blur: 3 },
      dark: 0.3,
      character: {
        ...me, name: '', parts: 'cuerpo', silhouette: true,
        from: [1000, [0.5, 0.9], [-160, 300]], to: [1000, [0.5, 0.9], [195, 300]],
      },
      lasts: 1700,
    },
    {
      id: 'reveal',
      set: { name: 'foro', from: [1310, [0.5, 0.5], [195, 360]] },
      character: { ...me, name: '', parts: 'cuerpo', from: [330, [0.5, 0.5], [195, 400]] },
      flash: 1,
      ...SCRIPT.reveal,
      lasts: 2000,
    },
    {
      id: 'naming',
      set: { name: 'foro', from: [1500, [0.5, 0.5], [195, 360]], blur: 5 },
      character: { ...me, parts: 'cuerpo', from: [760, [0.5, 0.34], [195, 330]], to: [800, [0.5, 0.34], [195, 330]] },
      says: { text: SCRIPT.naming.says, y: 24 },
      controls: (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (cleanName) next();
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            aria-label="Nombre de tu hobby"
            placeholder={SCRIPT.naming.placeholder}
            className="min-h-12 w-full rounded-cta border-3 border-love bg-white px-3 text-lg font-semibold outline-none"
          />
          <Button type="submit" disabled={!cleanName}>
            {SCRIPT.naming.cta}
          </Button>
        </form>
      ),
    },
    {
      id: 'named',
      set: { name: 'foro', from: [1450, [0.5, 0.5], [195, 360]], blur: 2 },
      character: { ...me, parts: 'cuerpo', from: [540, [0.5, 0.34], [195, 310]], tilt: -7 },
      says: { text: SCRIPT.named.says(cleanName), y: 50 },
      controlsDelay: 900,
      controls: (
        <div className="grid gap-2">
          <Button onClick={next}>{SCRIPT.named.cta}</Button>
          <button type="button" className={link} onClick={() => setId('naming')}>
            {SCRIPT.named.back}
          </button>
        </div>
      ),
    },
    {
      id: 'clothes',
      set: { name: 'foro', from: [1500, [0.5, 0.6], [195, 400]], blur: 5 },
      character: { ...me, name: '', parts: 'ropa', from: [700, [0.5, 0.68], [195, 340]] },
      flash: 0.6,
      ...SCRIPT.clothes,
      controls: (
        <Picker onNext={next}>
          <Row label="Diario">
            <Chip on={look.outfit === 'pintor'} onClick={() => change({ outfit: 'pintor' })}>Pintor</Chip>
            <Chip on={look.outfit === 'deporte'} onClick={() => change({ outfit: 'deporte' })}>Deporte</Chip>
          </Row>
          <Row label="Boda">
            <Chip on={look.wedding === 'traje'} onClick={() => change({ wedding: 'traje' })}>Traje</Chip>
            <Chip on={look.wedding === 'vestido'} onClick={() => change({ wedding: 'vestido' })}>Vestido</Chip>
          </Row>
        </Picker>
      ),
    },
    {
      id: 'hair',
      set: { name: 'foro', from: [1500, [0.4, 0.3], [195, 240]], blur: 5 },
      character: { ...me, parts: 'pelo', from: [760, [0.5, 0.3], [205, 340]], tilt: 5 },
      flash: 0.6,
      ...SCRIPT.hair,
      controls: (
        <Picker onNext={next}>
          <Row>
            <Chip on={look.hair === 'corto'} onClick={() => change({ hair: 'corto' })}>Corto</Chip>
            <Chip on={look.hair === 'largo'} onClick={() => change({ hair: 'largo' })}>Largo</Chip>
          </Row>
        </Picker>
      ),
    },
    {
      id: 'accessories',
      set: { name: 'foro', from: [1500, [0.6, 0.3], [195, 240]], blur: 5 },
      character: { ...me, from: [760, [0.5, 0.3], [185, 340]], tilt: -5 },
      flash: 0.6,
      ...SCRIPT.accessories,
      controls: (
        <Picker onNext={next}>
          <Row>
            <Chip on={look.accessories.includes('boina')} onClick={() => toggle('boina')}>Boina</Chip>
            <Chip on={look.accessories.includes('bigote')} onClick={() => toggle('bigote')}>Bigote</Chip>
          </Row>
        </Picker>
      ),
    },
    {
      id: 'dressed',
      set: { name: 'foro', from: [2000, [0.5, 0.5], [195, 360]], to: [1310, [0.5, 0.5], [195, 360]] },
      character: { ...me, from: [900, [0.5, 0.34], [195, 330]], to: [330, [0.5, 0.5], [195, 370]] },
      move: 900,
      telop: SCRIPT.dressed.telop,
      controlsDelay: 1100,
      controls: (
        <div className="grid gap-2">
          <Button onClick={next}>{SCRIPT.dressed.cta}</Button>
          <button type="button" className={link} onClick={() => setId('clothes')}>
            {SCRIPT.dressed.back}
          </button>
        </div>
      ),
    },
    ...meetShots({
      ...me,
      room: 'cuarto-1',
      temperament,
      onTemperament: (value) => {
        setTemperament(value);
        setId(`voice-${value}`);
      },
      onBack: () => setId('temperament'),
      onNext: () => setId('question'),
      onReason: (value) => {
        setReason(value);
        setId(value ? 'thanks' : 'win');
      },
    }),
    {
      id: 'win',
      scene: { ...me, scene: 'nivel-1', zoom: [1, 1.12] },
      flash: 0.8,
      ...SCRIPT.win,
      lasts: 2800,
    },
    {
      // Sin rebote ni destello: la pérdida es sobria.
      id: 'lose',
      scene: { ...me, scene: 'abandono', zoom: [1.3, 1] },
      ...SCRIPT.lose,
      lasts: 3800,
    },
    {
      id: 'moved',
      set: { name: 'casa', from: [390, [0.5, 0.5], [195, 360]] },
      character: { ...me, onSet: { width: 0.27, at: [0.5, 0.315] } },
      ...SCRIPT.moved,
      lasts: 2200,
    },
    {
      id: 'first-date',
      set: { name: 'cuarto-1', from: [900, [0.5, 0.5], [195, 360]] },
      character: { ...me, from: [360, [0.5, 0.5], [195, 310]] },
      says: { text: SCRIPT.firstDate.says, y: 40 },
      controls: (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (planName.trim()) next();
          }}
        >
          <input
            value={planName}
            onChange={(e) => setPlan(e.target.value)}
            maxLength={60}
            aria-label="¿Qué van a hacer?"
            className="min-h-12 w-full rounded-cta border-3 border-love bg-white px-3 text-lg font-semibold outline-none"
          />
          <div className="flex gap-2">
            {DAYS.map(([value, label]) => (
              <Chip key={value} on={days === value} onClick={() => setDays(value)}>
                {label}
              </Chip>
            ))}
          </div>
          <Button type="submit" disabled={!planName.trim()}>
            {SCRIPT.firstDate.cta}
          </Button>
        </form>
      ),
    },
    {
      id: 'bye',
      set: { name: 'foro', from: [1310, [0.5, 0.5], [195, 360]] },
      cupido: { pose: 'despedida', from: [340, [0.5, 0.5], [195, 300]] },
      flash: 1,
      telop: SCRIPT.bye.telop,
      caption: SCRIPT.bye.caption,
      controls: <Button onClick={finish}>{SCRIPT.bye.cta}</Button>,
    },
  ];

  const index = Math.max(0, shots.findIndex((s) => s.id === id));
  const shot = shots[index];
  const explaining = index < ORDER.indexOf('action');

  return (
    <Camera
      shot={shot}
      onNext={next}
      skip={explaining ? { label: SKIP_LABEL, onSkip: () => setId('action') } : undefined}
    />
  );
}

function Picker({ children, onNext }: { children: React.ReactNode; onNext: () => void }) {
  return (
    <div className="grid gap-3">
      {children}
      <Button onClick={onNext}>Listo</Button>
    </div>
  );
}

function Row({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {label && <span className="w-14 shrink-0 text-sm font-bold text-ink-soft">{label}</span>}
      {children}
    </div>
  );
}
