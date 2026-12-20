# -*- coding: utf-8 -*-
"""BIO-PATHO DUEL カード相関図（A4縦1ページ）を生成する"""
import math, html

W, H = 2100, 2970
PAL = {
    "dis":  ("#fbeaec", "#c7858c", "#8d3d47"),   # 病害要因
    "def":  ("#e9f1fb", "#8aacd4", "#27496e"),   # 防御・受容体
    "sym":  ("#e9f5ec", "#86bf9b", "#1d5c38"),   # 共生微生物
    "met":  ("#fdf2e4", "#d7ae7c", "#7a5323"),   # 分泌物質
    "frm":  ("#f4f1e4", "#bfb389", "#5a5126"),   # 農家・肥料
    "spc":  ("#f3e9fb", "#b795d5", "#56327c"),   # 特殊
    "pla":  ("#edf6ee", "#7aab88", "#1d4d33"),   # 植物
    "idea": ("#eceff1", "#9aa6ad", "#38454d"),   # 概念・ゲージ
}
GREEN, RED, GRAY = "#2b7a4b", "#b0443c", "#7d8d84"
nodes, edges, zones, extras = {}, [], [], []


def node(key, x, y, label, kind="dis", sub="", w=None, h=None, fs=25):
    # 見出しと小さい説明文の、長いほうに合わせて箱の幅を決める
    lw = int(len(label) * fs * 1.04) + 34
    sw = int(len(sub) * 18 * 1.03) + 28 if sub else 0
    ww = w if w else max(190, lw, sw)
    hh = h if h else (86 if sub else 62)
    nodes[key] = dict(x=x, y=y, w=ww, h=hh, label=label, sub=sub, kind=kind, fs=fs)


def edge(a, b, kind="pos", label="", curve=0, both=False, dash=None):
    edges.append(dict(a=a, b=b, kind=kind, label=label, curve=curve, both=both, dash=dash))


def zone(x, y, w, h, title, color="#2b7a4b", fill="#fcfdfc"):
    zones.append(dict(x=x, y=y, w=w, h=h, title=title, color=color, fill=fill))


# ===================== ゾーン =====================
zone(50, 196, 2000, 560, "① ジグザグモデル：免疫と病原の攻防", "#2b7a4b")
zone(50, 776, 985, 560, "② 共生のネットワーク：リンと窒素", "#1d5c38")
zone(1065, 776, 985, 560, "③ クオラムセンシング：数がそろうと牙をむく", "#7a5323")
zone(50, 1356, 985, 520, "④ ホルモンの拮抗と細胞死", "#27496e")
zone(1065, 1356, 985, 520, "⑤ 侵入のしくみと薬剤耐性", "#56327c")
zone(50, 1896, 2000, 470, "⑥ 防除とその副作用（総合的病害虫管理の考え方）", "#5a5126")
zone(50, 2386, 2000, 400, "⑦ 宿主特異性：同じ菌でも、植物が違えば効かない", "#1d4d33")

# ===================== ① ジグザグ =====================
node("d005", 230, 330, "いもち病菌", "dis", "PAMP：キチン")
node("d001", 230, 530, "斑葉細菌病菌", "dis", "PAMP：flg22")
node("f002", 690, 330, "キチン受容体", "def", "PTI：影響を半分に")
node("f001", 690, 530, "FLS2受容体", "def", "PTI：影響を半分に")
node("m003", 1180, 330, "AVR-Pita", "met", "エフェクター")
node("m002", 1180, 530, "AvrPto", "met", "エフェクター")
node("r004", 1640, 330, "R遺伝子 Pi-ta", "def", "ETI：影響−4")
node("r003", 1640, 530, "R遺伝子 Pto", "def", "ETI：影響−4")
node("m004", 1640, 690, "エフェクター変異", "met", "認識を逃れる")
node("gm", 1905, 690, "GM導入", "spc", "どのエフェクターも認識")

