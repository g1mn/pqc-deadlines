"""原文を source/ に取得する。すでにあるファイルはそのままにし、PDF は記録した指紋と違えば保存しない(原文が変わったので watch_sources.py で確認する)。--iana を付けると IANA の表 8 件を、--wikidata を付けると最初の画面に出す製品一覧を取り直す。"""
import concurrent.futures as cf, csv, datetime, hashlib, io, json, pathlib, subprocess, sys, urllib.parse
R = pathlib.Path(__file__).parent; S = R / "source"; bad = 0
def get(url, *more):
    r = subprocess.run(["curl", "-sfL", "-m", "120", "--retry", "2", *more, url], capture_output=True); return r.stdout if r.returncode == 0 else b""  # 途中で切れたファイルを「指紋が違う」に数えない
docs = {S / f"{k}{'.pdf' if d['sha256'] else '.html'}": d for k, d in json.loads((R / "data/documents.json").read_text()).items()}
with cf.ThreadPoolExecutor(6) as ex: got = dict(zip(docs, ex.map(lambda f: None if f.exists() else get(docs[f]["url"]), docs)))
for f, d in docs.items():
    b = got[f]
    if b is None: print("ある", f.name); continue
    ok = bool(b) and d["sha256"] in (None, hashlib.sha256(b).hexdigest())
    if ok: f.write_bytes(b)
    print("保存" if ok else "指紋が違う" if b else "開けない", f.name, "" if ok else d["url"]); bad += not ok
if "--iana" in sys.argv:
    for p in "tls-parameters/tls-parameters-4 tls-parameters/tls-parameters-8 ssh-parameters/ssh-parameters-16 ssh-parameters/ssh-parameters-19 jose/web-signature-encryption-algorithms jose/web-key-elliptic-curve cose/algorithms cose/elliptic-curves".split():
        b = get(f"https://www.iana.org/assignments/{p}.csv"); f = S / "iana" / f"{p.split('/')[1]}.csv"
        if b.count(b"\n") > 5: print("同じ" if f.exists() and f.read_bytes() == b else "新しい", f.name); f.write_bytes(b)
        else: print("開けない", f.name); bad += 1
if "--wikidata" in sys.argv:
    ids = " ".join("wd:" + v[2] for v in json.loads((R / "data/concepts.json").read_text())["algorithm"].values() if len(v) > 2)
    q = f"SELECT ?s ?a ?n ?ja ?en WHERE {{ VALUES ?a {{ {ids} }} ?s wdt:P2283 ?a ; wikibase:sitelinks ?n . OPTIONAL {{ ?s rdfs:label ?ja FILTER(LANG(?ja) = 'ja') }} OPTIONAL {{ ?s rdfs:label ?en FILTER(LANG(?en) = 'en') }} }} ORDER BY DESC(?n) ?s ?a"
    items = {}
    for x in csv.DictReader(io.StringIO(get("https://query.wikidata.org/sparql?query=" + urllib.parse.quote(q), "-H", "Accept: text/csv").decode())):
        if x["ja"] or x["en"]: items.setdefault(x["s"], {"id": x["s"], "articles": int(x["n"]), "ja": x["ja"] or x["en"], "en": x["en"] or x["ja"], "uses": []})["uses"].append(x["a"])
    if items: (R / "data/wikidata.json").write_text(json.dumps({"at": datetime.date.today().isoformat(), "items": list(items.values())}, ensure_ascii=False, indent=1) + "\n"); print("保存 wikidata.json", len(items))
    else: print("開けない wikidata"); bad += 1
sys.exit(bool(bad))
