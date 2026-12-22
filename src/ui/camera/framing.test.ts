import { describe, expect, it } from 'vitest';
import { place, type Frame } from './framing';

describe('place', () => {
  it('pone el punto elegido donde se pidió', () => {
    const box = place([200, [0.5, 0.25], [195, 360]], 1, { width: 390, height: 720 });
    expect(box.x + box.width * 0.5).toBeCloseTo(195);
    expect(box.y + box.height * 0.25).toBeCloseTo(360);
  });

  it('un fondo siempre cubre la pantalla, en cualquier celular', () => {
    const frames: Frame[] = [[390, [0.5, 0.5], [195, 360]], [2000, [0.5, 0.95], [195, 100]], [900, [0, 0], [300, 700]]];
    for (const stage of [{ width: 360, height: 620 }, { width: 390, height: 844 }, { width: 480, height: 700 }]) {
      for (const ratio of [0.56, 1.6]) {
        for (const frame of frames) {
          const box = place(frame, ratio, stage, true);
          expect(box.x).toBeLessThanOrEqual(0);
          expect(box.y).toBeLessThanOrEqual(0);
          expect(box.x + box.width).toBeGreaterThanOrEqual(stage.width - 0.01);
          expect(box.y + box.height).toBeGreaterThanOrEqual(stage.height - 0.01);
        }
      }
    }
  });
});
