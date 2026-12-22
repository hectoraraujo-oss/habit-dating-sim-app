// Pantalla 3: Crear misión — 3 campos, preview de recompensa (flujo-pantallas.md).

import { useEffect, useState } from 'react';
import type { Character, Difficulty, GameState } from '../../types';
import { HEARTS_BY_DIFFICULTY, MAX_PENDING_MISSIONS_PER_CHARACTER } from '../../game/constants';
import { addDays } from '../../game/dates';
import { pendingMissions } from '../../game/engine';
import { DIFFICULTY_HINT, DIFFICULTY_ICON, DIFFICULTY_LABEL } from '../format';
import { Sprite } from '../components/Sprite';
import { Button } from '../components/Button';

// Pasos del tutorial guiado: el orden en que Cupido acompaña los campos (flujo-y-guion §3).
export type MissionTutorialStep = 'name' | 'difficulty' | 'deadline' | 'reward';

interface CreateMissionScreenProps {
  state: GameState;
  character: Character;
  today: string;
  onConfirm: (name: string, difficulty: Difficulty, deadline: string) => void;
  onCancel: () => void;
  // Durante el onboarding: oculta "Cancelar", deja espacio para la franja de Cupido, y
  // avisa qué campo está tocando el usuario para que Cupido reaccione. Default: normal.
  tutorial?: boolean;
  onTutorialStep?: (step: MissionTutorialStep) => void;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

export function CreateMissionScreen({
  state,
  character,
  today,
  onConfirm,
  onCancel,
  tutorial = false,
  onTutorialStep,
}: CreateMissionScreenProps) {
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  // Default: 3 días desde hoy. Rango: HOY hasta 14 días.
  // Decisión P5 de Hector (2026-06-12): el mínimo pasó de mañana a hoy ("hoy hago X").
  const [deadline, setDeadline] = useState(addDays(today, 3));
  const [showNameError, setShowNameError] = useState(false);

  const minDeadline = today;
  const maxDeadline = addDays(today, 14);
  const limitReached = pendingMissions(state, character.id).length >= MAX_PENDING_MISSIONS_PER_CHARACTER;
  const valid = name.trim().length > 0 && deadline >= minDeadline && deadline <= maxDeadline;

  // Tutorial: cuando el formulario queda completo y válido, Cupido pasa a hablar de la
  // recompensa (último paso antes de confirmar, flujo-y-guion §3).
  useEffect(() => {
    if (tutorial && valid) onTutorialStep?.('reward');
  }, [tutorial, valid, onTutorialStep]);

  function handleConfirm() {
    if (!name.trim()) {
      setShowNameError(true);
      return;
    }
    if (valid) onConfirm(name.trim(), difficulty, deadline);
  }

  return (
    <div className="flex min-h-svh flex-col bg-bg">
      <header className="bg-night text-bg px-4 py-3">
        {!tutorial && (
          <button onClick={onCancel} className="text-sm font-medium text-spot hover:underline">
            ← Cancelar
          </button>
        )}
        {tutorial && <span className="text-sm font-medium text-spot">Ronda 2: la primera cita</span>}
        <div className="mt-1 flex items-center gap-2">
          <Sprite character={character} size={28} />
          <h1 className="font-bold text-bg">Cita con {character.name}</h1>
        </div>
      </header>

      <main className={`mx-auto w-full max-w-md flex-1 px-4 py-6 ${tutorial ? 'pb-40' : ''}`}>
        {limitReached ? (
          <p className="rounded-lg border-2 border-orange-300 bg-orange-50 p-4 text-sm text-orange-700">
            Ya tienes {MAX_PENDING_MISSIONS_PER_CHARACTER} citas pendientes con {character.name}.
            Cumple alguna antes de proponer otra.
          </p>
        ) : (
          <>
            <label className="block text-sm font-medium text-ink-soft">
              ¿Qué vas a hacer?
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setShowNameError(false);
                  if (tutorial && e.target.value.trim()) onTutorialStep?.('name');
                }}
                maxLength={60}
                placeholder="Ej: Pintar 20 minutos"
                className={`mt-2 w-full rounded-lg border-2 bg-white px-3 py-2 text-ink outline-none focus:border-love ${
                  showNameError ? 'border-red-400' : 'border-border'
                } ${tutorial ? 'ring-4 ring-pink-400 ring-offset-2' : ''}`}
              />
              {showNameError && <span className="text-xs text-red-500">Escribe qué van a hacer</span>}
            </label>

            <p className="mt-5 text-sm font-medium text-ink-soft">¿Qué tan difícil?</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {DIFFICULTIES.map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setDifficulty(option);
                    if (tutorial) onTutorialStep?.('difficulty');
                  }}
                  className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-center transition ${
                    difficulty === option
                      ? 'border-night bg-spot'
                      : 'border-border bg-white hover:border-border'
                  }`}
                >
                  <span className="text-lg">{DIFFICULTY_ICON[option]}</span>
                  <span className="text-sm font-semibold text-ink">{DIFFICULTY_LABEL[option]}</span>
                  <span className="text-xs leading-tight text-ink-soft">{DIFFICULTY_HINT[option]}</span>
                </button>
              ))}
            </div>

            <label className="mt-5 block text-sm font-medium text-ink-soft">
              ¿Para cuándo?
              <input
                type="date"
                value={deadline}
                min={minDeadline}
                max={maxDeadline}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  if (tutorial) onTutorialStep?.('deadline');
                }}
                onFocus={() => tutorial && onTutorialStep?.('deadline')}
                className="mt-2 w-full rounded-lg border-2 border-border bg-white px-3 py-2 text-ink outline-none focus:border-love"
              />
            </label>

            <p className="mt-5 rounded-lg border border-dashed border-border bg-white px-3 py-2 text-center text-sm text-ink-soft">
              Si cumples ganas <strong>{HEARTS_BY_DIFFICULTY[difficulty]} corazones</strong>
            </p>

            <p className="mt-3 text-center text-xs text-ink-soft">
              Podrás mover la fecha una sola vez.
            </p>

            <Button
              onClick={handleConfirm}
              disabled={!valid && name.trim().length > 0}
              className="mt-5"
            >
              Confirmar la cita
            </Button>
          </>
        )}
      </main>
    </div>
  );
}
