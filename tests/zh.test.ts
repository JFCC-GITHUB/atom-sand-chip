import { describe, expect, it } from 'vitest';
import { apart, keyOf, plain, sentences, translate } from '../src/zh';
import '../src/zh/site';
import font from '../src/zh/fonts/readings.json';
import site from '../src/zh/site.json';
import { ROWS } from '../src/zh/strings';
import page from '../index.html?raw';
import { said, stays } from './zh-said';
import { UNIT } from '../src/zh/units';
import { ALL } from '../src/catalogue';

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

const spoken = said();
const onStages = [...spoken.keys()].filter((s) => !stays(s));
const shared = [
  ...[...page.matchAll(/<(h1|p)>(.*?)<\/\1>/g)].map((m) => m[2]),
  ...found.filter((s) => !s.includes('#')),
  ...Object.values(TEMPLATES).flat(),
  '1,900 chips', '1 chip', '1970s',
];
/** In the source, though no scene got there while the tests watched. */
const RARE = ['A slightly larger atom than silicon. It squeezes the channel, which lets charge move faster.', 'A few dozen parts that do one job.', 'Memory beside the arithmetic, so numbers do not have to travel far.'];
const all = [...RARE, ...onStages, ...shared];

const SELECTOR = 0xe01e0;
const ALL_NAMES = ALL.map((e) => e.name);
/** Each character with the reading the font will draw beside it. */
const sounds = (s: string) => s.replace(/([\u3400-\u9fff])([\u{e01e0}-\u{e01ef}]?)/gu, (_, c: string, pick: string) => `${c}(${(font as Record<string, string[]>)[c]?.[pick ? pick.codePointAt(0)! - SELECTOR : 0] ?? '?'})`);

