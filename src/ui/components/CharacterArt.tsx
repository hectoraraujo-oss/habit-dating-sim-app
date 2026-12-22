// Dibuja a un personaje apilando sus capas, con el nombre del hábito escrito en la cara.

import type { CSSProperties } from 'react';
import type { CharacterLook } from '../../types';
import { frameFor, layersFor, nameLines, type Parts, type Scene } from '../look';

export type { Parts };

interface CharacterArtProps {
  name: string;
  look: CharacterLook;
  scene?: Scene;
  // Hasta dónde va vestido. Solo cambia algo en reposo, durante el casting.
  parts?: Parts;
  alt?: string;
  className?: string;
  preserveAspectRatio?: string;
  style?: CSSProperties;
}

export function CharacterArt({
  name,
  look,
  scene = 'reposo',
  parts = 'todo',
  alt = name,
  className,
  preserveAspectRatio,
  style,
}: CharacterArtProps) {
  const { viewBox, width, height, face } = frameFor(scene);
  const lines = nameLines(name);
  const maxWidth = face.r * 1.4;
  const longest = Math.max(...lines.map((l) => l.length), 1);
  // Monoespaciada: cada letra mide ~0.6 del tamaño.
  const size = Math.max(face.r * 0.14, Math.min(face.r * 0.25, maxWidth / (longest * 0.6)));

  return (
    <svg viewBox={viewBox} preserveAspectRatio={preserveAspectRatio} role="img" aria-label={alt} className={className} style={style}>
      {layersFor(look, scene, parts).map((href) => (
        <image
          key={href}
          href={href}
          width={width}
          height={height}
          style={{ imageRendering: 'pixelated' }}
        />
      ))}
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fill="#28501e"
        fontFamily="Consolas, 'Roboto Mono', monospace"
        fontWeight={700}
        fontSize={size}
      >
        {lines.map((line, i) => (
          <tspan
            key={i}
            x={face.x}
            y={face.y + (i - (lines.length - 1) / 2) * size}
            {...(line.length * size * 0.6 > maxWidth && {
              textLength: maxWidth,
              lengthAdjust: 'spacingAndGlyphs' as const,
            })}
          >
            {line}
          </tspan>
        ))}
      </text>
    </svg>
  );
}
