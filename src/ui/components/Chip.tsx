import type { ReactNode } from 'react';

interface ChipProps {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function Chip({ on, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex-1 min-h-11 rounded-cta border-2 px-2 py-2 text-sm font-bold leading-tight transition ${
        on ? 'border-night bg-spot text-ink' : 'border-border bg-white text-ink'
      }`}
    >
      {children}
    </button>
  );
}
