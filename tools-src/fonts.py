"""fonts/ を作る。サイトの文字が増えたら実行し直す。
使い方: python3 tools-src/fonts.py 原本TTFのフォルダ   (fonttools と brotli が必要)
原本: BIZ UDPGothic Regular/Bold、BIZ UDGothic Bold、OFL.txt (SIL Open Font License 1.1)
core = サイトで使う全部の文字+かな英数+名前によく使う漢字。
入力した文字で追加の読み込みが起きないように、分割はしない(道具の「通信なし」を守るため)。入っていない字は端末の書体で出る"""
import glob, os, shutil, sys
from fontTools import subset
from fontTools.ttLib import TTFont
SRC = os.path.abspath(sys.argv[1]); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = ROOT + '/fonts/'
os.makedirs(OUT, exist_ok=True)
NAMES = '''佐藤鈴木高橋田中伊渡辺山本村小林加吉々口松井上森斎清水崎池阿部石川下島前岡長谷後近遠青坂福太西金子原三浦野竹内和柴酒宮横
安大今工増丸杉塚新平河武千葉菅岩久保尾市菊地古桜飯五十嵐服東土樋秋永浜星矢浅荒熊黒望堀栗広瀬萩片須鎌沢成柳鶴亀葛澤齋邊濱
嶋笠桑梅沼稲垣塩榎栃窪堤戸庄篠榊蒲椎梶滝沖津那翔蓮陽悠湊蒼樹颯斗奏律朝碧暖結翼凌駿隼匠瑛怜陸琉涼咲葵凛紬莉菜愛美楓彩杏芽
依澪花音心優奈柚希凪詩琴乃遥栞萌紗羽夏帆瑠璃玲茜雫舞麻衣由佳里香織恵理沙絵智健郎輔拓哉直亮介祐啓慎吾康裕俊浩誠剛聡徹隆洋
輝龍虎弥幸司純也之助治雅貴修敦晃昌信義博仁勝利史秀英明正孝寛崇学宏章文彦慶将聖壮瞬凱煌魁琥珀楽想叶桃苺雛姫妃珠紘朱毎采歩
未侑宇宙空海渚波雪月光徳繁茂豊稔穂昇進勇猛毅肇克勲潤淳敏晶晴春冬'''
used = set(NAMES)
for f in glob.glob(ROOT + '/*.html') + glob.glob(ROOT + '/*/index.html') + glob.glob(ROOT + '/files/*.html') + [ROOT + '/data.js', ROOT + '/main.js', ROOT + '/home.css']:
    used |= set(open(f, encoding='utf-8').read())
def jis(a, b): return {c for r in range(a, b) for k in range(0xA1, 0xFF) for c in [bytes([r, k]).decode('euc_jp', 'ignore')] if c}
have = set(map(chr, TTFont(SRC + '/BIZUDPGothic-Regular.ttf').getBestCmap()))
kana = {c for c in jis(0xA1, 0xA9) | {chr(i) for i in range(32, 127)} if ord(c) < 127 or 0x3000 <= ord(c) <= 0x30ff or 0xff00 <= ord(c) <= 0xff5e}
core = (kana | used) & have
def make(src, chars, name):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.drop_tables += ['meta']
    t = subset.load_font(f'{SRC}/{src}.ttf', o); s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(t)
    subset.save_font(t, OUT + name, o); print(name, len(chars), '字', os.path.getsize(OUT + name) // 1024, 'KB')
css = '/* BIZ UDPGothic / BIZ UDGothic: Copyright 2022 The BIZ UDGothic Project Authors, SIL OFL 1.1 (OFL.txt)。tools-src/fonts.py が作る */\n'
def face(fam, w, name):
    global css
    css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url({name}) format('woff2')}}\n"
for w, n in (('Regular', 400), ('Bold', 700)):
    name = f'{w.lower()}-core.woff2'; make('BIZUDPGothic-' + w, core, name); face('Akikoma UDP', n, name)
num = set('0123456789:'); make('BIZUDGothic-Bold', num, 'num.woff2'); face('Akikoma Num', 700, 'num.woff2')
open(OUT + 'fonts.css', 'w', encoding='utf-8').write(css); shutil.copy(SRC + '/OFL.txt', OUT + 'OFL.txt'); print('css', len(css) // 1024, 'KB')
