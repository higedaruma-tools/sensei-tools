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
              '学校で決まった成績処理の仕組みがあるとき。その仕組みと学校の規定が先です。',],
    notes=['境目の数字は架空です。使う前に、学校の評価規定に合わせて書き換えてください。',
           '「成績」のシートは、3つの点の一部が空いていると、空いた項目を0点として計算します。入れ忘れがないか確かめてください。',
           '氏名は入れず、番号で使う形にしています。'],
    rel=[('saiten', 'テストの問ごとの点を合計します。'), ('shoken', '所見に使う記録を残します。'), ('shutsudai', '定期テストの出題を表にまとめます。')])
    ,
    'shutsudai': dict(
    title='定期テストの配点をExcelで確かめる',
    desc='定期テストの範囲と観点ごとに配点を入れると、合計点と、授業の時間の割合とのずれが色で分かるExcelファイルです。',
    scene='定期テストを作る前に、範囲ごとの配点が授業の時間と比べて偏っていないかを確かめたいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['範囲、観点、配点は架空の例です。学校の決まりに沿って決めてください。',
           '配点の割合と時間の割合が10ポイント以上違う範囲は、薄い赤になります。偏りの目安で、直すかどうかは自分で判断します。',
           '作成途中のテストは、学校の決まりに従って保管してください。'],
    unsuited=['範囲を7つ以上に分けたいとき。用意している行は6つ分です。',
              '設問そのものを自動で作りたいとき。このファイルは配点の確認に使います。'],
    rel=[('bank', '問題をためて、クラスごとのテストを組みます。'), ('saiten', 'テストの問ごとの点を合計します。'), ('seiseki', '点を換算して評定を出します。')]),
    'shotest': dict(
    title='小テストの採点と正答率をExcelで出す',
    desc='正しい答えと番号ごとの答えを入れると、採点、合計点、問題ごとの正答率が出るExcelファイルです。正答率50%未満の問題に色がつきます。',
    scene='紙の小テストを番号ごとに集計して、次の授業でもう一度扱う問題を決めたいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['正しい答えと同じなら正解になります。Excelでは全角と半角、大文字と小文字、ひらがなとカタカナの違いは同じ答えになり、前後に空白があると不正解になります。短い記述の問題は、答えを目で確かめてください。',
           '解答と点数は個人情報です。見られる人を必要な人に限ってください。',
           '氏名は入れず、番号で使う形にしています。'],
    unsuited=['問題が11問以上、または41人以上のとき。用意しているのは10問、40人分です。',
              '部分点をつける記述問題が中心のとき。答えが一致するかどうかで採点します。'],
    rel=[('saiten', '問ごとの点を入れて合計します。'), ('bank', '問題をためて、クラスごとのテストを組みます。'), ('seiseki', '点を換算して評定を出します。')]),
    'shoken': dict(
    title='通知表の所見に使う記録をExcelに残す',
    desc='日付、番号、観点、場面、できごとを1行ずつ残すExcelファイルです。番号ごとと観点ごとの記録の件数が分かります。',
    scene='学期末に所見を書くときに、思い出すのではなく、その場で残した事実を読み返したいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['中の記録はすべて架空です。消してから使ってください。',
           '番号と名前の対応は、この表とは別の場所に置いてください。',
           '生徒の記録は、外部のサービスや生成AIに入れないでください。保管と処分は学校の決まりに合わせます。'],
    unsuited=['所見の文章を自動で作りたいとき。このファイルは事実を残すためのものです。',
              '番号が41以上あるとき。「名簿」の件数の表は40番までです。'],
    rel=[('shoken-bun', '残した記録から、所見の下書きを組み立てます。'), ('seiseki', '点を換算して評定を出します。'), ('rubric', '観点ごとの基準と段階を記録します。')]),
    'rubric': dict(
    title='A・B・Cの評価基準と記録をExcelで作る',
    desc='観点ごとにA・B・Cの基準を書き、番号ごとに段階を選ぶと合計点が出る、ルーブリックのExcelファイルです。',
    scene='スピーチや作品など、点数だけでは決めにくい課題を、同じ基準で見たいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['基準の言葉は架空の例です。課題に合わせて書き換えてください。',
           '合計点は、はじめは A=3点、B=2点、C=1点です。点は書き換えられます。',
           '評価の基準は学校の評価規定が先です。評定を決めるものではありません。'],
    unsuited=['観点を5つ以上にしたいとき。はじめの形は4つまでで、増やすには式の直しが必要です。',
              '段階をS・A・B・Cのように4つ以上にしたいとき。'],
    rel=[('seiseki', '点を換算して評定を出します。'), ('shoken', '所見に使う記録を残します。'), ('shutsudai', '定期テストの配点を確かめます。')]),
    'bank': dict(
    title='問題をためてクラス別の小テストを作るExcel',
    desc='問題を1行ずつためて、クラスの列に○を付けると、A組・B組・C組のテストに問題が自動で並ぶExcelファイルです。',
    scene='同じ単元の問題から、クラスごとに出す問題を変えて小テストを作りたいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['中の問題はすべて架空の例です。',
           '印刷するときは、答えの列を隠してください。',
           '問題と答えのファイルは、必要な人にだけ共有してください。学年で同じテストと決まっているときは作り分けません。'],
    unsuited=['4クラス以上を作り分けたいとき。用意しているのはA組・B組・C組の3つです。',
              '問題が100問以上、または1回のテストが31問以上のとき。ためられるのは99問、テストに出るのは30問までです。',
              '図や長い本文を含む問題が中心のとき。1問を1つのマスに入れる形です。'],
    rel=[('shutsudai', '定期テストの配点を確かめます。'), ('shotest', '小テストの結果を集計します。'), ('test-tsukuri', '選択問題の記号を並べ替えてテストを作ります。')])
    ,
    'mendan': dict(
    title='面談の準備シートと記録をExcelで残す',
    desc='面談の前に聞きたいことと資料を整え、面談のあとに事実と気づきを分けて残すExcelファイルです。期限を過ぎた「次にやること」が赤くなります。',
    scene='面談で聞き忘れや資料の忘れをなくし、約束したことをあとで確かめたいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['児童生徒は番号、保護者は記号で書き、氏名は書かないでください。',
           '記録は学校が決めた保管場所で管理し、AIや外部のサービスには入れないでください。',
           '中の記録はすべて架空です。消してから使ってください。'],
    unsuited=['面談の日時を割り振りたいとき。その目的には「面談の時間割り」があります。',
              '1つのファイルに31件以上の記録を残したいとき。用意している行は30件分です。'],
    rel=[('mendanwari', '番号ごとの希望から、面談の時間割りを作ります。'), ('shoken', '所見に使う記録を残します。'), ('renraku', '家庭への連絡文を準備します。')]),
    'renraku': dict(
    title='学校の連絡文の定型文をExcelにまとめる',
    desc='よく書く連絡文を、毎回変える所だけ【 】で囲んで残すExcelファイルです。下書きを貼ると、【 】の消し忘れが分かります。',
    scene='行事のお知らせや提出物のお願いを、毎回はじめから書き直さずに用意したいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['中の文は架空の例です。学校の決まりや文面に合わせて書き換えてください。',
           '氏名、連絡先、生徒の個人情報は定型文に書かず、送るときに入れてください。',
           '確認できるのは【 】の残りです。日付や宛先が正しいかは、自分で確かめてください。'],
    unsuited=['メールを自動で送りたいとき。このファイルは文を準備するためのものです。',
              '定型文を16個以上残したいとき。用意している行は15個分です。'],
    rel=[('bunrei', 'AIへの頼み方の型を使えます。'), ('tsushin', '学級通信をWordの型で作ります。'), ('sashi', 'Wordの差し込み印刷で、1人ずつのお知らせを作ります。')]),
    'gijiroku': dict(
    title='決定事項と担当を残すExcelの議事録',
    desc='議題ごとに、決まったこと、理由、担当、期限を残すExcelファイルです。期限を過ぎた項目は赤くなります。',
    scene='会議で決まったことと担当が、あとで分からなくならないようにしたいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['中身はすべて架空の例です。',
           '録音などを使う場合は参加者に確認し、学校の決まりに従ってください。',
           'AIで整理するときは、生徒や保護者の個人情報、機密にあたる内容を入れないでください。'],
    unsuited=['会議の発言を全部残したいとき。決まったこと、担当、期限を短く書く形です。',
              '1回の会議の項目が21件以上のとき。用意している行は20件分です。'],
    rel=[('gyoji', '行事の時刻と担当を表にします。'), ('tanomare', '頼まれた仕事の順番を整理します。'), ('hikitsugi', '分掌の1年分の仕事を引き継ぎます。')]),
    'gyoji': dict(
    title='時刻が自動で出るExcelの進行表',
    desc='開始時刻と所要時間を入れると終了時刻が出て、担当の記号ごとの件数も数えるExcelの進行表です。',
    scene='学年の行事や集会の流れを作り、担当が1人に偏っていないかを確かめたいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['中の内容はすべて架空の例です。',
           '次の行の開始時刻は自動では入りません。前の終了時刻に合わせて入力します。',
           '担当は氏名ではなく、A〜Dの記号で入れます。'],
    unsuited=['項目が16件以上のとき。用意している行は15件分です。',
              '担当を5つ以上に分けたいとき。件数を数えるのはA〜Dの4つです。'],
    rel=[('gyakusan', '行事の準備の締切を逆算します。'), ('shiori', '行事のしおりを作って印刷します。'), ('gijiroku', '打ち合わせで決まったことを残します。')]),
    'hikitsugi': dict(
    title='分掌の1年の仕事を引き継ぐExcel',
    desc='分掌の1年分の仕事を4月から3月まで月ごとに書いて、次の担当者に渡すExcelの引き継ぎ書です。記入例が付いています。',
    scene='年度末に、受け持っていた校務の流れと注意点を、次の担当者に残したいとき。',
    file='Excel のファイル(.xlsx)',
    notes=['生徒の氏名などの個人情報やパスワードは書かないでください。',
           '学校で引き継ぎの様式が決まっているときは、その様式を使ってください。',
           '印刷はA4の横向きです。印刷の前にプレビューで切れ目を確かめてください。'],
    unsuited=['日ごとの手順を細かく残したいとき。月ごとに大きな流れを書く形です。',
              '複数の分掌を1枚にまとめたいとき。分掌ごとにファイルを分けます。'],
    rel=[('tejun', '作業の手順をチェックリストにします。'), ('zendaoshi', '学期末の仕事を前もって並べます。'), ('gijiroku', '会議で決まったことを残します。')])}

MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0h7v7H0zM8.5 0h7v7h-7zM17 0h7v7h-7zM0 8.5h7v7H0zM17 8.5h7v7h-7zM0 17h7v7H0zM8.5 17h7v7h-7zM17 17h7v7h-7z"/></svg>'
STYLE = '.doc ul{list-style:disc;padding-left:1.4em}.doc ol{padding-left:1.4em}.doc img{width:100%;height:auto;border:1px solid var(--line);border-radius:var(--r);margin-top:16px;aspect-ratio:2/1;object-fit:cover;object-position:top}.doc img.wide{aspect-ratio:auto}.doc .m{margin-top:10px}.doc .row{margin-top:20px}.doc .go{color:#fff}.doc .go.ln{color:inherit}'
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
        href = f'{j}.html' if j in PAGES else '../' + y['u'][len(SITE):] if y['k'] == 'open' else f'../#i-{j}'
        rel += f'<li><a href="{href}">{e(y["n"])}</a>：{e(why)}</li>'
    wide = ' class="wide"' if g['w'] > 2 * g['h'] else ''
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
<img{wide} src="../{g["img"]}" alt="{html.escape(g["alt"])}" width="{g["w"]}" height="{g["h"]}">
<p class="m">画像の中身は架空の例です。</p>
<h2>こんな場面で</h2><p>{e(p["scene"])}</p>
<h2>入れるもの</h2><p>{e(g["in"])}</p>
<h2>できること</h2><p>{e(g["out"])}</p>
<h2>使い方</h2><ol>{li(g["steps"])}</ol>
<h2>使う前に</h2><ul>{li(p["notes"])}</ul>
<h2>向かない場合</h2><ul>{li(p["unsuited"] + ['Excel 以外の表計算ソフトで使うとき。式が同じように動くかは、確かめていません。'])}</ul>
<h2>関連する道具</h2><ul>{rel}</ul>
<p class="m">このページは、閲覧状況を Cloudflare で集計しています。くわしくは <a href="../privacy.html">プライバシーポリシー</a></p>
</main>
<footer><div class="r"><a href="../terms.html">利用条件</a><a href="../privacy.html">プライバシーポリシー</a><a href="../contact.html">お問い合わせ</a><a href="../about.html">このサイトについて</a><a href="../school.html">学校で使う前の確認</a><a href="../">トップへもどる</a><span>ひげだるま工房</span></div></footer>
{beacon}
</body></html>
'''
    open(f'files/{i}.html', 'w', encoding='utf-8').write(out)
    print(f'files/{i}.html')
