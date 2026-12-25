"""スクリプトを実行しない読み手が受け取る文字とリンクを調べる。"""
import html, json, pathlib, re, subprocess, sys, urllib.parse as U
R = pathlib.Path(__file__).parent.parent; S = R / "site"; bad = []
text = lambda p: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[\s\S]*?</\1>", "", p.read_text()))))
t = text(S / "index.html")
for w in ("基準では2040年まで。でも、政府の移行目標は2035年です。", "日本", "アメリカ", "EU", "イギリス", "韓国", "少なくとも2033年まで", "p. 31", "p. 40", "版が変わって、期限も変わりました", "2035年から2031年に早めました"):
    if w not in t: bad.append(f"最初の画面に '{w}' がない")
if "https://www.digital.go.jp" not in (S / "index.html").read_text(): bad.append("最初の画面に原文へのリンクがない")
T = (S / "app.js").read_text().split("const T = {")[1].split("\nconst ")[0]
for l in T.split("\n  en: {"):
    K = re.findall(r'(?:^|[,{\s])"?([\w-]+)"?: "', re.sub(r': "[^"]*"', ': "', l)); D = {k for k in K if K.count(k) > 1}
    if len(K) < 40 or D: bad.append(f"文言のキーが重複 {D} ({len(K)}件)")
if "名前の一覧" not in t or "<h1>名前の一覧</h1>" not in (S / "names.html").read_text(): bad.append("名前の一覧のリンクの文言が違う")
TERMS = json.loads((R / "data/terms.json").read_text()); squash = lambda s: re.sub(r"\s+", " ", s)
for f in ("index.html", "names.html", "record.html", "name/tls-groups/x25519.html", "pqc-deadlines.ttl", "pqc-deadlines.jsonld", "pqc-deadlines.csv-metadata.json", "app.js"):
    q = squash((S / f).read_text().replace('\\"', '"'))
    for k in ("lic", "keep"):
        if TERMS[k]["ja"] not in q: bad.append(f"{f}: 利用条件の文言({k})がないか違う")
        if f.endswith((".ttl", "json", ".jsonld", ".js")) and TERMS[k]["en"] not in q: bad.append(f"{f}: 英語の文言({k})がないか違う")
    if "creativecommons.org/licenses/by/4.0" not in q and f != "app.js": bad.append(f"{f}: CC BY 4.0 の URL がない")
names = json.loads((R / "data/identifiers.json").read_text()); ttl = (S / "pqc-deadlines.ttl").read_text()
P = sorted((S / "name").rglob("*.html"))
if len(P) != len(names): bad.append(f"名前 {len(names)}件に対してページ {len(P)}件")
seen = 0
rec = text(S / "record.html"); docs = json.loads((R / "data/documents.json").read_text()); last = json.loads((R / "data/checks.json").read_text())[0]
if set(last["results"]) != set(docs): bad.append("最新の点検がすべての文書を見ていない")
for d in docs.values():
    if d["titleJa"] not in rec: bad.append(f"記録ページにない文書 {d['titleJa']}")
for p in [S / "index.html", S / "names.html", S / "record.html", *P]:
    h = p.read_text()
    if p.parent != S and "公開鍵暗号" not in h and "期限" not in text(p): bad.append(f"答えが空のページ {p}")
    for u in re.findall(r'(?:href|src|action)="([^"]+)"', h):
        u = html.unescape(u)
        if u.startswith(("http", "#")): continue
        q = (p.parent / U.unquote(u.split("?")[0].split("#")[0])).resolve(); seen += 1
        if q.is_dir(): q = q / "index.html"
        if not q.exists(): bad.append(f"リンク切れ {p.relative_to(S)} → {u}")
