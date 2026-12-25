"""data/*.json だけから Turtle、JSON-LD、CSV を作り、3 形式の内容が同じであることと SHACL を確認する。"""
import subprocess, re, csv, io, json, pathlib
from pyshacl import validate
from rdflib import Graph, Literal, Namespace, URIRef
from rdflib.compare import isomorphic
from rdflib.namespace import DCAT, VOID, DCTERMS, OWL, RDF, RDFS, SKOS, XSD

R = pathlib.Path(__file__).parent; BASE = json.loads((R / "config.json").read_text())["base"]; assert BASE.startswith("https://") and BASE.endswith("/"), BASE
TOKEN = "https://w3id.org/pqc-deadlines/"  # vocab/*.ttl に書かれたアドレス。読み込むときに BASE に置き換える
vocab = lambda n: (R / "vocab" / n).read_text().replace(TOKEN, BASE)
slug = lambda s: re.sub(r"[^A-Za-z0-9._@/-]+", "_", s.replace("/", "\0", 1).replace("/", "_").replace("\0", "/"))  # 名前のアドレスであり、静的ページのファイル名でもある
P, C, M, D, A, X, N, U, K = (Namespace(BASE + x) for x in ("ns#", "concept/", "m/", "doc/", "agency/", "change/", "name/", "use/", "condition/"))
S, WD, ORG = Namespace("https://schema.org/"), Namespace("http://www.wikidata.org/entity/"), Namespace("http://www.w3.org/ns/org#")
docs, items, concepts, agencies, changes, strengths, replacements, identifiers, oids, conditions, listings, releases, checks, terms, aliases = (json.loads((R / "data" / f"{n}.json").read_text()) for n in ("documents", "milestones", "concepts", "agencies", "changes", "strengths", "replacements", "identifiers", "oids", "conditions", "listings", "releases", "checks", "terms", "aliases"))
assert len({slug(f"{x['registry']}/{x['name']}").lower() for x in identifiers}) == len(identifiers), "アドレスが重なる名前がある"
PREC = {4: XSD.gYear, 7: XSD.gYearMonth, 10: XSD.date}
when = lambda v: Literal(v, datatype=PREC[len(v)])

def link(doc, page):
    d = docs[doc]; return URIRef(d["url"] + (f"#page={page + d['pageOffset']}" if page else ""))

