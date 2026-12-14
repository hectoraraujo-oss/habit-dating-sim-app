// Cuadro de diálogo de Cupido a pantalla completa, reutilizable (intro, handoff y, más
// adelante, los puntos de recurrencia). Fondo cálido (placeholder en color sólido) +
// sprite de Cupido al centro + cuadro de texto abajo. Click en cualquier parte avanza.
// Link discreto "saltar intro ›" arriba a la derecha (opcional via onSkip).
//
// El fondo es fondo-intro.png (pixel art 128x128: cielo rosa, nubes y corazones suaves),
// a escala fija x3 con píxeles nítidos, repetido a lo ancho y pegado abajo.

import type { ReactNode } from 'react';
import { Cupido, type CupidoPose } from './Cupido';
import { Button } from './Button';
import fondoIntro from '../../assets/fondo-intro.png';

interface PresenterDialogProps {
  pose: CupidoPose;
  // Avanza al hacer click en cualquier parte.
  onAdvance: () => void;
  // Si se pasa, muestra el link "saltar intro ›" arriba a la derecha.
  onSkip?: () => void;
  // Texto del cuadro de diálogo.
  children: ReactNode;
  // CTA explícito abajo a la derecha (ej. "Empezar" en el handoff). Si se omite, una
  // pista discreta indica que se puede tocar para continuar.
  cta?: string;
}

export function PresenterDialog({ pose, onAdvance, onSkip, children, cta }: PresenterDialogProps) {
  return (
    <div
      onClick={onAdvance}
      className="relative flex min-h-svh cursor-pointer select-none flex-col px-6 py-8"
      style={{
        // Arriba de la imagen sigue el mismo rosa de su primera franja: no se nota la unión.
        backgroundColor: '#fbcfe8',
        backgroundImage: `url(${fondoIntro})`,
        // Escala fija x3 (cercana a la de Cupido) y repetida a lo ancho, pegada abajo.
        backgroundSize: '384px 384px',
        backgroundRepeat: 'repeat-x',
        backgroundPosition: 'center bottom',
        imageRendering: 'pixelated',
      }}
    >
      {onSkip && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSkip();
          }}
          className="absolute right-4 top-4 cursor-pointer text-sm font-medium text-pink-500 transition hover:text-pink-700"
        >
          saltar intro ›
        </button>
      )}

      <div className="flex flex-1 items-center justify-center">
        <Cupido pose={pose} size={160} />
      </div>

      <div className="mx-auto w-full max-w-md rounded-2xl border-4 border-pink-300 bg-white p-5 shadow-lg">
        <p className="text-base leading-relaxed text-stone-800">{children}</p>
        <div className="mt-3 flex justify-end">
          {cta ? (
            // Botón 3D estilo Duolingo (Ola 5 §2). Compacto y alineado a la derecha; el
            // stopPropagation evita que el click del fondo (onAdvance) lo dispare dos veces.
            <div onClick={(e) => e.stopPropagation()} className="w-auto max-w-[14rem]">
              <Button onClick={onAdvance} className="px-6">
                {cta}
              </Button>
            </div>
          ) : (
            <span className="text-xs text-pink-400">toca para continuar ›</span>
          )}
        </div>
      </div>
    </div>
  );
}