# 原文の表を PDF から直接読み、名前がそのまま載っている項目と、その名前のページの最初の文が食い違わないかを調べる。data/*.json は経由しない
def listed():
    t = subprocess.run(["pdftotext", "-layout", "-f", "40", "-l", "40", R / "source/eccg-acm-3.0.pdf", "-"], capture_output=True, text=True, check=True).stdout; out = {}
    for m in re.finditer(r"^\s*0x[0-9A-F]{4}(?: - 0x[0-9A-F]{4})?\s+(.+?)\s+(R|A(?:\[(\d{4})\])?)(?:\s+\d+-\w+)?\s*$", t, re.M):
        for part in re.split(r",\s+", m[1]):
            g = re.fullmatch(r"(.*)<(.+)>(.*)", part)
            for n in ([g[1] + x + g[3] for x in g[2].split(",")] if g else [part]): out[n] = m[2][0], m[3]
    return out
TAB = listed(); seen_tab = 0
def clash(n, s, y, page):
    """表の等級とページが食い違う点"""
    lead = html.unescape(re.search(r'<p class="lead">([^<]*)', page)[1]); main = html.unescape(re.sub(r"<details[\s\S]*?</details>|<[^>]+>", " ", page.split('<section id="ans"')[1].split("</section>")[0])); e = []
    if s == "R" and ("「推奨」" not in lead or "利用不可" in main.replace("利用不可のものでもよい", "")): e.append(f"{n}: 表は R なのに最初の文が '{lead}'")
    if s == "R" and re.search("少なくとも2033年|年まで|条件つきで可", main): e.append(f"{n}: 表は R なのに展開された画面に期限がある")
    if s == "A" and ("推奨" in lead or "移行先" in lead or "条件つきで可" not in main): e.append(f"{n}: 表は A なのに '{lead}'")
    if s == "A" and (f"{y}年末まで" not in lead if y else "少なくとも2033年まで" not in main): e.append(f"{n}: 表の期限がページにない")
    return e
by = {}
for x in names: by.setdefault(x["name"].lower(), []).append(x)
for n, (s, y) in TAB.items():
    hit = [x for x in by.get(n.lower(), []) if x["registry"].startswith("tls-")]
    if len(hit) != 1: bad.append(f"表の {n} がデータに {len(hit)}件"); continue
    q = (S / "name" / hit[0]["registry"] / (hit[0]["name"] + ".html")).read_text(); bad += clash(n, s, y, q); seen_tab += 1
    if not clash(n, "A" if s == "R" else "R", None, q): bad.append(f"{n}: 等級を逆にしても通ってしまう")
if len(TAB) != 28: bad.append(f"表から {len(TAB)}件を読み取った(28件のはず)")
# 扱わない部分を最初の文のすぐ下で明示しているか、組み合わせ型は旧方式の期限が折りたたまれているか
for x in names:
    q = (S / "name" / x["registry"] / (re.sub(r"[^A-Za-z0-9._@-]+", "_", x["name"].replace("/", "_")) + ".html")).read_text(); a = q.split('<section id="ans"')[1]
    if "SHA-1" in x["hash"] and x["uses"] and not re.search(r'<p class="lead">[^<]*</p><p class="cav">[^<]*SHA-1[^<]*非推奨', a): bad.append(f"{x['name']}: SHA-1 を最初の文の下で明示していない")
    if re.search(r"mlkem|mldsa|kyber|sntrup", x["name"], re.I) and re.search(r"x25519|x448|nistp|secp|sm2|ed25519|p384", x["name"], re.I):
        if "組み合わせ" not in a.split("</p>")[0] and "移行先" not in a.split("</p>")[0]: bad.append(f"{x['name']}: 組み合わせ型の最初の文ではない")
        if "<svg" in re.sub(r"<details[\s\S]*?</details>", "", a): bad.append(f"{x['name']}: 旧方式の期限が展開されている")
    if "読み込んでいます" in q: bad.append(f"{x['name']}: 読み込み中の表示が残っている")
print(f"原文の表と照合した名前 {seen_tab}、文字 {len(t)}、名前のページ {len(P)}、内側のリンク {seen}:", f"失敗 {len(bad)} {bad[:5]}" if bad else "合格"); sys.exit(bool(bad))
