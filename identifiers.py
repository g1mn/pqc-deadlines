"""IANA 登録簿の名前を使われ方(用途、アルゴリズム、曲線・鍵の大きさ)に変換する。名前と説明から読み取れるものだけを対応づけ、読み取れないものは other に残す。"""
import csv, json, pathlib, re
R = pathlib.Path(__file__).parent; KE, SG = "key-establishment", "signature"
CURVE = {"secp256r1": "p-256", "nistp256": "p-256", "p-256": "p-256", "secp384r1": "p-384", "nistp384": "p-384", "p-384": "p-384", "secp521r1": "p-521", "nistp521": "p-521", "p-521": "p-521", "secp224r1": "p-224",
         "x25519": "curve25519", "curve25519": "curve25519", "x448": "curve448", "curve448": "curve448", "ed25519": "edwards25519", "ed448": "edwards448"}
CURVE |= {f"sect{n}{k}1": f"{b}-{n}" for n in (233, 283, 409, 571) for k, b in (("k", "k"), ("r", "b"))}  # SP 800-56A Rev. 3 付録 D の名前対応表
curve = lambda s: next((v for k, v in CURVE.items() if k in s.lower()), None)
pq = lambda s: [(u, a, None) for p, u, a in ((r"ml-?kem", KE, "ml-kem"), (r"ml-?dsa", SG, "ml-dsa"), (r"slh-?dsa", SG, "slh-dsa")) if re.search(p, s, re.I)]
other = lambda s: [x for x in ("Kyber", "sntrup", "GOST", "SM2", "KRB5", "SRP", "ECCPWD", "ecmqv", "Walnut", "HSS-LMS", "PSK") if x.lower() in s.lower()]

def parts(reg, n, d):
    """期限を扱わない部分: (ハッシュ、共通鍵暗号)"""
    sha = lambda s: [f"SHA-{a}" for a in re.findall(r"sha-?(?:2-)?(1|224|256|384|512)(?!\d)", s, re.I)]
    if reg == "tls-cipher-suites":
        t = (n.split("_WITH_")[1] if "_WITH_" in n else n[4:]).split("_"); h = {"SHA": "SHA-1", "SHA256": "SHA-256", "SHA384": "SHA-384", "SHA512": "SHA-512", "MD5": "MD5", "SM3": "SM3"}.get(t[-1])
        return [h] if h else [], ["_".join(t[:-1] if h else t)]
    if reg.startswith("ssh"):
        # 名前になくても SHA-1 を使うと定められたもの: RFC 4253 6.6節、RFC 6187
        return (["SHA-1"] if re.fullmatch(r"(x509v3-)?ssh-(rsa|dss)", n) else sha(n) or (["SHA-2"] if "sha2" in n else [])), []
    if reg.endswith("curves") or reg == "tls-groups": return [], []
    s = n + " " + d; h = sha(s) or [f"SHA-{a}" for a in re.findall(r"HKDF-(256|512)", n)] or (["SHA-1"] if n == "RSA-OAEP" else [])  # RFC 7518 4.3節: 既定値は SHA-1
    return h, re.findall(r"A\d{3}KW|AES-\d{3}-GCM|ChaCha20Poly1305", n if "KW" in n else s)

def suite(n, d):
    k = n.split("_WITH_")[0].replace("_EXPORT", "") if "_WITH_" in n else ""
    if not k: return []
    p = k.split("_")[1:]; u = []
    if p[0] in ("ECDHE", "ECDH"): u.append((KE, "ecdh", None))
    if p[0] in ("DHE", "DH") or k.startswith("TLS_PSK_DHE"): u.append((KE, "dh", None))
    if p[0] == "RSA": u.append((KE, "rsa", None))
    if p[0] in ("ECDHE", "DHE", "SRP") and p[-1] in ("RSA", "ECDSA", "DSS"): u.append((SG, {"RSA": "rsa", "ECDSA": "ecdsa", "DSS": "dsa"}[p[-1]], None))
    return u