def graph():
    g = Graph()
    for p, n in (("pqd", P), ("c", C), ("m", M), ("doc", D), ("agency", A), ("change", X), ("name", N), ("use", U), ("dcterms", DCTERMS), ("skos", SKOS), ("schema", S), ("wd", WD), ("org", ORG)): g.bind(p, n)
    def put(u, *po):
        for p, o in po:
            if o is not None: g.add((u, p, o))
    ds = URIRef(BASE); put(ds, (RDF.type, DCAT.Dataset), (RDF.type, VOID.Dataset), (DCTERMS.title, Literal("暗号の期限データ", "ja")), (DCTERMS.title, Literal("Crypto deadline data", "en")), (OWL.versionInfo, Literal(releases[0]["version"])), (DCTERMS.modified, when(releases[0]["date"])), (VOID.vocabulary, URIRef(BASE + "ns#")), (DCTERMS.license, URIRef(terms["license"])),
        *[(p, Literal(terms[k][l], l)) for p, k in ((DCTERMS.rights, "lic"), (DCTERMS.description, "keep")) for l in ("ja", "en")],
        *[(VOID.exampleResource, N[n]) for n in ("tls-groups/x25519", "tls-groups/X25519MLKEM768")], *[(VOID.dataDump, URIRef(f"{BASE}pqc-deadlines.{e}")) for e in ("ttl", "jsonld", "csv")])
    for s, cs in concepts.items():
        put(C[s], (RDF.type, SKOS.ConceptScheme))
        for k, (en, ja, *q) in cs.items():
            put(C[f"{s}/{k}"], (RDF.type, SKOS.Concept), (SKOS.inScheme, C[s]), (SKOS.prefLabel, Literal(en, "en")), (SKOS.prefLabel, Literal(ja, "ja")), (SKOS.broadMatch if k == "dh" else SKOS.exactMatch, WD[q[0]] if q else None))  # Wikidata の DH の項目は楕円曲線まで含む広い意味である
    for k, a in agencies.items():
        put(A[k], (RDF.type, ORG.FormalOrganization), (SKOS.prefLabel, Literal(a["en"], "en")), (SKOS.prefLabel, Literal(a["ja"], "ja")), (OWL.sameAs, a["wikidata"] and WD[a["wikidata"]]))
    put(C["parameter/curve25519"], (SKOS.closeMatch, WD["Q15702839"]))
    # 国立国会図書館の件名「公開鍵暗号方式」。Wikidata の Q201339 の P349 も同じ番号を指す
    NDL = URIRef("http://id.ndl.go.jp/auth/ndlsh/00966793"); put(NDL, (RDFS.label, Literal("公開鍵暗号方式", "ja")))
    for a in concepts["algorithm"]: put(C[f"algorithm/{a}"], (SKOS.broadMatch, NDL))
    for k, d in docs.items():
        assert d["agency"] in agencies, k
        put(D[k], (RDF.type, P.Document), (DCTERMS.subject, NDL), (DCTERMS.title, Literal(d["title"], {"JP": "ja", "KR": "ko"}.get(d["jurisdiction"], "en"))), (SKOS.prefLabel, Literal(d["titleJa"], "ja")), (SKOS.prefLabel, Literal(d["titleEn"], "en")), (P.caveat, d.get("caveat") and Literal(d["caveat"]["ja"], "ja")), (P.caveat, d.get("caveat") and Literal(d["caveat"]["en"], "en")), (DCTERMS.publisher, A[d["agency"]]), (S.version, Literal(d["edition"])), (DCTERMS.issued, when(d["issued"])), (S.url, URIRef(d["url"])),
            (P.jurisdiction, Literal(d["jurisdiction"])), (P.documentStatus, Literal(d["status"])), (P.checkedOn, when(d["checked"])), (P.sha256, d["sha256"] and Literal(d["sha256"])), (DCTERMS.replaces, d["replaces"] and D[d["replaces"]]))
    known = {f"{x['registry']}/{x['name']}" for x in identifiers}; ids = {i["id"] for i in items}; assert len(ids) == len(items), "同じ識別子が 2 回ある"
    for i in items:
        u = M[i["id"]]; assert i["document"] in docs and i["id"].startswith(i["document"] + "/"), i["id"]
        for k in ("action", "boundary", "force", "usage", "audience"):
            assert i[k] in concepts[k], (i["id"], k, i[k]); put(u, (P[k], C[f"{k}/{i[k]}"]))
        for a in i["algorithms"]:
            assert a in concepts["algorithm"], (i["id"], a); put(u, (P.algorithm, C[f"algorithm/{a}"]))
        for n in i.get("names", []): assert n in known, (i["id"], n)
        put(u, *[(P.protocolName, N[slug(n)]) for n in i.get("names", [])], *[(P.parameter, C[f"parameter/{x}"]) for x in i.get("parameters", [])], (P.minKeyBits, i.get("minKeyBits") and Literal(i["minKeyBits"])), (P.maxKeyBits, i.get("maxKeyBits") and Literal(i["maxKeyBits"])))
        put(u, *[(P.condition, K[c]) for c in i.get("conditions", [])])
        put(u, (RDF.type, P.Milestone), (P.document, D[i["document"]]), (P.locator, Literal(i["locator"])), (P.page, i["page"] and Literal(i["page"])), (S.url, link(i["document"], i["page"])), (P.when, when(i["when"])), (P.whenStart, i["whenStart"] and when(i["whenStart"])),
            (P.year, when(i["when"][:4])), (P.derivedFrom, i["derivedFrom"] and Literal(i["derivedFrom"], "en")), (P.dateAsStated, Literal(i["stated"])), (P.minStrength, i["minStrength"] and Literal(i["minStrength"])), (P.maxStrength, i["maxStrength"] and Literal(i["maxStrength"])),
            (DCTERMS.description, Literal(i["note"], "en")), (DCTERMS.description, Literal(i["noteJa"], "ja")))
    by = {i["id"]: i for i in items}
    for x in changes:
        u = X[x["id"]]; a, b, k = x["from"], x["to"], x["kind"]
        assert k in concepts["changeKind"] and {x["fromDocument"], x["toDocument"]} <= set(docs), x["id"]
        assert all(by[i]["document"] == x["fromDocument"] for i in a) and all(by[i]["document"] == x["toDocument"] for i in b), x["id"]
        assert (not a) == (k == "added") and (not b) == (k == "dropped"), f"{x['id']}: added には旧項目が、dropped には新項目があってはならない"
        if k == "moved": assert {by[i]["when"] for i in a} != {by[i]["when"] for i in b}, f"{x['id']}: 日付が同じなのに moved"
        put(u, (RDF.type, P.Change), (P.kind, C[f"changeKind/{k}"]), (P.fromDocument, D[x["fromDocument"]]), (P.toDocument, D[x["toDocument"]]), (P.evidence, Literal(x["evidence"], "en")), (DCTERMS.description, Literal(x["note"], "en")), (DCTERMS.description, Literal(x["noteJa"], "ja")), *[(P["from"], M[i]) for i in a], *[(P.to, M[i]) for i in b])
    for x in strengths:  # 文書が「名前 → 強度」を定めた表。強度だけで書かれた期限に名前を対応づける橋渡しになる
        for k, nm in x["names"].items():
            par = C[f"parameter/{k}"]
            put(par, (RDF.type, SKOS.Concept), (SKOS.inScheme, C["parameter"]), (SKOS.prefLabel, Literal(nm)))
            put(D[f"{x['document']}/strength/{k}"], (RDF.type, P.StrengthAssignment), (P.document, D[x["document"]]), (P.parameter, par), *[(P.algorithm, C[f"algorithm/{a}"]) for a in x["algorithms"][k]], (P.nameInDocument, Literal(nm)), (P.bits, Literal(x["bits"])), (P.locator, Literal(x["locator"])), (S.url, link(x["document"], x["page"])))
    for x in replacements:
        put(D[f"{x['document']}/replacement/{x['algorithm']}"], (RDF.type, P.Replacement), (P.document, D[x["document"]]), (P.usage, C[f"usage/{x['usage']}"]), (P.algorithm, C[f"algorithm/{x['algorithm']}"]), (P.standard, URIRef(x["standardUrl"])), (RDFS.label, Literal(x["standard"])), (P.locator, Literal(x["locator"])), (S.url, link(x["document"], x["page"])))
    def add_use(use, alg, par):
        u = U["/".join(filter(None, (use, alg, par)))]
        put(u, (RDF.type, P.Use), (P.usage, C[f"usage/{use}"]), (P.algorithm, C[f"algorithm/{alg}"]), (P.parameter, par and C[f"parameter/{par}"]))
        if par and par.startswith(("rsa-", "ff-")): put(C[f"parameter/{par}"], (P.keyBits, Literal(int(par.split("-")[1]))))
        if par and (C[f"parameter/{par}"], SKOS.prefLabel, None) not in g: put(C[f"parameter/{par}"], (RDF.type, SKOS.Concept), (SKOS.inScheme, C["parameter"]), (SKOS.prefLabel, Literal(par)))
        return u
    for k, c in conditions.items():
        put(K[k], (RDF.type, P.Condition), (P.document, D[c["document"]]), (P.printedPage, Literal(c["page"])), (S.url, URIRef(f"{docs[c['document']]['url']}#page={c['page'] + (docs[c['document']].get('pageOffset') or 0)}")), (DCTERMS.description, Literal(c["en"], "en")), (DCTERMS.description, Literal(c["ja"], "ja")))
    for x in identifiers:
        n = N[slug(f"{x['registry']}/{x['name']}")]
        put(n, (RDF.type, P.ProtocolName), (RDFS.label, Literal(x["name"])), (P.registry, Literal(x["registryTitle"])), (P.registeredValue, x["value"] and Literal(x["value"])), (P.reference, x["reference"] and Literal(x["reference"])), (P.registryRecommended, x["recommended"] and Literal(x["recommended"])), (S.url, URIRef(x["url"])), *[(P.otherAlgorithm, Literal(o)) for o in x["other"]], *[(P.hash, Literal(o)) for o in x["hash"]], *[(P.cipher, Literal(o)) for o in x["cipher"]])
        for use, alg, par in x["uses"]:
            u = add_use(use, alg, par); put(n, (P.use, u))
    for x in aliases:  # OpenSSL の名前。何を根拠に対応づけたかを名前ごとに残す
        n = N[slug(x["registered"])]; assert x["registered"] in known, x["name"]
        put(URIRef(f"{BASE}openssl/{slug(x['name'])}"), (RDF.type, P.Alias), (RDFS.label, Literal(x["name"])), (P.usedBy, Literal("OpenSSL")), (P.protocolName, n), (P.evidence, Literal(x["en"], "en")), (P.evidence, Literal(x["ja"], "ja")), (S.url, URIRef(x["url"])))
        put(n, (SKOS.altLabel, Literal(x["name"])))
    for size in ("rsa-2048", "rsa-3072", "rsa-4096"): add_use("key-establishment", "rsa", size)
    # 証明書から読み取る鍵。名前の登録簿にはこの大きさの名前がない
    for alg, pars in {"rsa": ["rsa-2048", "rsa-3072", "rsa-4096"], "ecdsa": ["p-224", "p-256", "p-384", "p-521", "secp256k1"], "eddsa": ["edwards25519", "edwards448"], "ml-dsa": [None], "slh-dsa": [None]}.items():
        for par in pars: add_use("signature", alg, par)
    for x in listings:  # 期限なしで「推奨」「使用可」のように書かれたもの。名前、ハッシュ、アルゴリズム、組み合わせのいずれか 1 つを指す
        assert x["id"].startswith(x["document"] + "/") and x["action"] in concepts["action"] and sum(k in x for k in ("names", "hash", "algorithm", "combines", "other")) == 1 and set(x.get("names", [])) <= known, x["id"]
        put(D[f"{x['document']}/listing/{x['id'].split('/')[1]}"], (RDF.type, P.Listing), (P.document, D[x["document"]]), (P.locator, Literal(x["locator"])), (S.url, link(x["document"], x["page"])), (P.action, C[f"action/{x['action']}"]), (DCTERMS.description, Literal(x["en"], "en")), (DCTERMS.description, Literal(x["ja"], "ja")),
            (P.when, "when" in x and when(x["when"]) or None), (P.boundary, "when" in x and C[f"boundary/{x['boundary']}"] or None), (P.hash, "hash" in x and Literal(x["hash"]) or None), (P.otherAlgorithm, "other" in x and Literal(x["other"]) or None), (P.algorithm, "algorithm" in x and C[f"algorithm/{x['algorithm']}"] or None), (P.combines, "combines" in x and C[f"algorithm/{x['combines']}"] or None),
            *[(P.protocolName, N[slug(n)]) for n in x.get("names", [])], *[(P.condition, K[c]) for c in x["conditions"]])
    for s in ("algorithm", "parameter"):
        for k, v in oids[s].items(): put(C[f"{s}/{k}"], *[(P.oid, Literal(o)) for o in v])
    g.parse(data=vocab("pqd.ttl"), format="turtle")  # w3id.org は ns# もこのファイルへ転送するので、語彙の定義も一緒に入れる
    undefined = {x for t in g for x in t if x.startswith(P) and (x, RDF.type, None) not in g}; assert not undefined, f"定義のない語彙 {undefined}"
    return g