edge("d005", "f002", "neu", "PAMPで見つかる")
edge("d001", "f001", "neu", "PAMPで見つかる")
edge("f002", "f001", "pos", "2つで防御+1", curve=-60, both=True)
edge("m003", "f002", "neg", "PTIを抑える")
edge("m002", "f001", "neg", "PTIを抑える")
edge("r004", "m003", "pos", "認識してETI")
edge("r003", "m002", "pos", "認識してETI")
edge("m004", "r004", "neg", "", curve=-30)
edge("m004", "r003", "neg", "認識を逃れる", curve=20)
edge("m003", "d005", "pos", "対象がいもち病菌なら+1", curve=120)
edge("m002", "d001", "pos", "対象が斑葉細菌病菌なら+1", curve=-120)
edge("gm", "r003", "pos", "", curve=-40)

# ===================== ② 共生 =====================
node("s001", 270, 920, "菌根菌", "sym", "リンを届ける")
node("s002", 760, 920, "リン酸可溶化菌", "sym", "固定リンを溶かす")
node("s003", 270, 1090, "根粒菌", "sym", "窒素固定")
node("fer3", 760, 1090, "マメ科緑肥", "frm", "すき込んで窒素補給")
node("s004", 270, 1255, "PGPB", "sym", "ISRで防御+2")
node("s005", 760, 1255, "捕食性細菌", "sym", "グラム陰性を食べる")

edge("s001", "s002", "pos", "回復2倍", both=True)
edge("s003", "fer3", "pos", "回復2倍", both=True)
edge("s005", "s004", "neg", "味方も食べる")

# ===================== ③ QS =====================
node("d002", 1260, 920, "青枯病菌", "dis", "高温多湿で強化")
node("d010", 1260, 1065, "もみ枯細菌病菌", "dis", "毒素を一斉生産")
node("d012", 1260, 1210, "軟腐病菌", "dis", "酵素を一斉分泌")
node("qs", 1640, 1000, "QSゲージ 6以上", "idea", "数がそろうと発動", w=330, fs=23)
node("m005", 1900, 870, "バイオフィルム", "met", "QS中は2倍", fs=22)
node("m001", 1900, 1035, "細胞壁分解酵素", "met", "QS中は2倍", fs=22)
node("s006", 1700, 1225, "QSクエンチング", "sym", "シグナルを分解", fs=22)

edge("d002", "qs", "neu", "")
edge("d010", "qs", "neu", "")
edge("d012", "qs", "neu", "")
edge("qs", "m005", "pos", "")
edge("qs", "m001", "pos", "強化")
edge("s006", "qs", "neg", "QSを下げる")
edge("m001", "d012", "pos", "+2", curve=-150)

# ===================== ④ ホルモン =====================
node("sa", 300, 1500, "SAシグナル", "def", "活物寄生性に効く")
node("ja", 790, 1500, "JA/ETシグナル", "def", "殺生性に効く")
node("bio", 300, 1660, "べと病菌・うどんこ病菌", "dis", "活物寄生性", fs=22)
node("nec", 790, 1660, "灰色かび病菌・軟腐病菌", "dis", "殺生性", fs=22)
node("hr", 300, 1810, "過敏感反応 HR", "def", "細胞ごと封じ込める")
node("tom", 790, 1810, "トマト（システミン）", "pla", "JA系が2倍", fs=22)

edge("sa", "ja", "neg", "片方を使うともう片方が半分", both=True)
edge("sa", "bio", "pos", "")
edge("ja", "nec", "pos", "")
edge("hr", "bio", "pos", "よく効く")
edge("hr", "nec", "neg", "逆効果", curve=-90)
edge("tom", "ja", "pos", "")
edge("s004", "ja", "pos", "ISR", curve=60)

