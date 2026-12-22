// El foro de Cupido: fondo de programa, rótulo (telop), lo que pasa en el escenario y el cuadro
// de diálogo. Lo usan el tutorial (episodio 1), los hitos grandes y el cierre de show semanal.

import type { ReactNode } from 'react';
import { Cupido, type CupidoPose } from './Cupido';
import { Button } from './Button';
import fondoIntro from '../../assets/fondo-intro.png';

interface PresenterDialogProps {
  pose: CupidoPose;
  onAdvance: () => void;
  onSkip?: () => void;
  skipLabel?: string;
  // Rótulo grande de tele japonesa.
  telop?: string;
  // Etiqueta de la esquina: "Episodio 1".
  badge?: string;
  // Lo que se ve en el escenario. Con esto, Cupido pasa a un lado del diálogo.
  stage?: ReactNode;
  children: ReactNode;
  cta?: string;
  // Acción alterna debajo del botón principal.
  extra?: ReactNode;
}

export function PresenterDialog({
  pose,
  onAdvance,
  onSkip,
  skipLabel = 'Saltar intro',
  telop,
  badge,
  stage,
  children,
  cta = 'Seguir',
  extra,
}: PresenterDialogProps) {
  return (
    <div
      className="flex min-h-svh select-none flex-col overflow-x-clip bg-[#3b0a66] bg-cover bg-center px-4 py-4"
      style={{ backgroundImage: `url(${fondoIntro})` }}
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="flex min-h-11 items-center justify-between">
          {badge ? (
            <span className="rounded-cta bg-night px-3 py-1 font-display text-2xl leading-none text-bg">
              <span aria-hidden className="mr-2 inline-block size-3 rounded-full bg-primary" />
              {badge}
            </span>
          ) : (
            <span />
          )}
          {onSkip && (
            <button onClick={onSkip} className="min-h-11 rounded-cta bg-night px-3 text-sm font-bold text-bg">
              {skipLabel}
            </button>
          )}
        </div>

        {telop && (
          <h1 key={telop} className="telop animate-telop mt-4 text-[clamp(2.25rem,11vw,3.25rem)]">
            {telop}
          </h1>
        )}

        <div className="flex flex-1 flex-col items-center justify-center py-3">
          {stage ?? (
            <div className="fit-stage">
              <Cupido pose={pose} size={240} />
            </div>
          )}
        </div>

        <div className="box-pixel relative p-4">
          {stage && (
            <span className="float-left mr-3">
              <Cupido pose={pose} size={76} />
            </span>
          )}
          <p className="text-lg font-semibold leading-snug" aria-live="polite">
            {children}
          </p>
          <div className="clear-both pt-3">
            <Button onClick={onAdvance}>{cta}</Button>
            {extra}
          </div>
        </div>
      </div>
    </div>
  );
}
