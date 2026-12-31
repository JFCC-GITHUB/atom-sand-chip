import { describe, expect, it } from 'vitest';
import { Kit } from '../src/engine/kit';
import { rush, steps } from '../src/engine/build';
import { registry } from '../src/stages';
import { plain, translate } from '../src/zh';
import font from '../src/zh/fonts/readings.json';
import { ROWS } from '../src/zh/strings';
import page from '../index.html?raw';

const files = import.meta.glob<string>(['../src/ui/*.ts', '../src/main.ts'], { query: '?raw', import: 'default', eager: true });

/** Every string in a source file. `${…}` inside a template becomes #, and strings inside it count too. */
function literals(src: string): string[] {
  const out: string[] = [];
  let i = 0;
  const code = (end: string) => {
    for (let depth = 0; i < src.length; i++) {
      if (src.startsWith('//', i)) i = src.indexOf('\n', i);
      else if (src.startsWith('/*', i)) i = src.indexOf('*/', i) + 1;
      else if (src[i] === '/' && /[(,=]\s*$/.test(src.slice(Math.max(0, i - 3), i))) while (src[++i] !== '/') i += Number(src[i] === '\\');
      else if (src[i] === "'" || src[i] === '`') string(src[i]);
      else if (src[i] === '{') depth++;
      else if (src[i] === end && depth-- === 0) return;
    }
  };
  const string = (quote: string) => {
    let s = '';
    for (i++; src[i] !== quote; i++) {
      if (src.startsWith('${', i)) {
        i += 2;
        code('}');
        s += '#';
      } else if (src[i] === '\\') s += src[++i];
      else s += src[i];
    }
    out.push(s);
  };
  code('');
  return out;
}

/** Templates in the interface, each with an example of what it can say. A new one here needs a rule in strings.ts. */
const TEMPLATES: Record<string, string[]> = {
  '# across, #': ['2 mm across, From sand to chips'],
  '# | Chip Descent': ['From sand to chips | Chip Descent'],
  'Zoom into #': ['Zoom into the bench', 'Zoom into A wafer'],
  'Drawn by # with ##.': ['Drawn by Apple M2 with WebGPU.', 'Drawn by Unknown graphics with WebGL 2, 60 fps.'],
  '# Your graphics card is not being used. Turn on hardware acceleration in the browser’s settings and restart it.': ['Drawn by SwiftShader with WebGL 2. Your graphics card is not being used. Turn on hardware acceleration in the browser’s settings and restart it.'],
  '# If this computer has a faster graphics card, set the browser to “High performance” in Windows graphics settings.': ['Drawn by Intel UHD with WebGPU, 30 fps. If this computer has a faster graphics card, set the browser to “High performance” in Windows graphics settings.'],
  'Seen this small, the wafer-scale chip would be # wide.': ['Seen this small, the wafer-scale chip would be 2.1 mm wide.'],
  'Magnified this much, the wafer-scale chip would be # wide.': ['Magnified this much, the wafer-scale chip would be 1,200 km wide.'],
  'Magnified this much, the wafer-scale chip would reach # the Sun.': ['Magnified this much, the wafer-scale chip would reach to the Sun.', 'Magnified this much, the wafer-scale chip would reach 7 times as far as the Sun.'],
  '# times as far as': [],
  ', # fps': [],
};
/** Capital letters, but not for reading. */
const NOT_TEXT = new Set(['ArrowDown', 'ArrowUp']);

const ui = Object.values(files).flatMap((src) => literals(src.replace(/export function sampler[\s\S]*?\n}\n/, '')));
const found = [...new Set(ui)].filter((s) => (/^[A-Z]/.test(s) || /# .*[a-z]{2}/.test(s)) && !NOT_TEXT.has(s) && !/[<>()]/.test(s));

const wafer = registry.get('wafer')!;
function onWaferPage(): string[] {
  const said = [registry.get('bench')!.short, wafer.title, wafer.story, ...wafer.facts.flat(), ...wafer.parts.flatMap((p) => [p.name, p.note, p.tag, p.brief, ...(p.facts ?? []).flat()])];
  for (let s = registry.get('wafer'); s; s = s.parent ? registry.get(s.parent) : undefined) said.push(s.short);
  const run = rush(steps(wafer, new Kit()))!;
  for (const c of run.controls ?? []) {
    said.push(c.label);
    if (c.kind === 'choice') said.push(...c.options.map((o) => o.label));
    if (c.kind === 'range') {
      for (let v = c.min; v <= c.max; v += c.step) {
        c.set(v);
        said.push(c.format(v), c.readout?.(), run.caption?.()?.heading, run.caption?.()?.text);
      }
    } else said.push(c.readout?.());
  }
  return [...new Set(said.filter((s): s is string => !!s))];
}
const shared = [
  ...[...page.matchAll(/<(h1|p)>(.*?)<\/\1>/g)].map((m) => m[2]),
  ...found.filter((s) => !s.includes('#')),
  ...Object.values(TEMPLATES).flat(),
  '1,900 chips', '1 chip', '1970s',
];
const all = [...onWaferPage(), ...shared];

const SELECTOR = 0xe01e0;
/** Each character with the reading the font will draw beside it. */
const sounds = (s: string) => s.replace(/([\u3400-\u9fff])([\u{e01e0}-\u{e01ef}]?)/gu, (_, c: string, pick: string) => `${c}(${(font as Record<string, string[]>)[c]?.[pick ? pick.codePointAt(0)! - SELECTOR : 0] ?? '?'})`);

describe('Chinese', () => {
  it('has every sentence of the wafer page', () => {
    expect(onWaferPage().filter((s) => translate(s, false) === undefined), 'add these to src/zh/strings.ts').toEqual([]);
  });
  it('has every sentence of the shared interface', () => {
    expect(shared.filter((s) => translate(s, false) === undefined), 'add these to src/zh/strings.ts').toEqual([]);
  });
  it('knows every template of the interface', () => {
    expect(found.filter((s) => s.includes('#') && !(s in TEMPLATES)), 'add a rule to src/zh/strings.ts and an example here').toEqual([]);
    expect(Object.keys(TEMPLATES).filter((s) => !found.includes(s)), 'these are gone from the interface').toEqual([]);
  });
  it('holds nothing the page no longer says', () => {
    const said = new Set(all);
    // Said only as part of a longer sentence.
    const parts = ROWS.map(([en]) => en).filter((en) => all.some((s) => s !== en && s.includes(en)));
    expect(ROWS.map(([en]) => en).filter((en) => !said.has(en) && !parts.includes(en)), 'remove these from src/zh/strings.ts').toEqual([]);
  });
  it('leaves unknown text alone', () => {
    expect(translate('A sentence nobody has translated.', true)).toBeUndefined();
    expect(translate('About 12 mm across, with a rim', false)).toBeUndefined();
  });
  it('finds text whose spaces were glued', () => {
    expect(translate('300\u00a0mm across, 0.775\u00a0mm thick', false)).toBe('直徑 300 mm，厚 0.775 mm');
  });
});

describe('zhuyin', () => {
  const kid = [...new Set([...all, '大人版', '孩子版', '中文'].map((s) => translate(s, true) ?? s))].filter((s) => /[\u3400-\u9fff]/.test(s));
  it('has every character in the font', () => {
    const lost = new Set(kid.flatMap((s) => [...sounds(s).matchAll(/(.)\(\?\)/gu)].map((m) => m[1])));
    expect([...lost], 'run python3 src/zh/fonts/build.py').toEqual([]);
  });
  it('reads as it was checked', async () => {
    // Read the changes against the Ministry of Education dictionary, then accept them with: npx vitest run zh -u
    const once = new Map(kid.map((s) => [plain(s).replace(/[\d.,]+/g, '#'), s]));
    await expect([...once.values()].map(sounds).join('\n') + '\n').toMatchFileSnapshot('../src/zh/readings.txt');
  });
  it.each(['長(ㄓㄤˇ)晶', '矽(ㄒㄧˋ)', '微(ㄨㄟˊ)影', '重(ㄔㄨㄥˊ)複', '薄(ㄅㄛˊ)膜', '磨(ㄇㄛˊ)得', '磨(ㄇㄛˊ)平', '研磨(ㄇㄛˊ)', '保護殼(ㄎㄜˊ)', '成為(ㄨㄟˊ)', '手機和(ㄏㄢˋ)電腦', '沙子(˙ㄗ)', '鏡子(˙ㄗ)', '一(ㄧˋ)根', '一(ㄧˋ)格', '一(ㄧˋ)層', '一(ㄧˋ)顆', '一(ㄧˊ)樣', '一(ㄧˊ)片'])('says %s', (want) => {
    const word = plain(want).replace(/\(.*?\)/g, '');
    const at = want.indexOf('(') - 1;
    const reading = /\((.*?)\)/.exec(want)![1];
    const heard = kid.flatMap((s) => {
      const said = [...sounds(s).matchAll(/([\u3400-\u9fff])\((.*?)\)|./gu)];
      const text = said.map((m) => m[1] ?? m[0]).join('');
      return [...text.matchAll(new RegExp(word, 'g'))].map((m) => said[m.index + at][2]);
    });
    expect(heard.length).toBeGreaterThan(0);
    expect(new Set(heard)).toEqual(new Set([reading]));
  });
});
