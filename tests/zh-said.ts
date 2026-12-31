import { ALL, brief, CATALOGUE } from '../src/catalogue';
import { rush, steps } from '../src/engine/build';
import { Kit } from '../src/engine/kit';
import type { StageDef, StageRuntime } from '../src/engine/types';
import { registry, showcase } from '../src/stages';

// Pages that play sound make their own audio, which there is none of here.
const silent: unknown = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : silent), apply: () => silent, construct: () => silent as object, set: () => true });

/** Everything the stages say, and the first stage that says it. Scenes are built and their controls moved, because some text only comes up then. */
export function said(): Map<string, string> {
  (globalThis as { AudioContext?: unknown }).AudioContext ??= silent;
  // The same dice every time, so the list does not change from run to run.
  const dice = Math.random;
  let seed = 1;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out = new Map<string, string>();
  const built = new Set<string>();
  const stage = (s: StageDef, build: boolean) => {
    const add = (...l: (string | undefined)[]) => l.forEach((t) => t && !out.has(t) && out.set(t, s.id));
    add(s.title, s.short, s.story, ...s.facts.flat(), ...(s.menu ?? []).map((m) => m.heading), ...(s.captions ?? []).map((c) => c.text));
    for (const p of s.parts) add(p.name, p.tag, p.brief, p.note, ...(p.facts ?? []).flat());
    const key = s.model ?? s.id;
    if (!build || built.has(key)) return;
    built.add(key);
    const kit = new Kit();
    const run: StageRuntime = rush(steps(s, kit)) ?? {};
    const controls = run.controls ?? [];
    let time = 0;
    const go = (frames: number, dt: number) => {
      for (let i = 0; i <= frames; i++) {
        for (const c of controls) add(c.label, c.readout?.(), ...(c.kind === 'range' ? [c.format(c.value)] : c.kind === 'choice' ? c.options.map((o) => o.label) : []));
        const cap = run.caption?.();
        add(cap?.heading, cap?.text);
        if (i < frames) run.update?.(dt, (time += dt));
      }
    };
    go(60, 0.1);
    go(40, 0.5);
    go(150, 0.2);
    for (const c of controls) {
      if (c.kind === 'range') {
        const n = Math.min(25, Math.round((c.max - c.min) / c.step));
        for (let i = 0; i <= n; i++) {
          c.set(c.min + Math.round(((c.max - c.min) * i) / n / c.step) * c.step);
          go(4, 0.3);
        }
      } else if (c.kind === 'choice') {
        c.options.forEach((_, v) => {
          c.set(v);
          go(20, 0.3);
          for (const d of controls) if (d.kind === 'toggle') {
            d.set(!d.value);
            go(6, 0.3);
          }
        });
      } else for (let i = 0; i < 2; i++) {
        c.set(!c.value);
        go(60, 0.3);
      }
    }
    kit.dispose();
  };
  for (const s of registry.values()) stage(s, true);
  const show = new Set(showcase());
  const down = (id: string, build: boolean) => {
    const s = registry.get(id)!;
    stage(s, build);
    for (const p of s.parts) if (p.enter) down(p.enter, build);
  };
  for (const e of CATALOGUE) down(`${e.id}/package`, show.has(e.id));
  for (const e of ALL) out.set(brief(e), 'archive');
  Math.random = dice;
  return out;
}

/** Names of companies and products, which stay as they are. */
const NAMES = new Set(ALL.flatMap((e) => [e.name, `${e.maker} ${e.name}`, e.maker, e.use ?? '']));
for (const id of ['archive', 'bench']) for (const p of registry.get(id)!.parts) if (p.enter?.includes('/') || /^(wse-|i4004)/.test(p.enter ?? '')) [p.name, p.tag ?? ''].forEach((n) => NAMES.add(n));
/** Figures, units, notes and the names of logic gates read the same in both languages. */
const FIGURE = /^(?:[^A-Za-z]|(?<![A-Za-z])(?:[A-GY]|nm|µm|mm|pm|fm|cm|m\/s|m|[KMGT]b|[KMG]B|keV|k?Hz|kΩ|V|mA|bits?)(?![A-Za-z]))*$/;
const SAME = new Set(['AND', 'OR', 'XOR', 'Samsung 2 nm', 'Samsung 8 nm', 'Intel 18A']);
export const stays = (s: string) => NAMES.has(s) || FIGURE.test(s) || SAME.has(s);
