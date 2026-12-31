import { describe, expect, it } from 'vitest';
import { fitStage } from '../src/engine/fit';
import { registry } from '../src/stages';

const half = Math.tan((30 * Math.PI) / 360);
/** Laptop, and phones held sideways and upright: the picture, and what the interface leaves free. */
describe.each([[1280, 720, 640, 560], [844, 390, 462, 360], [390, 464, 390, 364]])('a window of %i × %i', (_, h, freeW, freeH) => {
  const dist = Math.max((5 / half) * (h / freeW), (3.3 / half) * (h / freeH));
  const fit = (id: string) => fitStage(registry.get(id)!, dist, 10, { half, h, freeH });

  it('leaves flat stages as they were', () => {
    expect(fit('a20-pro/nucleus')).toEqual({ back: 1, down: 0 });
  });
  it('never makes anything much smaller, or moves it out of the picture', () => {
    for (const s of registry.values()) {
      const { back, down } = fit(s.id);
      expect(back, s.id).toBeGreaterThanOrEqual(1);
      expect(back, s.id).toBeLessThanOrEqual(1.7);
      expect(Math.abs(down), s.id).toBeLessThan(freeH * 0.3);
    }
  });
  it('makes room for a tall one', () => {
    const { back, down } = fit('wafer');
    expect(back > 1 || down > 0).toBe(true);
  });
});