# ===================== ⑤ 侵入 =====================
node("m006", 1560, 1480, "付着器", "met", "膨圧で表皮を破る")
node("d013", 1300, 1640, "炭疽病菌", "dis", "多犯性・イネ以外")
node("d005b", 1830, 1640, "いもち病菌", "dis", "イネの最重要病害")
node("spc1", 1300, 1780, "抗菌作用（トラップ）", "spc", "微生物を打ち消す", fs=22)
node("spc2", 1830, 1780, "耐性株", "spc", "打ち消されない")

edge("m006", "d013", "pos", "")
edge("m006", "d005b", "pos", "影響+2")
edge("spc2", "spc1", "neg", "無効化する")

# ===================== ⑥ 防除 =====================
node("frm1", 260, 2030, "輪作・深耕", "frm", "土壌病害を減らす")
node("frm3", 760, 2030, "土壌消毒", "frm", "土壌伝染性を一掃")
node("soil", 760, 2250, "菌根菌・PGPBなど", "sym", "有用微生物", fs=22)
node("frm2", 1330, 2030, "殺菌剤散布", "frm", "すべての病害に−3")
node("rain", 1330, 2250, "長雨", "idea", "薬剤が流される")
node("fer1", 1800, 2030, "窒素肥料", "frm", "HP+4／病害の影響+1")
node("fer2", 1780, 2250, "カルシウム資材", "frm", "細胞壁強化／根こぶ病に有効", fs=22)

edge("frm1", "frm3", "pos", "組み合わせると負担減")
edge("frm3", "soil", "neg", "有用菌も区別なく死ぬ")
edge("rain", "frm2", "neg", "効果が半分")

# ===================== ⑦ 宿主特異性 =====================
plants = [
    (290, "トマト", ["斑葉細菌病菌", "青枯病菌", "疫病菌"]),
    (680, "キャベツ", ["黒腐病菌", "根こぶ病菌", "軟腐病菌"]),
    (1070, "イネ", ["いもち病菌", "白葉枯病菌", "もみ枯細菌病菌"]),
    (1460, "ブドウ", ["べと病菌", "うどんこ病菌"]),
    (1830, "ジャガイモ", ["疫病菌", "軟腐病菌"]),
]
for i, (x, nm, dl) in enumerate(plants):
    node("p%d" % i, x, 2498, nm, "pla", fs=25, h=56)
    for j, d in enumerate(dl):
        key = "p%dd%d" % (i, j)
        node(key, x, 2562 + j * 54, d, "dis", fs=20, h=44)
        edge("p%d" % i, key, "neu", "")

# ===================== 書き出し =====================
def esc(t):
    return html.escape(t)


def rect_edge(n, tx, ty):
    """ノードの中心から (tx,ty) 方向へ、箱の境界との交点を返す"""
    cx, cy = n["x"], n["y"]
    dx, dy = tx - cx, ty - cy
    if dx == 0 and dy == 0:
        return cx, cy
    hw, hh = n["w"] / 2 + 6, n["h"] / 2 + 6
    sx = hw / abs(dx) if dx else 1e9
    sy = hh / abs(dy) if dy else 1e9
    s = min(sx, sy)
    return cx + dx * s, cy + dy * s


out = []
out.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">' % (W, H, W, H))
out.append('''<defs>
<marker id="ag" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
  <path d="M0,1 L11,6 L0,11 z" fill="%s"/></marker>
<marker id="ar" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
  <path d="M0,1 L11,6 L0,11 z" fill="%s"/></marker>
<marker id="an" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
  <path d="M0,1 L11,6 L0,11 z" fill="%s"/></marker>
</defs>''' % (GREEN, RED, GRAY))
out.append('<rect width="%d" height="%d" fill="#ffffff"/>' % (W, H))