def group(n, d):
    if re.match(r"(Unassigned|Reserved|arbitrary)", n): return None
    if n.startswith("ffdhe"): return [(KE, "dh", "ff-" + n[5:])]
    u = pq(n); c = curve(n)
    if re.match(r"(sect|secp|brainpool)", n) and not u: return [(KE, "ecdh", c or n.lower().removesuffix("tls13"))]
    return ([(KE, "ecdh", c)] if c else []) + u
def jose(n, d):
    if n == "none": return None
    if re.match(r"(RS|PS)\d", n): return [(SG, "rsa", None)]
    if n.startswith("RSA"): return [(KE, "rsa", None)]
    if n in ("ES256", "ES384", "ES512"): return [(SG, "ecdsa", {"ES256": "p-256", "ES384": "p-384", "ES512": "p-521"}[n])]
    if n == "ES256K": return [(SG, "ecdsa", "secp256k1")]
    if n.startswith("ECDH"): return [(KE, "ecdh", None)]
    if n.startswith("HPKE"): assert curve(d), (n, d); return [(KE, "ecdh", curve(d))]
    if n.startswith("Ed"): return [(SG, "eddsa", curve(n))]
    return pq(n)
def cose(n, d):
    if re.match(r"(Unassigned|Reserved|IV-)", n): return None
    if n.startswith(("ES", "ESP", "ESB")) and n[-1].isdigit(): return [(SG, "ecdsa", {"ESP256": "p-256", "ESP384": "p-384", "ESP512": "p-521"}.get(n))]
    if n.startswith("RSAES"): return [(KE, "rsa", None)]
    return jose(n, d)
def kex(n, d):
    if n.startswith("ext-info") or n == "gss-": return None
    m = re.search(r"group(\d+)", n)
    if "sha2-*" in n: return [(KE, "ecdh", None)]
    if n.startswith("rsa"): return [(KE, "rsa", "rsa-" + n[3:7])]
    if m or "gex" in n or "group-exchange" in n: return [(KE, "dh", {"14": "ff-2048", "15": "ff-3072", "16": "ff-4096", "17": "ff-6144", "18": "ff-8192"}.get(m and m[1]))]
    return ([(KE, "ecdh", curve(n))] if curve(n) else []) + pq(n)
def hostkey(n, d):
    if n == "null": return None
    u = pq(n)
    if "rsa" in n: u.append((SG, "rsa", "rsa-2048" if "rsa2048" in n else None))
    if "dss" in n: u.append((SG, "dsa", None))
    if "ecdsa" in n or n.endswith("-p384"): u.append((SG, "ecdsa", curve(n) or ("p-384" if n.endswith("-p384") else None)))
    if re.search(r"ed(25519|448)", n): u.append((SG, "eddsa", curve(n)))
    return u
def curves(n, d):
    if re.match(r"(Unassigned|Reserved)", n): return None
    c = curve(n)
    return [(SG, "eddsa", c)] if n.startswith("Ed") else [(KE, "ecdh", c)] if n.startswith("X") else [(KE, "ecdh", c or n.lower()), (SG, "ecdsa", c or n.lower())]

