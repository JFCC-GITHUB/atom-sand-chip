import { FALLING, READINGS } from './readings';
import { ROWS, RULES, type Row } from './strings';

type Lang = 'zh' | 'en';
type Age = 'adult' | 'kid';

/** English to grown-up and children's text. Keys from site.json have # for each number. */
const TEXT = new Map<string, [zh: string, kid: string]>();
export const add = (rows: Row[]) => rows.forEach(([en, zh, kid]) => TEXT.has(en) || TEXT.set(en, [zh, kid ?? zh]));
add(ROWS);

const NUMBER = /(^|[^A-Za-z0-9])(\d+(?:,\d{3})*(?:\.\d+)?)(?: (million billion|thousand billion|trillion|billion|million)\b)?/g;
const SIZE: Record<string, number> = { million: 1e6, billion: 1e9, trillion: 1e12, 'thousand billion': 1e12, 'million billion': 1e15 };
/** 23.5 billion is 235 億. */
const chineseNumber = (n: string, unit?: string) => {
  if (!unit) return n;
  const v = Number(n.replaceAll(',', '')) * SIZE[unit];
  const [size, name] = v >= 1e12 ? [1e12, '兆'] : v >= 1e8 ? [1e8, '億'] : [1e4, '萬'];
  return `${+(v / size).toPrecision(4)} ${name}`;
};

/** The text with # for each number, which goes into `numbers`. */
export const keyOf = (en: string, numbers: string[] = []) =>
  en.replace(NUMBER, (_, before: string, n: string, unit?: string) => {
    numbers.push(chineseNumber(n, unit));
    return `${before}#`;
  });

/** One sentence or label. In the Chinese, # stands for the next number and {2} for the second. */
function lookup(en: string, kid: boolean): string | undefined {
  const exact = TEXT.get(en);
  if (exact) return exact[Number(kid)];
  const numbers: string[] = [];
  let next = 0;
  return TEXT.get(keyOf(en, numbers))?.[Number(kid)].replace(/#|\{(\d)\}/g, (_, n?: string) => numbers[n ? Number(n) - 1 : next++] ?? '');
}

/** "長1晶" in the list means: 長 followed by U+E01E0 + 1, which picks its second reading in the font. */
// A zero holds the place of the default until all words are done. The font has nothing to draw for it.
const spoken = new Map(READINGS.map((r) => [r.replace(/\d/g, ''), r.replace(/\d/g, (d) => (d === '0' ? '\0' : String.fromCodePoint(0xe01e0 + Number(d))))]));
const WORDS = new RegExp([...spoken.keys()].sort((a, b) => b.length - a.length).join('|'), 'g');
const TONES = new RegExp(`一(?=[${FALLING}])|不(?=[${FALLING}])|一(?=[\\u3400-\\u9fff])`, 'g');
export const read = (s: string) =>
  s.replace(WORDS, (w) => spoken.get(w)!).replace(TONES, (c, at: number, all: string) => c + (FALLING.includes(all[at + 1]) ? '\u{e01e1}' : '\u{e01e2}')).replaceAll('\0', '');
/** Without the marks that pick a reading, for the tab, tooltips and screen readers. */
export const plain = (s: string) => s.replace(/[\u{e01e0}-\u{e01ef}]/gu, '');

export const sentences = (en: string) => en.replace(/([.?!:])\s+(?=[A-Z0-9“])/g, '$1\n').split('\n');

/** Without marks for the readings yet. Text of several sentences is put together from its parts. */
function chinese(en: string, kid: boolean): string | undefined {
  const whole = lookup(en, kid);
  if (whole !== undefined) return whole;
  const piece = (p: string) => chinese(p, kid) ?? p;
  for (const [re, f] of RULES) {
    const m = re.exec(en);
    if (m) return f(m, piece, kid);
  }
  const parts = sentences(en);
  if (parts.length < 2) return undefined;
  const all = parts.map((p) => chinese(p, kid));
  // Half a text in each language would be worse than none.
  return all.includes(undefined) ? undefined : all.join('');
}

/** Chinese spells out nanometres, also in figures that are otherwise the same in both languages. */
const nano = (s: string) => s.replace(/nm([²³])/g, (_, p) => `${p === '²' ? '平方' : '立方'}奈米`).replace(/(\d)[ \u00a0]?nm(?![A-Za-z])/g, '$1\u00a0奈米').replace(/奈米 (?=[\u3400-\u9fff])/g, '奈米');

/** The Chinese for one English text, or undefined where there is none yet. */
export function translate(en: string, kid: boolean): string | undefined {
  const s = chinese(en.replaceAll('\u00a0', ' ').trim(), kid);
  return s && (kid ? read(nano(s)) : nano(s));
}

const stored = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage can be blocked, and there is none in the tests
  }
};
let lang: Lang = stored('zh-lang') === 'en' ? 'en' : 'zh';
let age: Age = stored('zh-age') === 'kid' ? 'kid' : 'adult';
let fonts = 0;
/** Changes whenever text may have become wider or narrower. */
export const version = () => `|${lang}|${age}|${fonts}`;

/** Some texts are asked for on every frame, so answers are kept. */
const known = new Map<string, string>();
export function zh(en: string): string {
  if (lang === 'en') return en;
  let s = known.get(en);
  if (s === undefined) {
    if (known.size > 2000) known.clear();
    known.set(en, (s = translate(en, age === 'kid') ?? en));
  }
  return s;
}