describe('Chinese', () => {
  it('has every sentence of the stages', () => {
    expect(onStages.filter((s) => translate(s, false) === undefined).map((s) => `${spoken.get(s)}: ${s}`), 'add these to src/zh/site.json').toEqual([]);
  });
  it('has every sentence of the shared interface', () => {
    expect(shared.filter((s) => translate(s, false) === undefined), 'add these to src/zh/strings.ts').toEqual([]);
  });
  it('knows every template of the interface', () => {
    expect(found.filter((s) => s.includes('#') && !(s in TEMPLATES)), 'add a rule to src/zh/strings.ts and an example here').toEqual([]);
    expect(Object.keys(TEMPLATES).filter((s) => !found.includes(s)), 'these are gone from the interface').toEqual([]);
  });
  it('holds nothing the page no longer says', () => {
    const said = new Set(all.flatMap((s) => [s, ...s.split(/(?<=[.?!:]) /)]));
    const keys = new Set([...RARE, ...spoken.keys()].flatMap((s) => [s, ...sentences(s)]).map((s) => keyOf(s.trim())));
    expect(site.map(([en]) => en).filter((en) => !keys.has(en)), 'remove these from src/zh/site.json').toEqual([]);
    // Said only as part of a longer sentence.
    const parts = ROWS.map(([en]) => en).filter((en) => all.some((s) => s !== en && s.includes(en)));
    expect(ROWS.map(([en]) => en).filter((en) => !said.has(en) && !parts.includes(en)), 'remove these from src/zh/strings.ts').toEqual([]);
  });
  it('fills every number in', () => {
    for (const s of all) for (const kid of [false, true]) expect(translate(s, kid), s).not.toMatch(/#|\{\d\}|undefined|NaN/);
  });
  it('writes large numbers the Chinese way', () => {
    expect(translate('92.2 billion', false)).toBe('922 億');
    expect(translate('1.4 trillion', false)).toBe('1.4 兆');
    expect(translate('2.3 million', false)).toBe('230 萬');
  });
  it('spells out units, and leaves those in names', () => {
    const pairs = [['20 nm', '20 奈米'], ['Samsung 2 nm', 'Samsung 2 奈米'], ['2016, 16 nm', '2016 年，16 奈米'], ['12 × 12 mm', '12 × 12 毫米'], ['10 mm²', '10 平方毫米'], ['70 m/s', '每秒 70 公尺'], ['C, 262 Hz', 'C, 262 赫茲'], ['1103 (1 Kb DRAM), opened up', '打開的 1103 (1 Kb DRAM)']];
    for (const [en, want] of pairs) expect(translate(en, false)?.replaceAll('\u00a0', ' ')).toBe(want);
    const left = new RegExp(`(\\d[ \\u00a0]|每 )(${UNIT}|°C)[²³]?(?![A-Za-z])`);
    // Product names may hold units: those are left out before looking.
    const bare = (s: string) => ALL_NAMES.reduce((t, n) => t.replaceAll(n, ''), s.replace(/產品名稱：[^。]*/, ''));
    expect(all.map((s) => bare(translate(s, false) ?? '')).filter((s) => left.test(s))).toEqual([]);
  });
  it('leaves unknown text alone', () => {
    expect(translate('A sentence nobody has translated.', true)).toBeUndefined();
    expect(translate('About 12 mm across, with a rim', false)).toBeUndefined();
  });
  it('finds text whose spaces were glued', () => {
    expect(translate('300\u00a0mm across, 0.775\u00a0mm thick', false)).toBe('直徑 300\u00a0毫米，厚 0.775\u00a0毫米');
  });
});

it('moves names on the ruler apart, and no more than it has to', () => {
  const at = [0, 100, 104, 106, 300];
  const y = apart(at, at.map(() => 20)).map((d, i) => at[i] + d);
  for (let i = 1; i < y.length; i++) expect(y[i] - y[i - 1]).toBeGreaterThan(19.8);
  expect([y[0], y[4]]).toEqual([0, 300]);
});

describe('zhuyin', () => {
  const kid = [...new Set([...all, '大人版', '孩子版', '中文'].map((s) => translate(s, true) ?? s))].filter((s) => /[\u3400-\u9fff]/.test(s));
  it('has every character in the font', () => {
    const lost = new Set(kid.flatMap((s) => [...sounds(s).matchAll(/([\u3400-\u9fff])\(\?\)/gu)].map((m) => m[1])));
    expect([...lost], 'run python3 src/zh/fonts/build.py').toEqual([]);
  });
  it('reads as it was checked', async () => {
    // Read the changes against the Ministry of Education dictionary, then accept them with: npx vitest run zh -u
    const lines = kid.flatMap((s) => s.split(/(?<=。)/)).filter((s) => /[\u3400-\u9fff]/.test(s));
    const once = new Map(lines.map((s) => [plain(s).replace(/[\dA-Za-z][^\u3000-\u9fff\uff00-\uffef]*/g, '#'), s]));
    await expect([...once.values()].map(sounds).join('\n') + '\n').toMatchFileSnapshot('../src/zh/readings.txt');
  });
  it('changes the tone of 一 and 不 before every character', () => {
    const wrong = kid.flatMap((s) => [...sounds(s).matchAll(/(?<!第\(ㄉㄧˋ\)|之\(ㄓ\)|唯\(ㄨㄟˊ\)|加\(ㄐㄧㄚ\)|減\(ㄐㄧㄢˇ\))([一不])\((.*?)\)(?=(.)\((.*?)\))/gu)].filter(([, c, mine, next, tone]) => {
      const falls = /[ˋ˙]/.test(tone) || next === '個';
      return mine !== (c === '一' ? (falls ? 'ㄧˊ' : 'ㄧˋ') : falls ? 'ㄅㄨˊ' : 'ㄅㄨˋ') && !['一切', '一一'].includes(c + next);
    }).map((m) => m[1] + m[3]));
    expect([...new Set(wrong)], 'add the second character to FALLING in src/zh/readings.ts').toEqual([]);
  });
  it.each(['長(ㄓㄤˇ)晶', '矽(ㄒㄧˋ)', '微(ㄨㄟˊ)影', '重(ㄔㄨㄥˊ)複', '薄(ㄅㄛˊ)膜', '磨(ㄇㄛˊ)得', '磨(ㄇㄛˊ)平', '研磨(ㄇㄛˊ)', '保護殼(ㄎㄜˊ)', '成為(ㄨㄟˊ)', '手機和(ㄏㄢˋ)電腦', '沙子(˙ㄗ)', '鏡子(˙ㄗ)', '一(ㄧˋ)根', '一(ㄧˋ)格', '一(ㄧˋ)層', '一(ㄧˋ)顆', '一(ㄧˊ)樣', '一(ㄧˊ)片'])('says %s', (want) => {
    const word = plain(want).replace(/\(.*?\)/g, '');
    const at = want.indexOf('(') - 1;
    const reading = /\((.*?)\)/.exec(want)![1];
    const heard = kid.flatMap((s) => {
      const said = [...sounds(s).matchAll(/([\u3400-\u9fff])\((.*?)\)|./gu)];
      const text = said.map((m) => m[1] ?? m[0]).join('');
      return [...text.matchAll(new RegExp(`(?<![第唯])${word}`, 'g'))].map((m) => said[m.index + at][2]);
    });
    expect(heard.length).toBeGreaterThan(0);
    expect(new Set(heard)).toEqual(new Set([reading]));
  });
});
