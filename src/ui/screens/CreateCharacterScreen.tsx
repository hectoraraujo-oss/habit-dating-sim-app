// Crear personaje: nombre del hábito y vestidor (pelo, accesorios y ropa).

import { useState, type ReactNode } from 'react';
import { Button } from '../components/Button';
import { CharacterArt } from '../components/CharacterArt';
import { DEFAULT_LOOK } from '../look';
import type { Accessory, CharacterLook } from '../../types';

interface CreateCharacterScreenProps {
  onConfirm: (name: string, look: CharacterLook) => void;
  onCancel: () => void;
  // Durante el onboarding: oculta "Cancelar" (no hay a dónde volver aún) y resalta el
  // campo de nombre (spotlight del tutorial). Default: comportamiento normal sin cambios.
  tutorial?: boolean;
  onNameChange?: (name: string) => void;
}

export function CreateCharacterScreen({
  onConfirm,
  onCancel,
  tutorial = false,
  onNameChange,
}: CreateCharacterScreenProps) {
  const [name, setName] = useState('');
  const [look, setLook] = useState<CharacterLook>(DEFAULT_LOOK);
  const change = (part: Partial<CharacterLook>) => setLook((prev) => ({ ...prev, ...part }));
  const toggle = (accessory: Accessory) =>
    change({
      accessories: look.accessories.includes(accessory)
        ? look.accessories.filter((a) => a !== accessory)
        : [...look.accessories, accessory],
    });
  const valid = name.trim().length > 0;

  return (
    <div className="flex min-h-svh flex-col bg-bg">
      <header className="bg-night text-bg px-4 py-3">
        {!tutorial && (
          <button onClick={onCancel} className="text-sm font-medium text-spot hover:underline">
            ← Cancelar
          </button>
        )}
        {tutorial && <span className="text-sm font-medium text-spot">Ronda 1: el casting</span>}
      </header>

      <main className={`mx-auto w-full max-w-md flex-1 px-4 py-8 ${tutorial ? 'pb-40' : ''}`}>
        <h1 className="text-xl font-bold text-ink">Se muda alguien nuevo</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Cada personaje es un hobby. Lleva su nombre en la cara.
        </p>

        <label className="mt-6 block text-sm font-medium text-ink-soft">
          ¿Qué hobby quieres sostener?
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              onNameChange?.(e.target.value);
            }}
            maxLength={40}
            placeholder="Ej: Ejercicio, Lectura, Meditar…"
            className={`mt-2 w-full rounded-lg border-2 border-border bg-white px-3 py-2 text-ink outline-none focus:border-love ${
              tutorial ? 'ring-4 ring-pink-400 ring-offset-2' : ''
            }`}
          />
        </label>

        <div className="mt-4 flex justify-center">
          <CharacterArt name={name.trim()} look={look} alt="Vista previa" className="h-56 w-56" />
        </div>

        <Options label="Pelo">
          <Chip on={look.hair === 'corto'} onClick={() => change({ hair: 'corto' })}>Corto</Chip>
          <Chip on={look.hair === 'largo'} onClick={() => change({ hair: 'largo' })}>Largo</Chip>
        </Options>
        <Options label="Accesorios">
          <Chip on={look.accessories.includes('boina')} onClick={() => toggle('boina')}>Boina</Chip>
          <Chip on={look.accessories.includes('bigote')} onClick={() => toggle('bigote')}>Bigote</Chip>
        </Options>
        <Options label="Ropa">
          <Chip on={look.outfit === 'pintor'} onClick={() => change({ outfit: 'pintor' })}>Pintor</Chip>
          <Chip on={look.outfit === 'deporte'} onClick={() => change({ outfit: 'deporte' })}>Deporte</Chip>
        </Options>
        <Options label="Para la boda">
          <Chip on={look.wedding === 'traje'} onClick={() => change({ wedding: 'traje' })}>Traje</Chip>
          <Chip on={look.wedding === 'vestido'} onClick={() => change({ wedding: 'vestido' })}>Vestido</Chip>
        </Options>

        <Button onClick={() => valid && onConfirm(name.trim(), look)} disabled={!valid} className="mt-6">
          Que se mude
        </Button>
      </main>
    </div>
  );
}

function Options({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="mt-3">
      <legend className="text-sm font-medium text-ink-soft">{label}</legend>
      <div className="mt-1 flex gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex-1 min-h-11 rounded-cta border-2 px-3 py-2 text-sm font-semibold transition ${
        on ? 'border-night bg-spot text-ink' : 'border-border bg-white text-ink'
      }`}
    >
      {children}
    </button>
  );
}
