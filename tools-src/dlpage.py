#!/usr/bin/env python3
"""ファイルで配っている道具の説明ページを files/<id>.html に作る(何度実行しても同じ結果になる)。
名前・手順・画像は data.js から取り、ここには data.js にないことだけを書く。URL は公開後に変えない。"""
import html, json, os, re, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
JS = "const fs=require('fs');console.log(JSON.stringify(new Function(fs.readFileSync('data.js','utf8')+';return ITEMS')()))"
ITEMS = {x['id']: x for x in json.loads(subprocess.check_output(['node', '-e', JS]))}
SITE = 'https://higedaruma-kobo.com/'
PAGES = {'seiseki': dict(
    title='通知表の評定をExcelで計算する',
    desc='テストと提出物の割合で点を換算するシートと、観点ごとの段階(A・B・C)から評定を出すシートが入ったExcelファイルです。番号で使い、境目の数字は学校の規定に直します。',
    scene='学期末に、観点ごとの段階や評定を、番号ごとにまとめて出したいとき。',
    file='Excel のファイル(.xlsx)',
    unsuited=['1つのシートに41人以上を入れたいとき。用意している行は40人分です。',
              '学校で決まった成績処理の仕組みがあるとき。その仕組みと学校の規定が先です。',
              'Excel 以外の表計算ソフトで使うとき。式が同じように動くかは、確かめていません。'],
    notes=['境目の数字は架空です。使う前に、学校の評価規定に合わせて書き換えてください。',
           '「成績」のシートは、3つの点の一部が空いていると、空いた項目を0点として計算します。入れ忘れがないか確かめてください。',
           '氏名は入れず、番号で使う形にしています。'],
    rel=[('saiten', 'テストの問ごとの点を合計します。'), ('shoken', '所見に使う記録を残します。'), ('shutsudai', '定期テストの出題を表にまとめます。')])}

MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0h7v7H0zM8.5 0h7v7h-7zM17 0h7v7h-7zM0 8.5h7v7H0zM17 8.5h7v7h-7zM0 17h7v7H0zM8.5 17h7v7h-7zM17 17h7v7h-7z"/></svg>'
STYLE = '.doc ul{list-style:disc;padding-left:1.4em}.doc ol{padding-left:1.4em}.doc img{width:100%;height:auto;border:1px solid var(--line);border-radius:var(--r);margin-top:16px;aspect-ratio:2/1;object-fit:cover;object-position:top}.doc .m{margin-top:10px}.doc .row{margin-top:20px}.doc .go{color:#fff}.doc .go.ln{color:inherit}'
version = re.search(r'home\.css\?v=([0-9a-z]+)', open('index.html', encoding='utf-8').read())[1]
beacon = re.search(r'<!-- Cloudflare Web Analytics -->.*?<!-- End Cloudflare Web Analytics -->', open('index.html', encoding='utf-8').read())[0]
e = lambda t: html.escape(t, quote=False)
li = lambda xs: ''.join(f'<li>{e(x)}</li>' for x in xs)
os.makedirs('files', exist_ok=True)
for i, p in PAGES.items():
    x, g = ITEMS[i], ITEMS[i]['gd']
    assert x['k'] == 'dl' and x['u'].startswith(SITE), i
    down = '../' + x['u'][len(SITE):]
    video = f'<a class="go ln" href="{x["v"]["u"]}" target="_blank" rel="noopener">使い方の動画を見る</a>' if x.get('v') else ''
    rel = ''
    for j, why in p['rel']:
        y = ITEMS[j]
        href = f'{j}.html' if j in PAGES else f'../#i-{j}'
        rel += f'<li><a href="{href}">{e(y["n"])}</a>：{e(why)}</li>'
    out = f'''<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(x["n"])}：{e(p["title"])} - あきこま</title>
<meta name="description" content="{html.escape(p["desc"])}">
<link rel="canonical" href="{SITE}files/{i}.html">
<link rel="icon" href="../favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="preload" href="../fonts/regular-core.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="../fonts/bold-core.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../fonts/fonts.css?v={version}"><link rel="stylesheet" href="../home.css?v={version}"><style>{STYLE}</style></head><body>
<header><a class="name" href="../">{MARK}あきこま</a><nav class="g" aria-label="メニュー"><a class="later" href="../#sagasu">道具をさがす</a></nav></header>
<main class="doc">
<h1>{e(x["n"])}</h1>
<p>{e(x["d"])}</p>
<div class="row"><a class="go" href="{down}" download>ダウンロードする</a>{video}</div>
<p class="m">{e(p["file"])}。無料で、登録はいりません。</p>
<img src="../{g["img"]}" alt="{html.escape(g["alt"])}" width="{g["w"]}" height="{g["h"]}">
<p class="m">画像の中身は架空の例です。</p>
<h2>こんな場面で</h2><p>{e(p["scene"])}</p>
<h2>入れるもの</h2><p>{e(g["in"])}</p>
<h2>できること</h2><p>{e(g["out"])}</p>
<h2>使い方</h2><ol>{li(g["steps"])}</ol>
<h2>使う前に</h2><ul>{li(p["notes"])}</ul>
<h2>向かない場合</h2><ul>{li(p["unsuited"])}</ul>
<h2>関連する道具</h2><ul>{rel}</ul>
<p class="m">このページは、閲覧状況を Cloudflare で集計しています。くわしくは <a href="../privacy.html">プライバシーポリシー</a></p>
</main>
<footer><div class="r"><a href="../terms.html">利用条件</a><a href="../privacy.html">プライバシーポリシー</a><a href="../contact.html">お問い合わせ</a><a href="../about.html">このサイトについて</a><a href="../school.html">学校で使う前の確認</a><a href="../">トップへもどる</a><span>ひげだるま工房</span></div></footer>
{beacon}
</body></html>
'''
    open(f'files/{i}.html', 'w', encoding='utf-8').write(out)
    print(f'files/{i}.html')
