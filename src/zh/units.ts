/** Units as Taiwan writes them out. Products keep their names, units and all: `keep` marks those. */
const NAMES: Record<string, string> = {
  km: '公里', m: '公尺', cm: '公分', mm: '毫米', µm: '微米', nm: '奈米', pm: '皮米', fm: '飛米',
  V: '伏特', µV: '微伏特', W: '瓦特', A: '安培', mA: '毫安培', µA: '微安培', µF: '微法拉', s: '秒', Hz: '赫茲', kHz: '千赫茲', MHz: '百萬赫茲', GHz: '吉赫茲', Ω: '歐姆', kΩ: '千歐姆', keV: '千電子伏特',
  KB: '千位元組', MB: '百萬位元組', GB: '吉位元組', TB: '兆位元組', Kb: '千位元', Mb: '百萬位元', Gb: '吉位元', Tb: '兆位元',
};
export const UNIT = Object.keys(NAMES).join('|');

export const keep = (s: string) => `\uE000${s}\uE001`;

const spell = (s: string) =>
  s
    .replace(/([\d.,]*\d)[ \u00a0]?°C/g, '攝氏 $1 度')
    .replace(/([\d.,]*\d)[ \u00a0]m\/s\b/g, '每秒 $1 公尺')
    .replace(/(\d[ \u00a0]|每[ \u00a0]?)(nm|µm|mm|cm|km|m)([²³])/g, (_, before, u, p) => `${before}${p === '²' ? '平方' : '立方'}${NAMES[u]}`)
    .replace(new RegExp(`(\\d)[ \\u00a0](${UNIT})(?![A-Za-zµ²³/])`, 'g'), (_, d, u) => `${d}\u00a0${NAMES[u]}`)
    // Chinese needs no space between a unit and the words after it.
    .replace(new RegExp(`(${Object.values(NAMES).join('|')}|度) (?=[\\u3400-\\u9fff])`, 'g'), '$1');

export const units = (s: string) => s.split(/(\uE000[^\uE001]*\uE001)/).map((part) => (part.startsWith('\uE000') ? part.slice(1, -1) : spell(part))).join('').replace(/[\uE000\uE001]/g, '');
