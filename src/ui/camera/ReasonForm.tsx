import { useState } from 'react';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';

const REASONS = ['Quiero algo mío', 'Te extrañaba', 'Me calmas'];

export function ReasonForm({ onAnswer }: { onAnswer: (reason: string | undefined) => void }) {
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState('');

  if (writing) {
    return (
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) onAnswer(text.trim());
        }}
      >
        <input
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={60}
          aria-label="Tu respuesta"
          placeholder="Porque…"
          className="min-h-12 w-full rounded-cta border-3 border-love bg-white px-3 text-lg font-semibold outline-none"
        />
        <Button type="submit" disabled={!text.trim()}>
          Decírselo
        </Button>
      </form>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {REASONS.map((reason) => (
        <Chip key={reason} on={false} onClick={() => onAnswer(reason)}>
          {reason}
        </Chip>
      ))}
      <Chip on={false} onClick={() => setWriting(true)}>
        Escribirlo
      </Chip>
      <button
        type="button"
        onClick={() => onAnswer(undefined)}
        className="col-span-2 min-h-11 text-sm font-bold underline underline-offset-4"
      >
        Luego te digo
      </button>
    </div>
  );
}
