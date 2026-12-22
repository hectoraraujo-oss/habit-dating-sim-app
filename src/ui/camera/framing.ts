// Encuadres. Todo se piensa en una pantalla de 390x720 y se adapta a la real.

export const STAGE = { width: 390, height: 720 };

// [ancho del dibujo, punto del dibujo (0 a 1), punto de la pantalla donde cae]
export type Frame = readonly [
  width: number,
  focus: readonly [number, number],
  at: readonly [number, number],
];

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Traduce un encuadre a pixeles. `ratio` es alto entre ancho. Con `cover` el dibujo nunca deja
// ver el borde de la pantalla.
export function place([width, focus, at]: Frame, ratio: number, stage: Size, cover = false): Box {
  const sx = stage.width / STAGE.width;
  const sy = stage.height / STAGE.height;
  let w = width * Math.min(sx, sy);
  if (cover) w = Math.max(w, stage.width, stage.height / ratio);
  const h = w * ratio;
  let x = at[0] * sx - focus[0] * w;
  let y = at[1] * sy - focus[1] * h;
  if (cover) {
    x = clamp(x, stage.width - w, 0);
    y = clamp(y, stage.height - h, 0);
  }
  return { x, y, width: w, height: h };
}
