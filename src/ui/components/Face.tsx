import type { Character } from '../../types';
import { lookFor } from '../look';
import { CharacterArt } from './CharacterArt';

// Carita redonda para el chat y los avisos.
export function Face({ character, size = 56 }: { character: Character; size?: number }) {
  return (
    <span
      className="block shrink-0 overflow-hidden rounded-full border-2 border-night bg-[#c79be0]"
      style={{ width: size, height: size }}
    >
      <CharacterArt
        name={character.name}
        look={lookFor(character)}
        alt=""
        className="h-full w-full"
        style={{ transform: 'scale(1.55) translateY(14%)' }}
      />
    </span>
  );
}
