"""記録した印刷ページに日付の表記とアルゴリズム名が実際にあるか、取得したファイルが記録した指紋と一致するかを調べる。source/<文書 id>.pdf がなければ失敗とする。"""
import hashlib, html, json, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).parent
docs, items, strengths, replacements = (json.loads((R / "data" / f"{n}.json").read_text()) for n in ("documents", "milestones", "strengths", "replacements"))
flat = lambda s: re.sub(r"\s+", "", s).lower()
NAMES = {"dh": ["finite field", "ff-dlog"], "ecdh": ["elliptic curve"]}  # 表の表記がこちらの識別子と違うもの

def pages(k):
    """印刷ページ番号 → 本文。ページ番号は各ページの最初か最後の行に単独である数字。documents.json に pageOffset があれば、PDF の通し番号から引く。"""
    t = subprocess.run(["pdftotext", "-layout", R / "source" / f"{k}.pdf", "-"], capture_output=True, text=True, check=True).stdout.split("\f"); out = {}
    for i, p in enumerate(t, 1):
        L = [l.strip() for l in p.split("\n") if l.strip()]
        if not L: continue
        off = docs[k].get("pageOffset"); n = i - off if off is not None else next((int(m[1]) for l in (L[-1], L[0]) if (m := re.fullmatch(r"[-‐–\s]*(\d{1,3})[-‐–\s]*", l))), None)
        if n: out.setdefault(n, p)
    return out

def problems(i, pg):
    p = pg.get(i["page"]); bad = []
    if p is None: return ["ページがない"]
    if flat(i["stated"]) not in flat(pg.get(i.get("statedPage", i["page"]), "")): bad.append(f"'{i['stated']}' がない")
    if i["algorithms"] and not any(flat(n) in flat(p) for a in i["algorithms"] for n in NAMES.get(a, [a])): bad.append(f"{i['algorithms']} がない")
    return bad + [f"'{w}' がない" for w in i.get("mustContain", []) if flat(w) not in flat(p)]

def htmltext(f): return html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[\s\S]*?</\1>", "", f.read_text(errors="replace"))))

fail = 0; P = {}
for k, d in docs.items():
    if d["sha256"] is None:  # ウェブページはヘッダー部分が常に変わるので、指紋の代わりに文言が残っているかだけを見る
        P[k] = {None: htmltext(R / "source" / f"{k}.html")}; continue
    f = R / "source" / f"{k}.pdf"
    if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest() != d["sha256"]: print("✗", k, "ファイルがないか、指紋が違う"); fail += 1; continue
    P[k] = pages(k)
for i in items:
    b = problems(i, P.get(i["document"], {}))
    if b: print("✗", i["id"], i["locator"], b); fail += 1
for n, x in enumerate(strengths + replacements):
    want = list(x["names"].values()) + [str(x["bits"])] if "names" in x else [x["mustContain"]]
    if any(flat(w) not in flat(P[x["document"]].get(x["page"], "")) for w in want): print("✗", x["document"], x["locator"], want); fail += 1
conditions = json.loads((R / "data/conditions.json").read_text())
for k, c in conditions.items():
    if flat(c["mustContain"]) not in flat(P[c["document"]].get(c["page"], "")): print("✗ 条件", k); fail += 1
listings = json.loads((R / "data/listings.json").read_text()); one = lambda s: re.sub(r"\s+", " ", s)
for x in listings:
    for w in x["mustContain"]:
        if one(w) not in one(P[x["document"]].get(x["page"], "")): print("✗ 記載", x["id"], w); fail += 1
for i in items + listings:
    for k in i.get("conditions", []):
        if conditions[k]["document"] != i["document"]: print("✗ 別の文書の条件", i["id"], k); fail += 1
    if i["action"] == "allow-limited" and not i.get("conditions"): print("✗ 条件のない条件付き", i["id"]); fail += 1
for k, d in docs.items():
    c = d.get("caveat")
    if c and flat(c["mustContain"]) not in flat(P[k].get(c["page"], "")): print("✗ 注意書き", k); fail += 1
if items and not fail:  # 検査が実際に検出できるか: ページをずらし、日付を変えて試す
    i = items[0]; assert problems({**i, "stated": "after 2099"}, P[i["document"]]) and problems({**i, "page": 1}, P[i["document"]]), "誤った値が通ってしまう"
print("ページの照合", f"失敗 {fail}件" if fail else f"合格 期限 {len(items)}件、記載 {len(listings)}件、強度 {len(strengths)}件、代わりの標準 {len(replacements)}件"); sys.exit(bool(fail))