// What each piece of the page says in English, so it can change language where it stands.
const texts = new WeakMap<Node, () => string>();
const attrs = new WeakMap<Element, Map<string, string>>();
const SHOWN = new Set(['placeholder', 'aria-label', 'aria-valuetext', 'title']);

/** A text node in the chosen language. `finish` is run on whatever is shown. */
export function text(en: string, finish = (s: string) => s): Text {
  const node = document.createTextNode(finish(zh(en)));
  texts.set(node, () => finish(zh(en)));
  return node;
}
/** For narrow places, which have no room for what stands in brackets after a term. */
export const brief = (s: string) => s.replace(/（[^）]*）/g, '');

/** `setAttribute` that translates the ones people read or hear. */
export function attr(el: Element, k: string, v: string) {
  if (!SHOWN.has(k)) return el.setAttribute(k, v);
  if (!attrs.has(el)) attrs.set(el, new Map());
  attrs.get(el)!.set(k, v);
  // A placeholder is drawn in the page's own font, so it needs its readings.
  el.setAttribute(k, k === 'placeholder' ? zh(v) : plain(zh(v)));
}
let tab = '';
export function setTitle(en: string) {
  tab = en;
  document.title = plain(zh(en));
}

/** Puts everything under `root` into the language chosen now. */
export function fresh<T extends Element>(root: T): T {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n: Node | null = root; n; n = walk.nextNode()) {
    const s = texts.get(n)?.();
    if (s !== undefined && n.nodeValue !== s) n.nodeValue = s;
    attrs.get(n as Element)?.forEach((v, k) => attr(n as Element, k, v));
  }
  return root;
}

const mark = () => {
  const root = document.documentElement;
  root.lang = lang === 'en' ? 'en' : 'zh-Hant-TW';
  if (lang === 'en') delete root.dataset.zh;
  else root.dataset.zh = age;
};

/** Translates the loading screen, which is in the page itself. */
export function begin() {
  mark();
  document.fonts.addEventListener('loadingdone', () => fonts++);
  for (const el of document.querySelectorAll('.loading h1, .loading p')) el.replaceChildren(text(el.textContent!));
}

/** How far to move each of these so that none touch. `at` are their middles, from top to bottom. */
export function apart(at: number[], tall: number[]): number[] {
  const y = [...at];
  for (let pass = 0; pass < 200; pass++) {
    let clear = true;
    for (let i = 1; i < y.length; i++) {
      const lack = (tall[i - 1] + tall[i]) / 2 - (y[i] - y[i - 1]);
      if (lack < 0.1) continue;
      clear = false;
      y[i - 1] -= lack / 2;
      y[i] += lack / 2;
    }
    if (clear) break;
  }
  return y.map((v, i) => v - at[i]);
}

/** Keeps the names on the ruler from lying over each other. Chinese is taller than the text they were placed for. */
function tidyRuler() {
  for (const list of document.querySelectorAll<HTMLElement>('.ruler-stops, .ruler-refs')) {
    const names = ([...list.children] as HTMLElement[]).sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top));
    const high = list.closest<HTMLElement>('.ruler-track')!.clientHeight;
    const move = lang === 'en' ? names.map(() => 0) : apart(names.map((n) => (parseFloat(n.style.top) / 100) * high), names.map((n) => n.offsetHeight));
    names.forEach((n, i) => (n.style.marginTop = `${move[i].toFixed(1)}px`));
  }
}

/** The two switches. `changed` redraws what only its owner can. */
export function switches(changed: () => void): HTMLElement {
  const el = document.createElement('div');
  el.className = 'zh-switches';
  const options: [string, () => boolean, () => void][][] = [
    [['大人版', () => age === 'adult', () => (age = 'adult')], ['孩子版', () => age === 'kid', () => (age = 'kid')]],
    [['中文', () => lang === 'zh', () => (lang = 'zh')], ['English', () => lang === 'en', () => (lang = 'en')]],
  ];
  const draw = () => {
    for (const [b, name, on] of buttons) {
      b.textContent = age === 'kid' && lang === 'zh' ? read(name) : name;
      b.setAttribute('aria-pressed', String(on()));
    }
  };
  const buttons = options.flatMap((group, i) => {
    const box = document.createElement('div');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', ['版本', '語言 Language'][i]);
    el.append(box);
    return group.map(([name, on, set]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.onclick = () => {
        set();
        try {
          localStorage.setItem('zh-lang', lang);
          localStorage.setItem('zh-age', age);
        } catch { /* the choice then lasts until the page closes */ }
        known.clear();
        mark();
        draw();
        fresh(document.body);
        if (tab) setTitle(tab);
        changed();
        tidyRuler();
      };
      box.append(b);
      return [b, name, on] as const;
    });
  });
  draw();
  // The ruler names new places when the route changes. It is on the page by the next frame.
  requestAnimationFrame(() => {
    new MutationObserver(tidyRuler).observe(document.querySelector('.ruler-stops')!, { childList: true });
    new ResizeObserver(tidyRuler).observe(document.querySelector('.ruler-track')!);
  });
  document.fonts.addEventListener('loadingdone', tidyRuler);
  return el;
}
