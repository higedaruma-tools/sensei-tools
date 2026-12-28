"""校務の引き継ぎ書(分掌1つの1年分)。ダミーデータのみ。
使い方: python3 templates-src/make_templates4.py  → templates/ に書き出す
"""
from openpyxl import Workbook
from openpyxl.styles import Alignment
from openpyxl.worksheet.pagebreak import Break

from make_templates import OUT, put, head, box, widths, howto, BOLD, TITLE

MONTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3]
ROWS = 2  # 1か月の行数
TOP = Alignment(wrap_text=True, vertical="top")
MID = Alignment(horizontal="center", vertical="center")

# 架空の「図書の係」。人は役目で書き、氏名は書かない
EXAMPLE = {
    4: [("図書室の利用の決まりを配る", "始業式の前", "各学級の担任", "共有フォルダ/図書/4月", "冊数と期限を今年の分に直す"),
        ("図書委員の当番表を作る", "委員会の前", "図書委員", "共有フォルダ/図書/当番", "")],
    5: [("新しい本の希望を集める", "連休の後", "各教科の担当", "共有フォルダ/図書/購入", "締切は2週間後にする")],
    6: [("購入する本を決める", "6月の初め", "司書・事務室", "共有フォルダ/図書/購入", "予算の残りを事務室に聞く")],
    7: [("夏休みの貸出を知らせる", "7月の初め", "各学級の担任", "共有フォルダ/図書/お知らせ", "返す日を必ず書く")],
    9: [("読書週間の計画を作る", "9月の中ごろ", "教務の担当", "共有フォルダ/図書/読書週間", "行事と重ならない週を選ぶ")],
    11: [("読書週間を行う", "11月の初め", "図書委員・担任", "共有フォルダ/図書/読書週間", "")],
    2: [("返っていない本を確かめる", "2月の初め", "各学級の担任", "図書の貸出システム", "一覧は担任にだけ渡す")],
    3: [("蔵書の点検をする", "春休みの前", "司書", "共有フォルダ/図書/点検", "人手がいるので早めに頼む")],
}
NOTES = [
    ("今年困ったこと", "返却の呼びかけが学級ごとに違い、返っていない本が増えた。"),
    ("来年変えるとよいこと", "返却の週を年間予定に入れて、全学級で同じ日に呼びかける。"),
    ("3月末の時点で終わっていないこと", "寄贈された本の登録(箱は図書準備室の棚)。"),
]


def sheet(wb, title, example):
    ws = wb.create_sheet(title)
    put(ws, "A1", "校務の引き継ぎ書" + ("(記入例)" if example else ""), TITLE)
    ws.merge_cells("A1:F1")
    ws.row_dimensions[1].height = 24
    info = [("A2", "分掌の名前", "B2", "図書の係(架空)"), ("D2", "年度", "E2", "○年度"),
            ("A3", "書いた人の役目", "B3", "今年の担当"), ("D3", "書いた日", "E3", "3月○日")]
    for a, label, b, v in info:
        put(ws, a, label, BOLD)
        ws[b] = v if example else None
    for r in (2, 3):
        ws.merge_cells(f"B{r}:C{r}")
        ws.merge_cells(f"E{r}:F{r}")
        box(ws, f"A{r}:F{r}")
        ws.row_dimensions[r].height = 22

    head(ws, 5, ["月", "やること", "始める時期", "相手", "ファイルの置き場所", "注意点"])
    r = 6
    for m in MONTHS:
        rows = EXAMPLE.get(m, []) if example else []
        for i in range(ROWS):
            if i < len(rows):
                for col, v in zip("BCDEF", rows[i]):
                    ws[f"{col}{r + i}"] = v
            for col in "BCDEF":
                ws[f"{col}{r + i}"].alignment = TOP
            ws.row_dimensions[r + i].height = 27
        ws[f"A{r}"] = f"{m}月"
        ws.merge_cells(f"A{r}:A{r + ROWS - 1}")
        ws[f"A{r}"].alignment = MID
        r += ROWS
    box(ws, f"A5:F{r - 1}")

    r += 1
    for label, text in NOTES:
        put(ws, f"A{r}", label, BOLD)
        ws.merge_cells(f"A{r}:F{r}")
        ws.row_dimensions[r].height = 18
        ws.merge_cells(f"A{r + 1}:F{r + 1}")
        ws[f"A{r + 1}"] = text if example else None
        ws[f"A{r + 1}"].alignment = TOP
        box(ws, f"A{r + 1}:F{r + 1}")
        ws.row_dimensions[r + 1].height = 34
        r += 2

    ws.row_breaks.append(Break(id=5 + 6 * ROWS))  # 4〜9月と10〜3月で分ける
    widths(ws, [16, 30, 14, 16, 26, 30])
    ws.freeze_panes = "A6"
    ws.print_title_rows = "5:5"
    ws.print_area = f"A1:F{r - 1}"
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.orientation = "landscape"
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_margins.left = ws.page_margins.right = 0.4
    ws.page_margins.top = ws.page_margins.bottom = 0.5


def handover_book():
    wb = Workbook()
    wb.remove(wb.active)
    sheet(wb, "引き継ぎ書", False)
    sheet(wb, "記入例", True)
    howto(wb, [
        "校務の引き継ぎ書の使い方",
        "1. 「引き継ぎ書」のシートに、分掌の名前と年度を書きます。書き方は「記入例」のシートを見てください。",
        "2. 4月から3月まで、やること・始める時期・相手・ファイルの置き場所・注意点を書きます(1か月に2つまで)。",
        "3. 下の3つの欄に、困ったこと・変えるとよいこと・終わっていないことを書きます。",
        "4. 印刷は A4 の横向きで2枚です。共有フォルダに置き、次の担当者が毎年直して使います。",
        "※ 生徒の氏名などの個人情報は書かないでください。パスワードは書かず、「誰に聞くか」だけを書きます。",
        "※ 学校で引き継ぎの様式が決まっているときは、その様式を使ってください。",
    ])
    wb.save(OUT / "校務の引き継ぎ書.xlsx")


if __name__ == "__main__":
    handover_book()
    print("書き出し: 校務の引き継ぎ書.xlsx")
