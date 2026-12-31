"""Cuts the zhuyin font down to the characters in use. Run it after changing any Chinese.

  pip install fonttools brotli
  python3 src/zh/fonts/build.py

It downloads the font (20 MB) and its table of readings from github.com/ButTaiwan/bpmfvs.
"""
import io
import json
import re
import urllib.request
import zipfile
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

TAG = 'v1.500'
HERE = Path(__file__).parent
SELECTORS = 0xE01E0

get = lambda url: urllib.request.urlopen(url).read()
text = ''.join((HERE.parent / f).read_text('utf8') for f in ('strings.ts', 'index.ts', 'units.ts'))
# The grown-up text is not drawn in this font, so only what children see counts.
text += ''.join(row[-1] for row in json.loads((HERE.parent / 'site.json').read_text('utf8')))
chars = sorted(set(re.findall(r'[\u3400-\u9fff]', text)))
picks = sorted(set(int(d) for d in re.findall(r'[\u3400-\u9fff]([1-9])', (HERE.parent / 'readings.ts').read_text('utf8'))))

fonts = zipfile.ZipFile(io.BytesIO(get(f'https://github.com/ButTaiwan/bpmfvs/releases/download/{TAG}/BpmfGenSekiGothic.zip')))
for weight in 'MB':
    font = TTFont(io.BytesIO(fonts.read(f'BpmfGenSekiGothic-{weight}.ttf')))
    options = subset.Options(layout_features=[], flavor='woff2', hinting=False)
    cut = subset.Subsetter(options)
    cut.populate(unicodes=[*map(ord, chars), *(SELECTORS + n for n in picks)])
    cut.subset(font)
    missing = [c for c in chars if ord(c) not in font.getBestCmap()]
    assert not missing, f'not in the font: {missing}'
    font.flavor = 'woff2'
    font.save(HERE / f'BpmfGenSekiGothic-{weight}.woff2')
for name in ('LICENSE-Gen.txt', 'NOTICE.txt'):
    (HERE / name).write_bytes(fonts.read(name))

# The readings of each character, in the order the font numbers them. The tests use it.
table = get(f'https://raw.githubusercontent.com/ButTaiwan/bpmfvs/{TAG}/phonetic/phonic_table_Z.txt').decode('utf8')
rows = (line.split('\t') for line in table.splitlines())
readings = {r[0]: r[3:] for r in rows if r[0] in chars}
(HERE / 'readings.json').write_text('{\n' + ',\n'.join(f'{json.dumps(c, ensure_ascii=False)}: {json.dumps(readings[c], ensure_ascii=False)}' for c in chars) + '\n}\n', 'utf8')
print(len(chars), 'characters, readings', picks)
