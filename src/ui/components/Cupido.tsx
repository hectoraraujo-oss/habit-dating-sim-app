// Cupido, el presentador del onboarding (voz Dr. Hakim, decisión P7-d).
//
// PUNTO ÚNICO DE ARTE: cada pose es un PNG de 64x64 en pixel art (src/assets/cupido-*.png),
// dibujado desde una misma base (fuentes por capa en art/sprites/). Ningún otro archivo conoce
// el arte de Cupido: todos consumen <Cupido pose=... />.

import cupidoSaludo from '../../assets/cupido-saludo.png';
import cupidoExplicar from '../../assets/cupido-explicar.png';
import cupidoCorazon from '../../assets/cupido-corazon.png';
import cupidoCelebrar from '../../assets/cupido-celebrar.png';
import cupidoSerena from '../../assets/cupido-serena.png';
import cupidoDespedida from '../../assets/cupido-despedida.png';

export type CupidoPose =
  | 'saludo' // abrir intro y pantalla de inicio
  | 'explicar' // exponer concepto
  | 'corazon' // hablar del amor / los corazones
  | 'celebrar' // boda / subida de nivel
  | 'serena' // decir el riesgo sin asustar (pérdida: digna, nunca festiva)
  | 'despedida'; // handoff final

const CUPIDO_ART: Record<CupidoPose, string> = {
  saludo: cupidoSaludo,
  explicar: cupidoExplicar,
  corazon: cupidoCorazon,
  celebrar: cupidoCelebrar,
  serena: cupidoSerena,
  despedida: cupidoDespedida,
};

const POSE_LABEL: Record<CupidoPose, string> = {
  saludo: 'saludo',
  explicar: 'explicar',
  corazon: 'corazón',
  celebrar: 'celebrar',
  serena: 'serena',
  despedida: 'despedida',
};

// El arte mide 64x64. A partir de ese tamaño se escala con píxeles nítidos; por debajo
// (franja del tutorial) se suaviza para no perder el contorno al reducir.
const ART_SIZE = 64;

interface CupidoProps {
  pose: CupidoPose;
  size?: number;
}

export function Cupido({ pose, size = 128 }: CupidoProps) {
  return (
    <img
      src={CUPIDO_ART[pose]}
      alt={`Cupido (${POSE_LABEL[pose]})`}
      width={size}
      height={size}
      draggable={false}
      className="select-none"
      style={{
        width: size,
        height: size,
        imageRendering: size >= ART_SIZE ? 'pixelated' : 'auto',
      }}
    />
  );
}
