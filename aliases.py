"""OpenSSL の名前を IANA の登録名に対応づける。名前が似ているだけでは対応づけない。暗号スイートは両方に記された番号で、それ以外は OID と RFC の表で対応づける。
source/openssl の 2 ファイルは `openssl ciphers -V -stdname 'ALL:COMPLEMENTOFALL:@SECLEVEL=0'` と `openssl list -objects` の出力である。"""
import csv, json, pathlib, re
R = pathlib.Path(__file__).parent; OS = "https://docs.openssl.org/4.1/man1/openssl-ciphers/"; RFC = "https://www.rfc-editor.org/rfc/"
known = {f"{x['registry']}/{x['name']}" for x in json.loads((R / "data/identifiers.json").read_text())}
iana = {r[0]: r[1] for r in list(csv.reader(open(R / "source/iana/tls-parameters-4.csv")))[1:]}
oid = {}
for l in (R / "source/openssl/objects.txt").read_text().splitlines():
    if m := re.fullmatch(r"(\S+) = (?:(\S+), )?([\d.]+)", l): oid.setdefault(m[3], []).extend(n for n in m.groups()[:2] if n)
out = []
def add(name, target, en, ja, url):
    assert target in known, target; out.append(dict(name=name, registered=target, en=en, ja=ja, url=url))
for l in (R / "source/openssl/ciphers.txt").read_text().splitlines():
    v, std, n = re.match(r"\s*(0x..,0x..) - (\S+)\s+- (\S+)", l).groups(); assert iana[v] == std, (v, std, iana.get(v))
    if n != std: add(n, f"tls-cipher-suites/{std}", f"both carry the number {v}", f"どちらにも番号 {v} が付いています", OS)
SIG = "1.2.840.113549.1.1.", "1.2.840.10045.4.3."
# ES256 などは JOSE では曲線まで定めるが、証明書の署名 OID は曲線を定めない。そのため曲線を定めない COSE の名前に対応づける
for o, t, where, wja, url in [(SIG[0] + "5", "cose-algorithms/RS1", "RFC 8017, A.2.4", "RFC 8017 付録A.2.4", RFC + "rfc8017.html#appendix-A.2.4"), *[(SIG[0] + n, f"jose-algorithms/RS{h}", "RFC 7518, A.1", "RFC 7518 付録A.1", RFC + "rfc7518.html#appendix-A.1") for n, h in (("11", 256), ("12", 384), ("13", 512))],
                              *[(SIG[1] + n, f"cose-algorithms/ES{h}", "RFC 5758, 3.2", "RFC 5758 3.2節", RFC + "rfc5758.html#section-3.2") for n, h in (("2", 256), ("3", 384), ("4", 512))]]:
    for n in oid[o]: add(n, t, f"identifier {o}, {where}", f"識別子 {o}、{wja}", url)
assert "prime256v1" in oid["1.2.840.10045.3.1.7"]
add("prime256v1", "jose-curves/P-256", "RFC 8422, Appendix A, Table 4", "RFC 8422 付録A の表4", RFC + "rfc8422.html#appendix-A")
names = [x["name"].lower() for x in out]; low = {k.split("/", 1)[1].lower() for k in known}
assert not low & set(names), low & set(names)  # 登録名と同じ文字列なら登録名を優先する
G = {}
for x in out: G.setdefault(x["name"], []).append(x["registered"])
for n, want in {"ECDHE-RSA-AES128-GCM-SHA256": ["tls-cipher-suites/TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256"], "AES128-SHA": ["tls-cipher-suites/TLS_RSA_WITH_AES_128_CBC_SHA"], "sha256WithRSAEncryption": ["jose-algorithms/RS256"], "RSA-SHA1": ["cose-algorithms/RS1"], "ecdsa-with-SHA384": ["cose-algorithms/ES384"]}.items(): assert G[n] == want, (n, G.get(n))
(R / "data/aliases.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
print(len(G), "OpenSSL での名前 →", len({x["registered"] for x in out}), "登録名")
