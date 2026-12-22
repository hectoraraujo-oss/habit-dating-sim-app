// Pantalla de inicio (P7-a): solo aparece cuando state.onboarded === false.
// El gate vive en App.tsx, ANTES de la máquina de escenas (Riesgo R1 de la spec).
// Copy exacto de flujo-y-guion §1. Fondo cálido (bg-bg, mismo lenguaje que el resto).
//
// "Iniciar partida" -> arranca el flujo del presentador (App marca onboarded:true al iniciar).
// "Cargar partida" -> file picker compartido; un respaldo válido salta TODO el onboarding
// (App fuerza onboarded:true) y entra al flujo normal. Un archivo inválido muestra el error
// y permanece en esta pantalla.

import { Cupido } from '../components/Cupido';
import { ImportFileButton } from '../components/ImportFileButton';
import { Button } from '../components/Button';
import type { GameState } from '../../types';

interface StartScreenProps {
  onStart: () => void;
  onLoad: (state: GameState) => void;
}

export function StartScreen({ onStart, onLoad }: StartScreenProps) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-night px-6 py-10">
      <div className="w-full max-w-sm text-center">
        <div className="flex justify-center">
          <Cupido pose="saludo" size={140} />
        </div>

        <h1 className="mt-6 font-display text-6xl leading-none text-spot">
          Habit Dating Sim
        </h1>
        <p className="mt-3 text-lg font-semibold leading-snug text-bg">
          Tus hobbies viven contigo. Cúmpleles o se van.
        </p>

        <div className="mt-8 space-y-3">
          {/* "Iniciar partida" = el CTA primario de la app: botón 3D rosa (la firma). */}
          <Button onClick={onStart}>Empezar el show</Button>
          {/* "Cargar partida" pasa por ImportFileButton (file picker, compartido con
              DataScreen): se mantiene como botón secundario flat, no 3D, para no derivar el
              cambio a DataScreen. Subordinado al CTA primario. */}
          <ImportFileButton
            label="Cargar partida"
            className="min-h-12 w-full rounded-cta border-3 border-bg px-4 py-2 font-bold text-bg"
            onValid={onLoad}
          />
        </div>
      </div>
    </div>
  );
}
