import type { StageDef } from './types';

/** Half the height of the picture at distance 1, and the room there is: all of it, and what the interface leaves free, in pixels. */
export interface Room {
  half: number;
  h: number;
  freeH: number;
}
/** `back` is how much further away the camera goes, `down` how many pixels the picture moves down. */
export interface Fit {
  back: number;
  down: number;
}

/** Room above for a name, and below for the edge of a thing. */
const [HEAD, FOOT] = [40, 8];
/** Beyond this the things would be too small to see. */
const MOST = 1.7;

/**
 * Stages are framed by their width. This finds what it takes for the tall ones to be seen whole as well: first
 * the picture moves, and only if that is not enough does the camera step back. `dist` and `view` are the
 * camera's usual distance and the framed width, both in world units.
 */
export function fitStage(def: StageDef, dist: number, view: number, { half, h, freeH }: Room): Fit {
  const [s, c, sp, cp] = [Math.sin(def.yaw), Math.cos(def.yaw), Math.sin(def.pitch), Math.cos(def.pitch)];
  const f = def.focus ?? [0, 0, 0];
  const corners: [up: number, near: number][] = [];
  for (const p of def.parts) {
    // Ground that runs out of the picture on purpose does not count, nor do the many small things lying on it.
    if (p.label === false) continue;
    for (const [x, y, z, w, t, d] of p.boxes) {
      if (Math.max(w, d) > def.size * 1.5) continue;
      for (let i = 0; i < 8; i++) {
        const [a, b, e] = [x + (i & 1 ? w : -w) / 2 - f[0], y + (i & 2 ? t : -t) / 2 - f[1], z + (i & 4 ? d : -d) / 2 - f[2]].map((v) => (v * view) / def.size);
        corners.push([-sp * s * a + cp * b - sp * c * e, cp * s * a + sp * b + cp * c * e]);
      }
    }
  }
  const range = (back: number) => {
    const ys = corners.map(([up, near]) => ((up / Math.max(0.1, dist * back - near)) * h) / 2 / half);
    return [Math.max(...ys) + HEAD, Math.min(...ys) - FOOT];
  };
  if (!corners.length) return { back: 1, down: 0 };
  let [lo, hi] = [1, MOST];
  const fits = (back: number) => {
    const [top, low] = range(back);
    return top - low <= freeH;
  };
  if (fits(1)) hi = 1;
  else for (let i = 0; i < 12; i++) fits((lo + hi) / 2) ? (hi = (lo + hi) / 2) : (lo = (lo + hi) / 2);
  const [top, low] = range(hi);
  // Some stages list only the ground they build on, and what stands on it needs the room above.
  const up = top > HEAD ? Math.min(0, low + freeH / 2) : 0;
  return { back: hi, down: Math.max(0, top - freeH / 2) || up };
}