# ---- ゾーンの枠 ----
for z in zones:
    out.append('<rect x="%d" y="%d" width="%d" height="%d" rx="18" fill="%s" stroke="%s" stroke-width="2.5" opacity="0.95"/>'
               % (z["x"], z["y"], z["w"], z["h"], z["fill"], z["color"]))
    tw = len(z["title"]) * 25 + 30
    out.append('<rect x="%d" y="%d" width="%d" height="46" rx="10" fill="%s"/>' % (z["x"] + 18, z["y"] - 23, tw, z["color"]))
    out.append('<text x="%d" y="%d" font-size="26" font-weight="700" fill="#ffffff">%s</text>'
               % (z["x"] + 33, z["y"] + 9, esc(z["title"])))

# ---- 線 ----
for e in edges:
    a, b = nodes[e["a"]], nodes[e["b"]]
    col = {"pos": GREEN, "neg": RED, "neu": GRAY}[e["kind"]]
    mk = {"pos": "ag", "neg": "ar", "neu": "an"}[e["kind"]]
    dash = e["dash"] or {"pos": "", "neg": "11 7", "neu": "4 7"}[e["kind"]]
    mx, my = (a["x"] + b["x"]) / 2, (a["y"] + b["y"]) / 2
    if e["curve"]:
        dx, dy = b["x"] - a["x"], b["y"] - a["y"]
        ln = math.hypot(dx, dy) or 1
        mx += -dy / ln * e["curve"]
        my += dx / ln * e["curve"]
    ax, ay = rect_edge(a, mx, my)
    bx, by = rect_edge(b, mx, my)
    d = "M%.1f,%.1f Q%.1f,%.1f %.1f,%.1f" % (ax, ay, mx, my, bx, by)
    out.append('<path d="%s" fill="none" stroke="%s" stroke-width="3" %s marker-end="url(#%s)" %s/>'
               % (d, col, ('stroke-dasharray="%s"' % dash) if dash else "", mk,
                  'marker-start="url(#%s)"' % mk if e["both"] else ""))
    if e["label"]:
        lx = (ax + 2 * mx + bx) / 4
        ly = (ay + 2 * my + by) / 4
        tw = len(e["label"]) * 19 + 16
        out.append('<rect x="%.1f" y="%.1f" width="%d" height="30" rx="7" fill="#ffffff" opacity="0.93"/>'
                   % (lx - tw / 2, ly - 22, tw))
        out.append('<text x="%.1f" y="%.1f" font-size="19" fill="%s" text-anchor="middle" font-weight="700">%s</text>'
                   % (lx, ly, col, esc(e["label"])))

# ---- ノード ----
for k, n in nodes.items():
    fill, stroke, tcol = PAL[n["kind"]]
    out.append('<rect x="%.1f" y="%.1f" width="%d" height="%d" rx="11" fill="%s" stroke="%s" stroke-width="2.4"/>'
               % (n["x"] - n["w"] / 2, n["y"] - n["h"] / 2, n["w"], n["h"], fill, stroke))
    if n["sub"]:
        out.append('<text x="%.1f" y="%.1f" font-size="%d" font-weight="700" fill="%s" text-anchor="middle">%s</text>'
                   % (n["x"], n["y"] - 6, n["fs"], tcol, esc(n["label"])))
        out.append('<text x="%.1f" y="%.1f" font-size="18" fill="%s" text-anchor="middle" opacity="0.85">%s</text>'
                   % (n["x"], n["y"] + 24, tcol, esc(n["sub"])))
    else:
        out.append('<text x="%.1f" y="%.1f" font-size="%d" font-weight="700" fill="%s" text-anchor="middle">%s</text>'
                   % (n["x"], n["y"] + 9, n["fs"], tcol, esc(n["label"])))

