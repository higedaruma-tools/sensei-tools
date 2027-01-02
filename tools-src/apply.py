#!/usr/bin/env python3
"""道具のページ全部に、共通の色・共通CSS・上の帯を入れる(何度実行しても同じ結果になる)。
CSS を外部ファイルにしないのは CSP を守るため。フォントだけは fonts/ を、開いたときに先に全部読む(入力とは無関係)。"""
import glob, os, re, sys, urllib.parse
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sys.dont_write_bytecode = True
import docs
CSS = open('tools-src/tool.css', encoding='utf-8').read().strip()
# 飾りの青・生成りだけを置き換える。警告の赤、注意の黄、maeseki の青など意味のある色は残す
MAP = {'#1d5fa8': '#00523f', '#fbfaf6': '#fff', '#222': '#000', '#1f2933': '#000', '#555': '#56615d', '#445': '#56615d', '#666': '#56615d', '#52606d': '#56615d',
       '#ccd': '#d4dad8', '#cbd2d9': '#d4dad8', '#d8dde6': '#d4dad8', '#c5d3e4': '#d4dad8', '#9ab': '#d4dad8', '#bbb': '#7d8884', '#f5f7fa': '#fff',
       '#eef3fa': '#f0f3f2', '#eef3f9': '#f0f3f2', '#eef2f7': '#f0f3f2', '#eef2f6': '#f0f3f2', '#f3f6fb': '#f0f3f2', '#f4f8fc': '#f0f3f2', '#eaf2fc': '#d9e9e3', '#dce8f5': '#d9e9e3', '#d5e3f3': '#d9e9e3',
       '#8fb8e8': '#00523f', '#8aa4c8': '#56615d', '#5c7aa6': '#56615d', '#2e5e3e': '#00523f', '#2f5d46': '#00523f', '#2a7': '#00523f', '#4a8': '#00523f', '#f3faf6': '#f0f3f2', '#d9f3e5': '#d9e9e3'}
BAR = ('<div class="ak-bar"><a href="../"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0h7v7H0zM8.5 0h7v7h-7zM17 0h7v7h-7zM0 8.5h7v7H0zM17 8.5h7v7h-7zM0 17h7v7H0zM8.5 17h7v7h-7zM17 17h7v7h-7z"/></svg>あきこま</a>'
       '<a href="../#sagasu">ほかの道具</a></div>')
FONT = '<!--ak-font-->' + ''.join(f'<link rel="preload" href="../fonts/{n}.woff2" as="font" type="font/woff2" crossorigin>' for n in ('regular-core', 'bold-core', 'num')) + '<link rel="icon" href="../favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../apple-touch-icon.png"><!--/ak-font-->'
PRINT_OFF = '<style>@media print{.ak-links{display:none!important}}</style>'
for f in sorted(glob.glob('*/index.html')):
    s = open(f, encoding='utf-8', newline='').read()
    m = re.search(r'<style>(.*?)</style>', s, re.S)
    own = re.sub(r'\n?/\*ak\*/.*?/\*/ak\*/\n?', '\n', m.group(1), flags=re.S)
    extra = re.search(r'/\*ak-own\*/.*', own, re.S)   # ページごとの調整は共通の後ろに置く
    base, extra = (own[:extra.start()], extra.group(0)) if extra else (own, '')
    base = re.sub(r'#[0-9a-fA-F]{3,6}\b(?=[^{}]*\})', lambda c: MAP.get(c.group(0).lower(), c.group(0)), base)
    s = s[:m.start(1)] + base.rstrip('\n') + '\n/*ak*/\n' + CSS + '\n/*/ak*/\n' + extra + s[m.end(1):]
    s = re.sub(r'<div class="ak-bar">.*?</div>', '', s, flags=re.S)
    s = re.sub(r'(</head>\s*<body>)', lambda b: b.group(1) + BAR, s, count=1)
    s = re.sub(r'<!--ak-font-->.*?<!--/ak-font-->', '', s, flags=re.S)
    s = s.replace('<style>', FONT + '<style>', 1)   # 個人情報の置き換えは CSP に font-src 'self' を入れてある
    if "default-src 'none'" in s:   # 同じサイトの画像も読まない CSP のページは、アイコンをページに埋め込む
        uri = 'data:image/svg+xml,' + urllib.parse.quote(open('favicon.svg', encoding='utf-8').read().strip())
        s = s.replace('href="../favicon.svg"', f'href="{uri}"').replace('<link rel="apple-touch-icon" href="../apple-touch-icon.png">', '')
    # 利用条件へのリンク。印刷には出さない。プライバシーポリシーへのリンクがないページには一緒に足す
    s = re.sub(r'<!--ak-links-->.*?<!--/ak-links-->\n?', '', s, flags=re.S)
    links = '<a href="../terms.html" style="color:inherit">利用条件</a>'
    if 'href="../privacy.html"' not in s:
        links += '　<a href="../privacy.html" style="color:inherit">プライバシーポリシー</a>'
    i = s.rindex('</body>')
    s = s[:i] + '<!--ak-links-->' + PRINT_OFF + '<p class="ak-links" style="text-align:center;font-size:12px;color:#56615d;margin:24px 16px">' + links + '</p><!--/ak-links-->\n' + s[i:]
    # 道具の下の説明(docs.py)。閲覧集計の断り書きより前に置く
    folder = os.path.dirname(f)
    if folder in docs.D or folder in docs.HAND:
        s = re.sub(r'<!--ak-doc-->.*?<!--/ak-doc-->\n?', '', s, flags=re.S)
        at = s.find('<style>@media print{.ak-keisoku')
        if at < 0:
            at = s.index('<!--ak-links-->')
        s = s[:at] + docs.block(folder) + s[at:]
        s = re.sub(r'<meta name="description"[^>]*>\n?', '', s)
        s = s.replace('</title>', '</title>\n' + docs.description(folder), 1)
    t = docs.title(os.path.dirname(f))   # 題名がないフォルダはここで止まる(docs.py の TITLE に足す)
    s = re.sub(r'<title>[^<]*</title>', lambda _: f'<title>{t}</title>', s, count=1)
    open(f, 'w', encoding='utf-8', newline='').write(s)