A = "https://www.iana.org/assignments/"
T = [("tls-parameters-4.csv", "tls-cipher-suites", "TLS Cipher Suites", 1, 0, None, 4, 3, suite, "tls-parameters/tls-parameters.xhtml#tls-parameters-4"),
     ("tls-parameters-8.csv", "tls-groups", "TLS Supported Groups", 1, 0, None, 4, 3, group, "tls-parameters/tls-parameters.xhtml#tls-parameters-8"),
     ("ssh-parameters-16.csv", "ssh-kex", "SSH Key Exchange Method Names", 0, None, None, 1, 3, kex, "ssh-parameters/ssh-parameters.xhtml#ssh-parameters-16"),
     ("ssh-parameters-19.csv", "ssh-public-keys", "SSH Public Key Algorithm Names", 0, None, None, 2, None, hostkey, "ssh-parameters/ssh-parameters.xhtml#ssh-parameters-19"),
     ("web-signature-encryption-algorithms.csv", "jose-algorithms", "JOSE Algorithms", 0, None, 1, 5, 3, jose, "jose/jose.xhtml#web-signature-encryption-algorithms"),
     ("web-key-elliptic-curve.csv", "jose-curves", "JOSE Web Key Elliptic Curve", 0, None, None, 4, None, curves, "jose/jose.xhtml#web-key-elliptic-curve"),
     ("algorithms.csv", "cose-algorithms", "COSE Algorithms", 0, 1, 2, 5, 6, cose, "cose/cose.xhtml#algorithms"),
     ("elliptic-curves.csv", "cose-curves", "COSE Elliptic Curves", 0, 1, None, 5, 6, curves, "cose/cose.xhtml#elliptic-curves")]
out = []
for f, reg, title, n, v, d, ref, rec, fn, url in T:
    for row in list(csv.reader(open(R / "source/iana" / f)))[1:]:
        name = row[n].strip()
        if f == "tls-parameters-4.csv" and (not name.startswith("TLS_") or name.endswith("SCSV")): continue
        uses = fn(name, row[d] if d is not None else "")
        if uses is None: continue
        out.append(dict(registry=reg, registryTitle=title, name=name, value=row[v].strip() if v is not None else None, reference=row[ref].strip(), recommended=row[rec].strip() if rec is not None else None,
                        uses=[list(u) for u in dict.fromkeys(uses)], other=other(name), hash=sorted(set(parts(reg, name, row[d] if d is not None else "")[0])), cipher=sorted(set(parts(reg, name, row[d] if d is not None else "")[1])), url=A + url))
g = {(x["registry"], x["name"]): x["uses"] for x in out}
for (r, n), want in {("tls-cipher-suites", "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256"): [[KE, "ecdh", None], [SG, "rsa", None]], ("tls-cipher-suites", "TLS_RSA_WITH_AES_128_CBC_SHA"): [[KE, "rsa", None]], ("tls-cipher-suites", "TLS_ECDH_anon_WITH_AES_128_CBC_SHA"): [[KE, "ecdh", None]],
    ("tls-cipher-suites", "TLS_DHE_PSK_WITH_AES_128_CBC_SHA"): [[KE, "dh", None]], ("tls-cipher-suites", "TLS_AES_128_GCM_SHA256"): [], ("tls-cipher-suites", "TLS_PSK_WITH_AES_128_GCM_SHA256"): [], ("tls-groups", "X25519MLKEM768"): [[KE, "ecdh", "curve25519"], [KE, "ml-kem", None]], ("jose-algorithms", "ES256"): [[SG, "ecdsa", "p-256"]],
    ("cose-algorithms", "ES256"): [[SG, "ecdsa", None]], ("ssh-kex", "diffie-hellman-group14-sha256"): [[KE, "dh", "ff-2048"]], ("ssh-kex", "diffie-hellman-group1-sha1"): [[KE, "dh", None]], ("ssh-public-keys", "ssh-mldsa87-p384"): [[SG, "ml-dsa", None], [SG, "ecdsa", "p-384"]], ("ssh-public-keys", "ssh-ed25519"): [[SG, "eddsa", "edwards25519"]]}.items():
    assert g[r, n] == want, (r, n, g[r, n])
(R / "data/identifiers.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
if __name__ == "__main__":
    print(len(out), "件の名前、公開鍵の用途があるもの", sum(bool(x["uses"]) for x in out)); print("用途なし:", ", ".join(x["name"] for x in out if not x["uses"] and x["registry"] not in ("tls-cipher-suites",)))
    print("登録簿:", {t[1]: sum(x["registry"] == t[1] for x in out) for t in T})