COLS = "uri jurisdiction agency document edition status locator action usage algorithms min_strength max_strength audience force boundary when when_start derived_from date_as_stated changed_in source_url".split()
def rows(g):
    q = """SELECT ?m ?j ?pl ?t ?ed ?s ?l ?a ?u (GROUP_CONCAT(DISTINCT ?ax; separator=" ") AS ?algs) ?lo ?hi ?au ?f ?b ?w ?ws ?df ?ds (GROUP_CONCAT(DISTINCT ?cx; separator=" ") AS ?chg) ?src WHERE {
      ?m a pqd:Milestone ; pqd:document ?d ; pqd:locator ?l ; pqd:action ?a ; pqd:usage ?u ; pqd:audience ?au ; pqd:force ?f ; pqd:boundary ?b ; pqd:when ?w ; pqd:dateAsStated ?ds .
      ?d pqd:jurisdiction ?j ; dcterms:title ?t ; schema:version ?ed ; pqd:documentStatus ?s ; schema:url ?src ; dcterms:publisher/skos:prefLabel ?pl . FILTER(LANG(?pl) = "en")
      OPTIONAL { ?m pqd:algorithm/skos:prefLabel ?an FILTER(LANG(?an) = "en") } BIND(COALESCE(?an, "") AS ?ax) OPTIONAL { ?m pqd:minStrength ?lo } OPTIONAL { ?m pqd:maxStrength ?hi } OPTIONAL { ?m pqd:whenStart ?ws } OPTIONAL { ?m pqd:derivedFrom ?df } OPTIONAL { ?cf pqd:from|pqd:to ?m } BIND(COALESCE(STR(?cf), "") AS ?cx)
    } GROUP BY ?m ?j ?pl ?t ?ed ?s ?l ?a ?u ?lo ?hi ?au ?f ?b ?w ?ws ?df ?ds ?src ORDER BY ?m"""
    return [["" if v is None else str(v).rsplit("/", 1)[-1] if str(v).startswith(str(C)) else str(v) for v in r] for r in g.query(q)]

