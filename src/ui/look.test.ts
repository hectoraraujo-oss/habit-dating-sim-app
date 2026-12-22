import { describe, expect, it } from 'vitest';
import { DEFAULT_LOOK, layersFor, lookFor, nameLines, type Scene } from './look';

const SCENES: Scene[] = ['reposo', 'nivel-1', 'nivel-2', 'nivel-3', 'abandono', 'cancelacion'];

describe('look por capas', () => {
  it('cada combinación encuentra todas sus capas en cada escena', () => {
    for (const hair of ['corto', 'largo'] as const)
      for (const outfit of ['pintor', 'deporte'] as const)
        for (const wedding of ['traje', 'vestido'] as const)
          for (const scene of SCENES) {
            const layers = layersFor({ hair, outfit, wedding, accessories: ['boina', 'bigote'] }, scene);
            const fondo = scene === 'reposo' ? 0 : 1;
            const manos = ['nivel-1', 'abandono', 'cancelacion'].includes(scene) ? 1 : 0;
            expect(layers).toHaveLength(fondo + 4 + manos);
          }
  });

  it('respeta el look guardado y deriva uno estable si no hay', () => {
    expect(lookFor({ id: 'a', look: DEFAULT_LOOK })).toBe(DEFAULT_LOOK);
    expect(lookFor({ id: 'abc' })).toEqual(lookFor({ id: 'abc' }));
  });

  it('parte los nombres largos en dos renglones', () => {
    expect(nameLines('ejercicio')).toEqual(['ejercicio']);
    expect(nameLines('tocar la guitarra')).toEqual(['tocar la', 'guitarra']);
  });
});
