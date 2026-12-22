// Look del personaje y las capas que arman cada dibujo (assets en src/assets/look,
// exportados con art/capas/exportar.py).

import type { Character, CharacterLook, Level } from '../types';
import layout from '../assets/look/layout.json';

export type Scene = 'reposo' | 'nivel-1' | 'nivel-2' | 'nivel-3' | 'abandono' | 'cancelacion';
// Cuánto lleva puesto: sirve para vestirlo por partes en el casting.
export type Parts = 'cuerpo' | 'ropa' | 'pelo' | 'todo';
type Pose = keyof typeof layout.poses;

const POSE: Record<Scene, Pose> = {
  reposo: 'reposo',
  'nivel-1': 'cena',
  'nivel-2': 'picnic',
  'nivel-3': 'boda',
  abandono: 'abandono',
  cancelacion: 'cancelacion',
};

const FILES = import.meta.glob<string>('../assets/look/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

const url = (name: string): string | undefined => FILES[`../assets/look/${name}.webp`];

export const DEFAULT_LOOK: CharacterLook = {
  hair: 'corto',
  accessories: [],
  outfit: 'pintor',
  wedding: 'traje',
};

// Partidas anteriores al vestidor: un look estable derivado del id.
export function lookFor(character: Pick<Character, 'id' | 'look'>): CharacterLook {
  if (character.look) return character.look;
  let hash = 0;
  for (const char of character.id) hash = (hash + char.charCodeAt(0)) % 4;
  return {
    hair: hash % 2 ? 'largo' : 'corto',
    accessories: [],
    outfit: hash < 2 ? 'pintor' : 'deporte',
    wedding: hash % 2 ? 'vestido' : 'traje',
  };
}

export function sceneForLevel(level: Level): Scene {
  if (level >= 3) return 'nivel-3';
  if (level === 2) return 'nivel-2';
  return 'nivel-1';
}

// Capas de abajo hacia arriba: fondo, cuerpo vestido, pelo, accesorios y manos.
export function layersFor(look: CharacterLook, scene: Scene, parts: Parts = 'todo'): string[] {
  if (parts === 'cuerpo') return [url('reposo-cuerpo')].filter((u): u is string => Boolean(u));
  const pose = POSE[scene];
  const clothes =
    pose === 'reposo' ? look.outfit : pose === 'boda' ? `boda-${look.wedding}` : pose;
  // Orden fijo: la boina va encima del bigote sin importar en qué orden se eligieron.
  const accessories = (['bigote', 'boina'] as const).filter((a) => look.accessories.includes(a));
  // Con boina, el pelo va recortado para que no se asome por encima.
  const hair = `${look.hair}${parts === 'todo' && look.accessories.includes('boina') ? '-gorra' : ''}`;
  return [
    scene === 'reposo' ? undefined : url(`fondo-${scene}`),
    url(`${pose}-ropa-${clothes}`),
    parts === 'ropa' ? undefined : url(`${pose}-${hair}`),
    ...(parts === 'todo' ? accessories.map((a) => url(`${pose}-${a}`)) : []),
    url(`${pose}-manos`),
  ].filter((u): u is string => Boolean(u));
}

export function frameFor(scene: Scene) {
  const { ancho, alto, retrato, poses } = layout;
  const viewBox = scene === 'reposo' ? retrato.join(' ') : `0 0 ${ancho} ${alto}`;
  return { viewBox, width: ancho, height: alto, face: poses[POSE[scene]] };
}

// El nombre se parte en dos renglones si es largo y tiene dónde cortar.
export function nameLines(name: string): string[] {
  if (name.length <= 12 || !name.includes(' ')) return [name];
  const words = name.split(' ');
  let cut = 1;
  while (cut < words.length - 1 && words.slice(0, cut + 1).join(' ').length <= name.length / 2) cut++;
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}
