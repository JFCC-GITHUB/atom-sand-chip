import { READINGS } from './readings';
import { ROWS, RULES } from './strings';

type Lang = 'zh' | 'en';
type Age = 'adult' | 'kid';

const ADULT = new Map(ROWS.map(([en, zh]) => [en, zh]));
const KID = new Map(ROWS.map(([en, zh, kid]) => [en, kid ?? zh]));

/** "長1晶" in the list means: 長 followed by U+E01E0 + 1, which picks its second reading in the font. */
const spoken = new Map(READINGS.map((r) => [r.replace(/\d/g, ''), r.replace(/\d/g, (d) => String.fromCodePoint(0xe01e0 + Number(d)))]));
const WORDS = new RegExp([...spoken.keys()].sort((a, b) => b.length - a.length).join('|'), 'g');
export const read = (s: string) => s.replace(WORDS, (w) => spoken.get(w)!);
/** Without the marks that pick a reading, for the tab, tooltips and screen readers. */
export const plain = (s: string) => s.replace(/[\u{e01e0}-\u{e01ef}]/gu, '');

/** The Chinese for one English text, or undefined where there is none yet. */
export function translate(en: string, kid: boolean): string | undefined {
  const s = en.replaceAll('\u00a0', ' ');
  const piece = (p: string) => (kid ? KID : ADULT).get(p) ?? p;
  let zh = (kid ? KID : ADULT).get(s);
  for (const [re, f] of zh === undefined ? RULES : []) {
    const m = re.exec(s);
    if (m) {
      zh = f(m, piece, kid);
      break;
    }
  }
  return zh && kid ? read(zh) : zh;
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
      };
      box.append(b);
      return [b, name, on] as const;
    });
  });
  draw();
  return el;
}
