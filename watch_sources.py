"""原文が変わったかを調べる。PDF は指紋で、ウェブページは収録した日付の文言が残っているかで判断する。変わっていれば終了コード 1 を返し、データは直さない(人が二つの版を読んで changes.json に記録する)。"""
import concurrent.futures as cf, datetime, hashlib, html, json, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).parent; docs = json.loads((R / "data/documents.json").read_text()); items = json.loads((R / "data/milestones.json").read_text())
def get(url):
    r = subprocess.run(["curl", "-sL", "-m", "45", "-w", "\n%{http_code}", url], capture_output=True)
    return r.stdout[:-4], "" if r.returncode == 0 and r.stdout[-3:] == b"200" else f"curl {r.returncode} HTTP {r.stdout[-3:].decode()}"
def look(k, get=get):
    d = docs[k]; body, err = get(d["url"])
    if err: return k, "開けない", err
    if d["sha256"]:
        h = hashlib.sha256(body).hexdigest()
        if h == d["sha256"]: return k, "変わりなし", ""
        again, err = get(d["url"])  # 途中で切れたダウンロードを「変わった」に数えないよう、2 回続けて同じ新しい指紋のときだけ変わったとみなす
        h2 = hashlib.sha256(again).hexdigest()
        return (k, "変わった", h[:16]) if not err and h2 == h else (k, "変わりなし", "") if not err and h2 == d["sha256"] else (k, "開けない", err or "二回受け取った指紋が一致しない")
    t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", body.decode(errors="replace")))); miss = [i["stated"] for i in items if i["document"] == k and i["stated"] not in t]
    return k, "変わった" if miss else "変わりなし", ", ".join(miss)
k0 = next(k for k in docs if docs[k]["sha256"]); good = (R / "source" / f"{k0}.pdf").read_bytes()
for seq, want in (([(good, "")], "変わりなし"), ([(b"x", ""), (b"x", "")], "変わった"), ([(good[:99], ""), (good, "")], "変わりなし"), ([(good[:99], "curl 28")], "開けない"), ([(b"x", ""), (b"y", "")], "開けない")):
    it = iter(seq); assert look(k0, lambda u: next(it))[1] == want, want
with cf.ThreadPoolExecutor(6) as ex: out = list(ex.map(look, docs))
for o in out: print(*o)
bad = [o for o in out if o[1] != "変わりなし"]
runs = R / "data/checks.json"; old = json.loads(runs.read_text()) if runs.exists() else []
runs.write_text(json.dumps(([{"at": f"{datetime.datetime.now().astimezone():%Y-%m-%dT%H:%M%z}", "results": {o[0]: {"変わりなし": "same", "変わった": "changed", "開けない": "unreadable"}[o[1]] for o in out}}] + old)[:60], ensure_ascii=False, indent=1) + "\n")
with open(R / "watch.log", "a") as f: f.write(f"{datetime.datetime.now():%Y-%m-%d %H:%M} 文書 {len(out)} 変わりなし {len(out) - len(bad)} {' / '.join(' '.join(o) for o in bad)}\n")
sys.exit(bool(bad))
