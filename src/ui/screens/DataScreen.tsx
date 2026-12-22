// Pantalla de respaldo: exportar/importar el estado completo como JSON.
// Los datos viven solo en localStorage de este navegador; esta pantalla es el
// respaldo manual (deuda de Fase 2, decisión P1 de Hector 2026-06-11).
// Importar reemplaza TODO el estado actual, por eso pide confirmación.

import { useState } from 'react';
import type { GameState } from '../../types';
import { exportStateJson } from '../../storage';
import { ImportFileButton } from '../components/ImportFileButton';

interface DataScreenProps {
  state: GameState;
  today: string;
  onImport: (state: GameState) => void;
  onExported: () => void;
  // Empezar de nuevo: borra la partida y vuelve a la pantalla de inicio.
  onReset: () => void;
  onBack: () => void;
}

export function DataScreen({ state, today, onImport, onExported, onReset, onBack }: DataScreenProps) {
  const [pendingImport, setPendingImport] = useState<GameState | null>(null);
  const [pendingReset, setPendingReset] = useState(false);

  function handleExport() {
    const blob = new Blob([exportStateJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habit-dating-sim-respaldo-${today}.json`;
    link.click();
    URL.revokeObjectURL(url);
    // Registra el respaldo para apagar el nudge del Home (App actualiza lastExportDate = today).
    onExported();
  }

  return (
    <div className="flex min-h-svh flex-col bg-bg">
      <header className="flex items-center gap-3 bg-night text-bg px-4 py-3">
        <button onClick={onBack} className="text-xl text-bg transition " title="Volver">
          ←
        </button>
        <h1 className="font-display text-3xl leading-none text-spot">Respaldo</h1>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 space-y-4 px-4 py-6">
        <p className="text-sm text-ink-soft">
          Tus datos viven solo en este navegador. Descarga un respaldo de vez en cuando para no
          perder a nadie si se borra el caché o cambias de dispositivo.
        </p>

        <section className="rounded-xl border-2 border-border bg-white p-4">
          <h2 className="font-semibold text-ink">Exportar</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Descarga un archivo con todo: {state.characters.length}{' '}
            {state.characters.length === 1 ? 'personaje' : 'personajes'}, {state.missions.length}{' '}
            {state.missions.length === 1 ? 'cita' : 'citas'} y {state.happyEndings.length}{' '}
            {state.happyEndings.length === 1 ? 'boda' : 'bodas'}.
          </p>
          <button
            onClick={handleExport}
            className="mt-3 w-full rounded-cta border-3 border-night bg-primary px-4 py-3 font-bold text-ink"
          >
            Descargar respaldo
          </button>
        </section>

        <section className="rounded-xl border-2 border-border bg-white p-4">
          <h2 className="font-semibold text-ink">Importar</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Restaura un respaldo descargado antes. Esto reemplaza por completo lo que tengas ahora.
          </p>
          <div className="mt-3">
            <ImportFileButton
              label="Elegir archivo de respaldo"
              className="w-full rounded-xl border-2 border-night px-4 py-3 font-bold text-love transition hover:bg-surface-soft"
              onValid={setPendingImport}
            />
          </div>
        </section>

        <section className="rounded-xl border-2 border-stone-200 bg-white p-4">
          <h2 className="font-semibold text-ink">Empezar de nuevo</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Borra esta partida y vuelve a la pantalla de inicio para empezar desde cero. Si quieres
            guardar lo que tienes, descarga un respaldo antes.
          </p>
          <button
            onClick={() => setPendingReset(true)}
            className="mt-3 w-full rounded-xl border-2 border-stone-300 px-4 py-3 font-bold text-ink-soft transition hover:border-red-400 hover:text-red-500"
          >
            Empezar de nuevo
          </button>
        </section>
      </main>

      {pendingImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 text-center shadow-xl">
            <p className="text-sm text-ink">
              ¿Reemplazar tus datos actuales con este respaldo? Lo que tienes ahora se pierde y se
              cargan {pendingImport.characters.length}{' '}
              {pendingImport.characters.length === 1 ? 'personaje' : 'personajes'} y{' '}
              {pendingImport.missions.length}{' '}
              {pendingImport.missions.length === 1 ? 'cita' : 'citas'} del archivo.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setPendingImport(null)}
                className="flex-1 rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-stone-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => onImport(pendingImport)}
                className="flex-1 rounded-lg border-2 border-night bg-primary px-4 py-2 text-sm font-bold text-ink"
              >
                Importar
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 text-center shadow-xl">
            <p className="text-sm text-ink">
              ¿Seguro que quieres empezar de nuevo? Esto borra a{' '}
              {state.characters.length === 1
                ? 'tu personaje'
                : `tus ${state.characters.length} personajes`}{' '}
              y todo tu progreso para siempre. No se puede deshacer.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setPendingReset(false)}
                className="flex-1 rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-stone-50"
              >
                Cancelar
              </button>
              <button
                onClick={onReset}
                className="flex-1 rounded-lg bg-danger px-4 py-2 text-sm font-bold text-white"
              >
                Empezar de nuevo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
