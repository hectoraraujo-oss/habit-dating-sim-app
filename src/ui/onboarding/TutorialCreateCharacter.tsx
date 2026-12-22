// Tutorial guiado, paso "crear personaje": envuelve la pantalla REAL CreateCharacterScreen
// con la franja de Cupido (CoachStrip). Copy EXACTO de flujo-y-guion §3. Cupido reacciona al
// nombre que se escribe. "Cancelar" queda oculto (tutorial), el campo nombre va resaltado.

import { useState } from 'react';
import type { CharacterLook } from '../../types';
import { CreateCharacterScreen } from '../screens/CreateCharacterScreen';
import { CoachStrip } from './CoachStrip';

interface TutorialCreateCharacterProps {
  onConfirm: (name: string, look: CharacterLook) => void;
}

export function TutorialCreateCharacter({ onConfirm }: TutorialCreateCharacterProps) {
  const [name, setName] = useState('');
  const typed = name.trim();

  const text = typed
    ? `¡¡${typed}!! ¡Qué nombre! Ahora vístelo como se merece y confirma.`
    : '¡Redoble de tambores! Escribe el hobby que anhelas. Ese será su nombre, ¡y lo llevará en la cara!';

  return (
    <>
      <CreateCharacterScreen
        tutorial
        onConfirm={onConfirm}
        onCancel={() => {}}
        onNameChange={setName}
      />
      <CoachStrip pose={typed ? 'corazon' : 'explicar'} text={text} />
    </>
  );
}