if __name__ == "__main__":
    g = graph(); o = R / "out"; o.mkdir(exist_ok=True)
    g.serialize(o / "pqc-deadlines.ttl", "turtle"); 
    # rdflib の JSON-LD は実行のたびに順序が変わるので、並べ替えて書き出す。同じデータから同じファイルができないと、作り直した人が比較できない
    tidy = lambda v: {k: tidy(x) for k, x in sorted(v.items())} if isinstance(v, dict) else sorted(map(tidy, v), key=lambda x: json.dumps(x, sort_keys=True)) if isinstance(v, list) else v
    ld = g.serialize(format="json-ld", auto_compact=True); assert '"@list"' not in ld, "順序のあるリストは並べ替えてはならない"; (o / "pqc-deadlines.jsonld").write_text(json.dumps(tidy(json.loads(ld)), ensure_ascii=False, indent=1) + "\n")
    r = rows(g); w = io.StringIO(); csv.writer(w).writerows([COLS] + r); (o / "pqc-deadlines.csv").write_text(w.getvalue(), newline="")
    # CSV の中には利用条件を書く欄がないので、W3C CSVW のメタデータファイルを添える
    (o / "pqc-deadlines.csv-metadata.json").write_text(json.dumps({"@context": "http://www.w3.org/ns/csvw", "url": "pqc-deadlines.csv", "dc:license": {"@id": terms["license"]}, "dc:rights": [{"@value": v, "@language": l} for l, v in terms["lic"].items()], "dc:description": [{"@value": v, "@language": l} for l, v in terms["keep"].items()], "tableSchema": {"columns": [{"name": c, "titles": c} for c in COLS], "primaryKey": "uri"}}, ensure_ascii=False, indent=1) + "\n")
    t, j = Graph().parse(o / "pqc-deadlines.ttl"), Graph().parse(o / "pqc-deadlines.jsonld")
    assert isomorphic(t, j) and isomorphic(t, g), "Turtle と JSON-LD の内容が違う"
    with open(o / "pqc-deadlines.csv", newline="") as f: back = list(csv.reader(f))
    assert len(r) == len(items) and back[1:] == rows(j), "CSV が RDF と違う"
    (o / "pqd.ttl").write_text(vocab("pqd.ttl")); Graph().parse(o / "pqd.ttl")
    shapes = Graph().parse(data=vocab("shapes.ttl"), format="turtle"); ok, _, txt = validate(g, shacl_graph=shapes); assert ok, txt
    for p in (P.locator, P.when, P.document):  # 規則が実際に不備をはじくか
        bad = graph(); bad.remove((M[items[0]["id"]], p, None)); assert not validate(bad, shacl_graph=shapes)[0], f"{p} が欠けても通ってしまう"
    bad = graph(); bad.remove((D["eccg-acm-3.0/listing/tls-hybrid"], P.locator, None)); assert not validate(bad, shacl_graph=shapes)[0], "ページのない記載が通ってしまう"
    bad = graph(); bad.remove((next(bad.subjects(RDF.type, P.Alias)), P.evidence, None)); assert not validate(bad, shacl_graph=shapes)[0], "根拠のない名前の対応が通ってしまう"
    if changes: bad = graph(); bad.remove((X[changes[0]["id"]], P.evidence, None)); assert not validate(bad, shacl_graph=shapes)[0], "根拠のない変化が通ってしまう"
    # 画面用のデータは、すべての検査に通った後にだけ置き換える
    (R / "site/wikidata.json").write_bytes((R / "data/wikidata.json").read_bytes())
    for f in ("ttl", "jsonld", "csv", "csv-metadata.json"): (R / "site" / f"pqc-deadlines.{f}").write_bytes((o / f"pqc-deadlines.{f}").read_bytes())
    n = lambda k: len({docs[x["toDocument"]]["jurisdiction"] for x in changes}) if k else len(changes)
    print(f"合格 期限 {len(items)}件、記載 {len(listings)}件、名前 {len(identifiers)}件、OpenSSL での名前 {len({x['name'] for x in aliases})}件、文書 {len(docs)}点、トリプル {len(g)}、動いた期限 {n(0)}件({n(1)} の国と地域)")
    subprocess.run(["node", "--no-warnings", R / "prerender.mjs"], check=True)
