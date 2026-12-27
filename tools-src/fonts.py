"""fonts/ を作る。サイトの文字が増えたら実行し直す。
使い方: python3 tools-src/fonts.py 原本TTFのフォルダ   (fonttools と brotli が必要)
原本: BIZ UDPGothic Regular/Bold、BIZ UDGothic Bold、OFL.txt (SIL Open Font License 1.1)
core = サイトで使う全部の文字+かな英数。1〜 = 残りの第1水準漢字を300字ずつ(出たときだけ読まれる)"""
import glob, os, shutil, sys
from fontTools import subset
from fontTools.ttLib import TTFont
SRC = os.path.abspath(sys.argv[1]); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = ROOT + '/fonts/'
os.makedirs(OUT, exist_ok=True)
used = set()
for f in glob.glob(ROOT + '/*.html') + glob.glob(ROOT + '/*/index.html') + [ROOT + '/data.js', ROOT + '/main.js', ROOT + '/home.css']:
    used |= set(open(f, encoding='utf-8').read())
def jis(a, b): return {c for r in range(a, b) for k in range(0xA1, 0xFF) for c in [bytes([r, k]).decode('euc_jp', 'ignore')] if c}
have = set(map(chr, TTFont(SRC + '/BIZUDPGothic-Regular.ttf').getBestCmap()))
kana = {c for c in jis(0xA1, 0xA9) | {chr(i) for i in range(32, 127)} if ord(c) < 127 or 0x3000 <= ord(c) <= 0x30ff or 0xff00 <= ord(c) <= 0xff5e}
core = (kana | used) & have
rest = sorted((jis(0xB0, 0xD0) & have) - core)
def make(src, chars, name):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.drop_tables += ['meta']
    t = subset.load_font(f'{SRC}/{src}.ttf', o); s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(t)
    subset.save_font(t, OUT + name, o); print(name, len(chars), '字', os.path.getsize(OUT + name) // 1024, 'KB')
def ranges(chars):
    a = sorted(map(ord, chars)); r = []
    for c in a:
        if r and c == r[-1][1] + 1: r[-1][1] = c
        else: r.append([c, c])
    return ','.join('U+%X' % x if x == y else 'U+%X-%X' % (x, y) for x, y in r)
css = '/* BIZ UDPGothic / BIZ UDGothic: Copyright 2022 The BIZ UDGothic Project Authors, SIL OFL 1.1 (OFL.txt)。tools-src/fonts.py が作る */\n'
def face(fam, w, name, chars):
    global css
    css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url({name}) format('woff2');unicode-range:{ranges(chars)}}}\n"
for w, n in (('Regular', 400), ('Bold', 700)):
    for i, chars in enumerate([core] + [rest[i:i + 300] for i in range(0, len(rest), 300)]):
        name = f'{w.lower()}-{i or "core"}.woff2'; make('BIZUDPGothic-' + w, chars, name); face('Akikoma UDP', n, name, chars)
num = set('0123456789:'); make('BIZUDGothic-Bold', num, 'num.woff2'); face('Akikoma Num', 700, 'num.woff2', num)
open(OUT + 'fonts.css', 'w', encoding='utf-8').write(css); shutil.copy(SRC + '/OFL.txt', OUT + 'OFL.txt'); print('css', len(css) // 1024, 'KB')