# ---- 見出しと凡例 ----
out.append('<text x="55" y="78" font-size="52" font-weight="900" fill="#1d4d33">BIO-PATHO DUEL　カード相関図</text>')
out.append('<text x="57" y="120" font-size="25" fill="#55685c">カードは単体で働くのではなく、たがいに強め合い、打ち消し合う。その網の目が、そのまま植物病理学のしくみになっている。</text>')
lg = [("強め合う・引き出す", GREEN, ""), ("打ち消す・弱める", RED, "11 7"), ("認識する・宿主である", GRAY, "4 7")]
lx = 1290
for i, (t, c, d) in enumerate(lg):
    y = 150 + i * 0
    x0 = lx + i * 260
    out.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="3.4" %s marker-end="url(#%s)"/>'
               % (x0, y, x0 + 52, y, c, ('stroke-dasharray="%s"' % d) if d else "", {GREEN: "ag", RED: "ar", GRAY: "an"}[c]))
    out.append('<text x="%d" y="%d" font-size="20" fill="#38454d">%s</text>' % (x0 + 60, y + 7, esc(t)))

# ---- ⑦の補足 ----
out.append('<text x="80" y="2452" font-size="21" fill="#1d4d33">矢印の先が、その植物に感染できる病害要因。宿主でない植物に出すと <tspan font-weight="700">非宿主抵抗性</tspan> がはたらき、影響が半分になる。</text>')
out.append('<rect x="80" y="2706" width="1940" height="64" rx="11" fill="#fdf5f6" stroke="#c7858c" stroke-width="2.4"/>')
out.append('<text x="108" y="2732" font-size="21" font-weight="700" fill="#8d3d47">宿主域の広い菌</text>')
out.append('<text x="108" y="2759" font-size="20" fill="#8d3d47">灰色かび病菌＝5種すべてが宿主／炭疽病菌＝イネ以外の4種が宿主。広く効くぶん、1体あたりの力は控えめに設定されている。</text>')
out.append('<text x="1105" y="1860" font-size="20" fill="#56327c">※ 殺菌剤（⑥）も、耐性株には効かない</text>')

out.append('<text x="1090" y="1305" font-size="20" fill="#7a5323">※ エンドのたびに、相手のスロットにいる自分の細菌の数だけQSが上がる。6以上で一斉に発動する。</text>')

# ---- フッター ----
out.append('<line x1="50" y1="2812" x2="2050" y2="2812" stroke="#c3d2c7" stroke-width="2"/>')
foot = [
    ("この図でわかること", "#1d4d33", 1),
    ("病気は「病原体・植物・環境」の三つがそろって初めて成立する。だから同じカードでも、相手の植物と天候が変われば結果が変わる。", "#38454d", 0),
    ("防御は一方通行ではない。PTIを抑えればエフェクター、それを見破るR遺伝子、さらに変異、と攻防が循環する（ジグザグモデル）。", "#38454d", 0),
    ("微生物は敵と味方に分かれない。捕食性細菌は病原菌も有用菌も食べ、土壌消毒は病原菌も菌根菌も殺す。強い手段ほど副作用がある。", "#38454d", 0),
]
yy = 2848
for t, c, b in foot:
    out.append('<text x="55" y="%d" font-size="%d" font-weight="%d" fill="%s">%s</text>'
               % (yy, 24 if b else 22, 900 if b else 400, c, esc(t)))
    yy += 32 if b else 30
out.append('<text x="2045" y="2940" font-size="20" fill="#7d8d84" text-anchor="end">BIO-PATHO DUEL v1.8.0　カード45種のうち主要な32種を掲載</text>')
out.append('</svg>')

svg = "\n".join(out)
open("/home/claude/map.svg", "w", encoding="utf-8").write(svg)
page = """<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><title>カード相関図</title>
<style>@page{size:A4 portrait;margin:0}*{margin:0;padding:0}
body{width:210mm;height:297mm;font-family:"Noto Sans CJK JP",sans-serif}
svg{width:210mm;height:297mm;display:block}</style></head><body>%s</body></html>""" % svg
open("/home/claude/map_a4.html", "w", encoding="utf-8").write(page)
print("ノード数", len(nodes), "／ 線", len(edges))
