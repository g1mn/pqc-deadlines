import init, { Store, namedNode } from "./lib/web.js";
const $ = (s) => document.querySelector(s), esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const T = {
  ja: { comma: "、", who: "量子コンピューターに備えて暗号を入れ替える人のための、公式文書の期限データです。", ex: "例:", exWeb: "ウェブサイトの証明書(見本)", exSsh: "SSH の鍵", exRsa: "RSA 2048ビット", swipe: "図は横に動かせます。", gap: "移行を終える目標は、国によって{n}年ちがいます。", gapNote: "各国のいちばん早い目標", yearOf: "{y}年", prod: "製品からもたどれます", prodOf: "この方式を使う製品", prodAll: "すべての製品を表で見る", prodNote: "製品がどの方式を使うかは、{d} に取り出した Wikidata の記載です。期限は方式についてのもので、製品を名指しした決まりではありません。",
    lic: "このデータは CC BY 4.0 で使えます。出典に「暗号の期限データ」と書いてください。この条件は私たちが作ったデータだけに当てはまります。引用した原文の文書の権利は、各機関にあります。", keep: "応募後1年間は管理を続け、原文を毎週自動で点検します。", record: "原文の点検と変更の記録", csv: "(期限のみ)", list: "名前の一覧", page: "この名前のページ", site: "暗号の期限データ", theme: "明暗", lang: "English", h1: "この暗号、いつまで使える？", label: "設定やログで見た暗号の名前", go: "調べる", load: "データを読み込んでいます…", none: "このデータには、まだない名前です。", rest: "{n}件のうち{k}件を表示しています。残りの{m}件は", restEnd: "で探せます。", part: "「{n}」を含む登録名", ossl: "「{n}」は OpenSSL での名前です。IANA の登録名は {r} です({b})。", osslOn: "OpenSSL での名前", basis: "根拠", nosize: "このデータは {n} {b}ビットを分けて扱っていません。下は、大きさを決めない {n} の答えです。", pick: "この中から選んでください。", JP: "日本", US: "アメリカ", EU: "EU", UK: "イギリス", KR: "韓国",
    until: "年まで", after: "年の後", from: "年から", by: "年まで", target: "年が目標", "at-least": "年まで", direct: "原文の表に、この名前がそのまま載っています", param: "原文に、この曲線の名前があります", named: "原文に「{f}」の名前があります", family: "原文は「{f}」全般についての記載で、{n} の名前はありません", strength: "原文は強度での記載です。同じ文書が「{n}」を {b} ビットと定めています({l})", all: "原文は公開鍵暗号全体についての記載です",
    src: "原文", chg: "版が変わって、期限も変わりました", rep: "移行先として書かれている方式", mix: "下の期限は、組み合わせのうち従来の方式の部分についての記載です。", old: "従来の方式の部分だけの期限を見る", lst: "推奨、許可、非推奨の記載", combo: "原文は組み合わせ全般についての記載で、{n} の名前はありません", hashIs: "{n} に含まれる {h} についての記載です", parts: "この名前には、{x} も含まれます。下の期限には、その分が入っていません。", bad: "NIST の文書では、SHA-1 はすでに非推奨です。", leadRO: "{c} の認証用の表が、この方式({o})を「推奨」としています。", pHash: "ハッシュ関数 ", pCipher: "共通鍵暗号 ", and: "、",
    leadR: "{c} の認証用の表が、この名前を「推奨」としています。", leadHR: "移行先です。{c} の認証用の表が、この名前を「推奨」としています。", leadH: "移行先になる組み合わせです。従来の方式と {p} を合わせています。", leadX: "NIST の標準ではない {o} との組み合わせです。移行先として書いた文書は、このデータにありません。", leadO: "この名前の方式({o})は、まだこのデータで対応づけていません。", leadLA: "{c} の認証用の表では、条件つきで、少なくとも{y}年まで使えます。", leadU: "{c} の認証では{y}年末までです。",
    leadA: "基準では{a}年まで。でも、政府の移行目標は{b}年です。", leadB: "基準では{a}年までに移行を終えます。政府の移行目標は{b}年です。", leadC: "鍵の大きさで年が変わります。政府の移行目標は{b}年です。", leadP: "耐量子計算機暗号です。移行先として書かれています。", kGoal: "移行を終える時期", kOk: "利用可", kCond: "条件つきで可(条件は下の各文書に記載)", cond: "条件", kWarn: "非推奨、または移行を終える期間", kStop: "利用不可", leadD: "政府の移行目標は{b}年です。強度の基準の表には、この大きさがありません。", cs: "証明書で調べる", cp: "証明書(PEM または DER)を選ぶか貼り付けてください。このブラウザの中だけで読み、どこにも送りません。", cbad: "証明書として読めませんでした。PEM か DER の証明書を選んでください。", ct: "証明書の鍵: {k}", ci: "発行者の署名: {s}。証明書の有効期限: {e}。", leadN: "この名前だけでは、公開鍵暗号の方式は決まりません。", tls13: "TLS 1.3 では、鍵共有の方式は別の設定で決まります。たとえば次の名前を調べてください。", nouse: "このデータが扱うのは公開鍵暗号の期限だけです。", near: "似た名前", which: "同じ名前が、登録簿によって違う意味で使われています。", ifsize: "{n} なら({b}ビット)", rec: "登録簿の推奨欄", sqh: "データに直接聞く", sqp: "上の答えも、この問い合わせで出しています。書き換えて、このブラウザの中で実行できます。", run: "実行", rows: "件", note: "公式文書に書かれていることだけを示します。基準に合っているかどうかの判定ではありません。入力した名前はブラウザの外に送りません。", dl: "データ:", eg1: "上の答え", eg2: "2035年までの期限", eg3: "版の間で変わった期限", eg4: "製品から期限をたどる(Wikidata に聞く)", out: "Wikidata の「使用するもの」とつなぐと、Signal プロトコルやビットコインから、使われている方式の期限までたどれます。Wikidata には決まった質問だけを送り、入力した名前は送りません。Wikidata の記載には、署名と鍵共有のどちらに使うかの区別がありません。", asking: "Wikidata に聞いています…", outbad: "Wikidata から答えが返りませんでした。しばらくしてから、もう一度押してください。", tl: "期限の年表", force: "位置づけ", aud: "対象" },
  en: { comma: ", ", who: "If you are replacing cryptography before quantum computers arrive, check here what official documents say about how long you can keep it, and open the exact page.", ex: "Try:", exWeb: "A website certificate (sample)", exSsh: "An SSH key", exRsa: "RSA 2048-bit", swipe: "Swipe the chart sideways to see the rest.", gap: "Migration goals differ by {n} years between countries.", gapNote: "The earliest goal in each country", yearOf: "{y}", prod: "You can also start from a product", prodOf: "Products that use this method", prodAll: "See every product in a table", prodNote: "Which method a product uses comes from Wikidata, read on {d}. The dates are about the method. No document here sets a rule for the product itself.",
    lic: "You may use this data under CC BY 4.0. Please credit “Crypto deadline data”. This covers only the data we made. Rights in the source documents we cite stay with each agency.", keep: "We will maintain it for one year after the contest entry and check the source documents automatically every week.", record: "Source checks and change record (in Japanese)", csv: "(deadlines only)", list: "List of names", page: "Page for this name", site: "Crypto deadline data", theme: "Light/dark", lang: "日本語", h1: "How long can I use this cryptography?", label: "A cryptography name from your settings or logs", go: "Look up", load: "Loading the data…", none: "This name is not in the data yet.", pick: "Pick one of these.", JP: "Japan", US: "United States", EU: "EU", UK: "UK", KR: "Korea",
    until: "until ", after: "after ", from: "from ", by: "by ", target: "goal ", "at-least": "at least until ", direct: "The document lists this very name", param: "The document names this curve", named: "The document names {f}", family: "The document speaks of {f} in general and does not name {n}", strength: "The document states this by strength. It rates “{n}” at {b} bits ({l})", all: "The document speaks of public-key cryptography as a whole",
    src: "Source", chg: "A new edition changed the deadline", rep: "Named as the replacement", mix: "The dates below are about the classical part of the combination.", old: "Show the deadlines of the classical part alone", lst: "Recommended, allowed or deprecated", combo: "The document speaks of combinations in general and does not name {n}", hashIs: "This is about {h}, which is part of {n}", parts: "This name also contains {x}. The dates below do not cover that part.", bad: " NIST already treats SHA-1 as deprecated.", leadRO: "The {c} certification list rates this method ({o}) as recommended.", pHash: "the hash function ", pCipher: "the cipher ", and: " and ",
    leadR: "The {c} certification list rates this very name as recommended.", leadHR: "This is where to move to. The {c} certification list rates this very name as recommended.", leadH: "This combination is a place to move to. It joins a classical method with {p}.", leadX: "This combines a classical method with {o}, which is not a NIST standard. No document in this data names it as a place to move to.", leadO: "We have not mapped the method in this name ({o}) yet.", leadLA: "The {c} certification list allows it, with conditions, at least until {y}.", leadU: "{c} certification accepts it until the end of {y}.",
    leadA: "Japan's standard says until {a}. The Japanese government's goal is {b}.", leadB: "Japan's standard says to finish moving off by {a}. The Japanese government's goal is {b}.", leadC: "The year depends on the key size. The Japanese government's goal is {b}.", leadP: "This is post-quantum cryptography. It is named as a replacement.", kGoal: "Finish migrating by", kOk: "Allowed", kCond: "Allowed with conditions (listed under each document)", cond: "Condition", kWarn: "Deprecated, or time to finish migrating", kStop: "Not allowed", leadD: "The Japanese government's goal is {b}. The strength table does not list this size.", cs: "Look up a certificate", cp: "Choose or paste a certificate (PEM or DER). It is read inside this browser and sent nowhere.", cbad: "This could not be read as a certificate. Choose a PEM or DER certificate.", ct: "Certificate key: {k}", ci: "Issuer signature: {s}. Certificate expires: {e}.", leadN: "This name alone does not fix a public-key method.", tls13: "In TLS 1.3 the key exchange is set elsewhere. Try one of these names.", nouse: "This data only covers deadlines for public-key cryptography.", near: "Similar names", rest: "Showing {k} of {n}. The other {m} are in the", restEnd: ".", part: "Registered names that contain “{n}”", ossl: "“{n}” is the OpenSSL name. The name registered with IANA is {r} ({b}).", osslOn: "In OpenSSL", basis: "Evidence", nosize: "This data does not treat {n} at {b} bits separately. Below is the answer for {n} without a size.", which: "Registries use this name with different meanings.", ifsize: "With {n} ({b} bits)", rec: "Registry's recommended column", sqh: "Ask the data yourself", sqp: "The answer above comes from this query. Edit it and run it inside this browser.", run: "Run", rows: "rows", note: "This page only repeats what official documents say. It does not judge compliance. The name you type never leaves your browser.", dl: "Data:", eg1: "The answer above", eg2: "Deadlines up to 2035", eg3: "Deadlines that changed", eg4: "From a product to its deadlines (asks Wikidata)", out: "Joined with Wikidata's “uses” property, the data leads from the Signal Protocol or Bitcoin to the deadlines of the algorithms they use. Wikidata receives one fixed question and never the name you typed. Wikidata does not say whether a product uses a method for signatures or for key exchange.", asking: "Asking Wikidata…", outbad: "Wikidata did not answer. Try again in a while.", tl: "Timeline of deadlines", force: "Status", aud: "Applies to" } };
const TH = {"ja": {"product": "製品", "method": "方式", "country": "国", "when": "期限", "text": "内容", "url": "原文", "to": "新しい版", "evidence": "根拠", "m": "記載", "basis": "根拠の種類", "start": "始まり", "boundary": "期限の種類", "action": "扱い", "force": "位置づけ", "audience": "対象", "locator": "原文の場所", "doc": "文書の ID", "title": "文書", "caveat": "注意", "alg": "方式の ID", "algName": "方式", "use": "用途の ID", "useName": "用途", "mu": "原文の用途の ID", "par": "鍵の種類の ID", "inDoc": "原文での名前", "bits": "強度(ビット)", "bitsAt": "強度の場所", "act": "扱いの ID", "name": "名前", "l": "記載", "r": "根拠の順", "from": "前の版"}, "en": {"product": "Product", "method": "Method", "country": "Country", "when": "Date", "text": "What it says", "url": "Source", "to": "New edition", "evidence": "Evidence", "m": "Record", "basis": "Kind of evidence", "start": "Starts", "boundary": "Kind of date", "action": "Status", "force": "Weight", "audience": "Applies to", "locator": "Place in source", "doc": "Document ID", "title": "Document", "caveat": "Note", "alg": "Method ID", "algName": "Method", "use": "Use ID", "useName": "Use", "mu": "Use ID in source", "par": "Key type ID", "inDoc": "Name in source", "bits": "Strength (bits)", "bitsAt": "Place of strength", "act": "Status ID", "name": "Name", "l": "Record", "r": "Evidence order", "from": "Old edition"}};
const say = (k, o = {}) => T[lang][k].replace(/\{(\w)\}/g, (_, x) => o[x]);
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ja", store, PFX, cur = document.documentElement.dataset.name || "X25519";
const root = () => document.documentElement.dataset.root || "", path = (uri) => root() + uri.slice(BASE.length) + ".html" + (lang === "en" ? "?lang=en" : "");
const run = (q) => store.query(PFX + q), rows = (q) => run(q).map((b) => Object.fromEntries([...b].map(([k, v]) => [k, v.value])));
const lit = (s) => JSON.stringify(s);

const Q = (name, pick) => `# ${name}
SELECT DISTINCT ?m ?basis ?country ?when ?start ?boundary ?action ?force ?audience ?text ?locator ?url ?doc ?title ?caveat ?alg ?algName ?use ?useName ?mu ?par ?inDoc ?bits ?bitsAt
WHERE {
  ${pick}
  ?u pqd:algorithm ?alg ; pqd:usage ?use . ?alg skos:prefLabel ?algName . ?use skos:prefLabel ?useName .
  OPTIONAL { ?u pqd:parameter ?par }
  ?m a pqd:Milestone ; pqd:document ?doc ; pqd:usage ?mu ; pqd:when ?when ; pqd:boundary ?bc ; pqd:action ?act ; schema:url ?url ; pqd:locator ?locator ; dcterms:description ?text ;
     pqd:force/skos:prefLabel ?force ; pqd:audience/skos:prefLabel ?audience .
  ?doc pqd:jurisdiction ?country ; pqd:documentStatus "final" ; skos:prefLabel ?title .
  ?act skos:prefLabel ?action .
  FILTER(?mu = ?use || ?mu = <${BASE}concept/usage/all>)
  {   ?m pqd:protocolName ?dn . BIND("direct" AS ?basis) }
  UNION { ?m pqd:algorithm ?ma ; pqd:parameter ?sp . BIND("param" AS ?basis) }
  UNION { ?m pqd:algorithm ?ma . FILTER NOT EXISTS { ?m pqd:parameter ?x } BIND("named" AS ?basis) }
  UNION { ?s a pqd:StrengthAssignment ; pqd:document ?doc ; pqd:algorithm ?ma ; pqd:parameter ?sp ; pqd:bits ?bits ; pqd:nameInDocument ?inDoc ; pqd:locator ?bitsAt .
          ?m pqd:document ?doc ; pqd:minStrength ?lo ; pqd:maxStrength ?hi . FILTER(?lo <= ?bits && ?bits <= ?hi) FILTER NOT EXISTS { ?m pqd:algorithm ?x } BIND("strength" AS ?basis) }
  UNION { ?m pqd:usage ?any . FILTER NOT EXISTS { ?m pqd:algorithm ?x } FILTER NOT EXISTS { ?m pqd:minStrength ?y } FILTER NOT EXISTS { ?m pqd:maxStrength ?z } FILTER NOT EXISTS { ?m pqd:protocolName ?w } BIND("all" AS ?basis) }
  FILTER(?basis = "all" || ?dn = ?n || ?ma = ?alg)
  FILTER(?basis != "strength" || !BOUND(?par) || ?par = ?sp)
  FILTER(?basis != "param" || (BOUND(?par) && ?par = ?sp))
  OPTIONAL { ?u pqd:parameter/pqd:keyBits ?size } OPTIONAL { ?m pqd:minKeyBits ?minBits }
  FILTER(!BOUND(?size) || !BOUND(?minBits) || ?size >= ?minBits)
  FILTER NOT EXISTS { ?r a pqd:Replacement ; pqd:algorithm ?alg }
  OPTIONAL { ?m pqd:whenStart ?start }
  OPTIONAL { ?doc pqd:caveat ?caveat FILTER(LANG(?caveat) = "${lang}") }
  BIND(REPLACE(STR(?bc), "^.*/", "") AS ?boundary)
  FILTER(LANG(?text) = "${lang}" && LANG(?action) = "${lang}" && LANG(?force) = "${lang}" && LANG(?audience) = "${lang}" && LANG(?algName) = "${lang}" && LANG(?useName) = "${lang}" && LANG(?title) = "${lang}")
}
ORDER BY ?country ?use ?bits ?when`;
let BASE;
const kind = (m) => ({ recommend: "allow", allow: "allow", "allow-limited": "cond", deprecate: "warn", complete: m.start ? "warn" : "goal", disallow: "stop" })[m.act] || "goal";
const year = (m) => { const y = m.when.slice(0, 4), s = T[lang][m.boundary]; const r = m.start ? m.start + "–" + y : m.when.length > 4 ? m.when : y; return lang === "ja" ? (m.boundary === "at-least" ? "少なくとも" : "") + (m.start ? r + "年" : m.when.length > 4 ? r + " まで" : r + s) : (m.start ? r : s + r); };

function timeline(ms) {
  const y0 = 2026, y1 = 2056, L = lang === "ja" ? 330 : 415, W = lang === "ja" ? 1100 : 1260, x = (y) => L + (y - y0) / (y1 - y0) * (W - L - 20), G = {};
  for (const m of ms) (G[[m.doc, m.use, m.basis === "all" ? m.m : "", m.basis === "strength" ? m.bits : ""].join()] ??= []).push(m);
  let h = 34, out = "";
  for (const g of Object.values(G)) {
    out += `<text x="0" y="${h + 21}">${esc(T[lang][g[0].country])}</text><text class="ax" x="${lang === "ja" ? 72 : 118}" y="${h + 21}">${esc(g[0].short)}${g[0].sub ? esc(lang === "ja" ? " " + g[0].sub : ", " + g[0].sub.replace("Key establishment", "keys").replace("Digital signature", "signatures")) : ""}</text>`;
    let prev = y0;
    for (const m of g) { const y = +m.when.slice(0, 4), c = `var(--${{ allow: "ok", cond: "cond", warn: "warn", stop: "stop", goal: "goal" }[kind(m)]})`, t = esc(m.action.replace("Allowed with", "With"));
      if (m.act.startsWith("allow")) { const full = y + 1 >= y1, only = g.length === 1, end = esc(year(m)); out += `<rect x="${x(y0)}" y="${h}" width="${x(Math.min(y + 1, y1)) - x(y0)}" height="32" fill="${c}"${m.act === "allow" ? "" : ` style="stroke:var(--ok);stroke-width:2"`}/><text x="${x(y0) + 12}" y="${h + 21}" style="fill:var(--${m.act === "allow" ? "bg" : "fg"})">${t}${only && full ? ` (${end})` : ""}</text>` + (only && !full ? `<text x="${x(y + 1) + 12}" y="${h + 21}">${end}</text>` : ""); }
      else if (m.start) out += `<rect x="${x(Math.max(+m.start, y0))}" y="${h}" width="${x(y + 1) - x(Math.max(+m.start, y0))}" height="32" fill="${c}"/><text x="${x(Math.max(+m.start, y0)) + 12}" y="${h + 21}" style="fill:var(--bg)">${t}</text>`;
      else if (m.act === "disallow" || m.act === "deprecate") { const a = m.boundary === "after" ? y + 1 : y, end = m.act === "deprecate" ? 2036 : y1; out += `<rect x="${x(a)}" y="${h}" width="${x(end) - x(a)}" height="32" fill="${c}"/><text x="${x(a) + 10}" y="${h + 21}" style="fill:var(--bg)">${t}</text>`; }
      else out += `<line x1="${x(y0)}" x2="${x(y + .5)}" y1="${h + 16}" y2="${h + 16}" style="stroke:${c};stroke-width:3"/><circle cx="${x(y + .5)}" cy="${h + 16}" r="9" fill="${c}"/><text x="${x(y + 1) + 12}" y="${h + 21}">${y} ${t}</text>`; }
    h += 48;
  }
  let ax = ""; for (let y = 2030; y <= 2055; y += 5) ax += `<rect class="yr1" x="${x(y)}" y="22" width="${x(y + 1) - x(y)}" height="${h - 22}"/><text class="ax" x="${x(y + .5)}" y="14" text-anchor="middle">${y}</text>`;
  return `<div class="tl"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(say("tl"))}">${ax}${out}</svg></div><p class="src swipe">${esc(say("swipe"))}</p><p class="key">${[["goal", "kGoal"], ["allow", "kOk"], ["cond", "kCond"], ["warn", "kWarn"], ["stop", "kStop"]].map(([k, t]) => `<span class="${k}">${esc(say(t))}</span>`).join("")}</p>`;
}
// 国ごとに最も早い目標だけを比べる。使用できる期間や等級は意味が違うので入れない
function gap(ms) {
  const first = [...Map.groupBy(ms.filter((m) => kind(m) === "goal").toSorted((a, b) => a.when.localeCompare(b.when)), (m) => m.country).values()].map((g) => g[0]).sort((a, b) => a.when.slice(0, 4) - b.when.slice(0, 4) || ORDER.indexOf(a.country) - ORDER.indexOf(b.country)), n = first.length && first.at(-1).when.slice(0, 4) - first[0].when.slice(0, 4);
  return n > 0 ? `<div class="gap"><p>${esc(say("gap", { n }))} <span>${esc(say("gapNote"))}</span></p><ul>${first.map((m) => `<li>${esc(T[lang][m.country])}<b>${esc(say("yearOf", { y: m.when.slice(0, 4) }))}</b><span>${esc(m.short)}</span></li>`).join("")}</ul></div>` : "";
}
const SHORT = { "cryptrec-ls-0003-2022r1": ["暗号強度の基準", "Strength standard"], "jp-digital-plan-2026": ["政府の重点計画", "Government plan"], "nist-ir8547": ["NIST の移行文書", "NIST transition"], "us-eo14412": ["大統領令(連邦の重要システム)", "Exec. order, key systems"], "eccg-acm-3.0": ["認証用の合意方式 3.0版", "Agreed mechanisms 3.0"], "kr-msit-2023-07-12": ["国全体の計画(案)", "National plan (draft)"], "uk-ncsc-timelines/priority-2031": ["NCSC 最優先の移行", "NCSC, top priority"], "uk-ncsc-timelines/complete-2035": ["NCSC すべての移行", "NCSC, everything"], "kr-nis-2026-11-16": ["重要システムの目標", "Critical systems"] };

const plain = (m) => m.sizes.split(/, (?![0-9])/).map((x) => { const k = x.match(/^(?:k = |\(L, N\) = \()(\d+)/); return k ? `${m.algName} ${k[1]}${lang === "ja" ? "ビット" : "-bit"}` : x; }).join(", ");
const btn = (n) => `<a class="btn" href="${esc(path((names.find((x) => x.label === n) || alias(n)).n))}">${esc(n)}</a>`;
const alias = (n) => aliases.find((x) => x.label.toLowerCase() === n.toLowerCase()), SHOW = 24;
const like = (lc, from = [...names, ...aliases]) => [...new Set(from.filter((x) => x.label.toLowerCase().includes(lc)).map((x) => x.label))];
const nearBox = (near, title) => `<p>${esc(title)} (${near.length})</p><div class="near">${near.slice(0, SHOW).map(btn).join("")}</div>` + (near.length > SHOW ? `<p>${esc(say("rest", { n: near.length, k: SHOW, m: near.length - SHOW }))}${lang === "ja" ? "" : " "}<a href="${root()}names.html">${esc(say("list"))}</a>${esc(say("restEnd"))}</p>` : "");
// 登録名ではなく方式の名前(RSA、ECDSA)や方式と大きさ(RSA-2048)が入力されたとき。データにある用途にだけ答える
function method(n) {
  const m = n.match(/^([a-z]+(?:-[a-z]+)?)(?:[-_ ]?(\d{3,5}))?$/i), a = m && `${BASE}concept/algorithm/${m[1].toLowerCase()}`, L = m && rows(`SELECT ?l WHERE { <${a}> skos:prefLabel ?l FILTER(LANG(?l) = "${lang}") }`)[0];
  if (!L || (m[2] && m[1].toLowerCase() !== "rsa")) return null;
  const of = (f) => rows(`SELECT ?u WHERE { ?u a pqd:Use ; pqd:algorithm <${a}> . ${f} }`).map((x) => x.u), whole = "FILTER NOT EXISTS { ?u pqd:parameter ?p }", sized = m[2] ? of(`?u pqd:parameter <${BASE}concept/parameter/rsa-${m[2]}>`) : [], ok = sized.length > 1, use = ok ? sized : of(whole);
  return use.length ? { use, title: ok ? `${L.l} ${m[2]}${lang === "ja" ? "ビット" : "-bit"}` : L.l, info: m[2] && !ok ? say("nosize", { n: L.l, b: m[2] }) : "", part: m[2] ? "" : n } : null;
}
function answer(name, uri, cert) {
  const box = $("#ans"); box.hidden = false; const lc = name.toLowerCase(), own0 = names.filter((x) => x.label.toLowerCase() === lc), as = cert || own0.length ? null : alias(name); curCert = cert; if (!cert && !own0.length && !as) cert = method(name);
  const hits = cert ? [{ n: "", label: cert.title, uses: "" }] : as ? names.filter((x) => x.n === as.n) : own0;
  const tail = () => { $("#sparql").value = EG[hits.length ? "eg1" : "eg2"](); $("#res").innerHTML = ""; };
  if (!hits.length) {
    const near = lc.length > 1 ? like(lc) : [];
    box.innerHTML = `<p class="lead">${esc(say(near.length ? "pick" : "none"))}</p>` + (near.length ? nearBox(near, say("near")) : ""); curUri = curQ = null; return tail();
  }
  const kinds = [...Map.groupBy(hits, (x) => x.uses).values()], set = kinds.find((k) => k.some((x) => x.n === uri)) || kinds[0]; name = set[0].label; curUri = set[0].n;
  const pick = cert ? `VALUES ?u { ${[cert.use].flat().map((u) => `<${u}>`).join(" ")} }` : `VALUES ?n { ${set.map((x) => `<${x.n}>`).join(" ")} } ?n pqd:use ?u .`;
  const ms = rows(curQ = Q(name, pick)).map((m) => ({ ...m, act: actOf[m.m], short: (SHORT[m.m.split("/").slice(-2).join("/")] || SHORT[m.doc.split("/").pop()])?.[lang === "ja" ? 0 : 1] || m.title }));
  const whole = (m) => m.mu.endsWith("/all"), direct = new Set(ms.filter((m) => m.basis === "direct").map((m) => m.doc));
  // 大きさが分からない名前では、同じ強度の大きさの名前を 1 行にまとめる
  const L = [...Map.groupBy(ms.filter((m) => m.basis === "direct" || !direct.has(m.doc)), (m) => [m.m, whole(m) && m.basis === "direct" ? "" : m.use].join()).values()].map((g) => ({ ...g[0], sizes: [...new Set(g.map((x) => x.inDoc).filter(Boolean))].join(", "), bits: [...new Set(g.map((x) => x.bits).filter(Boolean))].join("/") }));
  L.sort((a, b) => ORDER.indexOf(a.country) - ORDER.indexOf(b.country));
  const two = new Set(L.map((m) => m.use)).size > 1; for (const m of L) m.sub = [m.basis === "direct" && whole(m) ? "" : two || m.use.endsWith("signature") ? m.useName : "", m.basis === "strength" && !m.par ? m.bits + (lang === "ja" ? "ビット" : "-bit") : ""].filter(Boolean).join(" ");
  const pq = rows(`SELECT DISTINCT ?a WHERE { ${pick} ?u pqd:algorithm ?x . ?r a pqd:Replacement ; pqd:algorithm ?x . ?x skos:prefLabel ?a FILTER(LANG(?a) = "en") }`).map((x) => x.a);
  const odd = set[0].other && /^(Kyber|sntrup)$/.test(set[0].other), mix = L.length && (pq.length || odd) || pq.length && set[0].other;
  const LQ = `SELECT DISTINCT ?l ?r ?country ?act ?action ?text ?url ?locator ?title ?doc ?when ?name WHERE {
  ${cert ? pick : `VALUES ?n { ${set.map((x) => `<${x.n}>`).join(" ")} }`}
  ${cert ? "" : `{ ?l pqd:protocolName ?n . BIND(1 AS ?r) }
  UNION { ?n pqd:hash ?name . ?l pqd:hash ?name . BIND(2 AS ?r) }
  UNION { ?n pqd:otherAlgorithm ?name . ?l pqd:otherAlgorithm ?name . BIND(5 AS ?r) }
  ${mix ? "UNION { ?n pqd:use/pqd:algorithm ?a . ?l pqd:combines ?a . BIND(3 AS ?r) }\n  " : ""}UNION `}{ ${cert ? "" : "?n pqd:use ?u . "}?u pqd:algorithm ?a . ?l pqd:algorithm ?a . ?a skos:prefLabel ?name . FILTER(LANG(?name) = "${lang}") BIND(4 AS ?r) }
  ?l a pqd:Listing ; pqd:action ?act ; dcterms:description ?text ; schema:url ?url ; pqd:locator ?locator ; pqd:document ?doc .
  ?act skos:prefLabel ?action . ?doc pqd:jurisdiction ?country ; skos:prefLabel ?title ; pqd:documentStatus "final" .
  OPTIONAL { ?l pqd:when ?when }
  FILTER(LANG(?text) = "${lang}" && LANG(?action) = "${lang}" && LANG(?title) = "${lang}")
} ORDER BY ?r ?country DESC(?locator)`;
  let ls = rows(LQ).map((x) => ({ ...x, act: x.act.split("/").pop() })); const own = ls.filter((x) => x.r === "1"), kin = ls.find((x) => x.r === "5"); ls = ls.filter((x) => x.r !== "4" || !own.some((o) => o.doc === x.doc));
  if (mix || !L.length && ls.length) curQ = LQ;
  const jp = L.filter((m) => m.country === "JP"), goal = jp.find((m) => m.boundary === "target"), S = jp.filter((m) => m.basis === "strength"), allow = S.find((m) => m.act === "allow"), done = S.find((m) => m.act === "complete");
  let lead = "", more = "";
  const rec = own.find((x) => x.act === "recommend"), lim = own.find((x) => x.when), C = (x) => ({ c: T[lang][x.country] }), unmapped = set[0].other && !/^(PSK|KRB5)$/.test(set[0].other);
  if (mix) lead = rec ? say("leadHR", C(rec)) : pq.length ? say("leadH", { p: pq.join(", ") }) : say("leadX", { o: set[0].other });
  else if (!L.length) { lead = rec ? say("leadR", C(rec)) : lim ? say("leadLA", { ...C(lim), y: lim.when.slice(0, 4) }) : pq.length ? say("leadP") : kin ? say("leadRO", { ...C(kin), o: kin.name }) : unmapped ? say("leadO", { o: set[0].other }) : say("leadN"); if (!pq.length) more = /^TLS_/.test(name) && !name.includes("_WITH_") ? `<p>${esc(say("tls13"))}</p><div class="near">${["x25519", "secp256r1", "X25519MLKEM768"].map(btn).join("")}</div>` : `<p>${esc(say("nouse"))}</p>`; }
  else if (goal && S.length && S.every((m) => m.par)) lead = allow ? say("leadA", { a: allow.when, b: goal.when }) : say("leadB", { a: done.when, b: goal.when });
  else if (goal && S.length) lead = say("leadC", { b: goal.when });
  else if (goal) lead = say("leadD", { b: goal.when });
  const end = L.find((m) => m.basis === "direct" && m.boundary === "until"); if (end && !mix) lead += (lang === "ja" ? "" : " ") + say("leadU", { ...C(end), y: end.when.slice(0, 4) });
  const cav = L.find((m) => m.caveat)?.caveat, qt = cav ? `<p>${esc(cav)}</p>` : "";
  // 名前に含まれるが、このデータが期限を扱わない部分は、最初の文のすぐ下で明示する
  const part = [...new Set(set.flatMap((x) => [x.hash && say("pHash") + x.hash, x.cipher && !/^NULL/.test(x.cipher) && say("pCipher") + x.cipher, x.other && !odd && x.other].filter(Boolean)))], note = L.length && part.length ? `<p class="cav">${esc(say("parts", { x: part.join(say("and")) }) + (ls.some((x) => x.r === "2" && x.act === "deprecate") ? say("bad") : ""))}</p>` : "";
  let h = `<h2>${esc(name)}</h2>` + (as ? `<p class="src">${esc(say("ossl", { n: as.label, r: name, b: as.why[lang] }))} <a href="${esc(as.url)}">${esc(say("basis"))}</a></p>` : "") + (lead ? `<p class="lead">${esc(lead)}</p>` : "") + note + more + (cert?.info ? `<p>${esc(cert.info)}</p>` : "");
  if (kinds.length > 1) h += `<p class="cav">${esc(say("which"))} ${kinds.map((k) => `<a class="btn"${k === set ? ` aria-current="page"` : ""} href="${esc(path(k[0].n))}">${esc(k.map((x) => x.registry).join(", "))}</a>`).join(" ")}</p>`;
  const cnd = (ids) => [...new Map(ids.flatMap((x) => (condOf.get(x) || []).filter((c) => c.l === lang)).map((c) => [c.t, c])).values()];
  if (ls.length) h += `<div class="jur"><h2>${esc(say("lst"))}</h2><ul>${ls.map((x) => `<li><div class="yr ${kind(x)}">${esc(x.action)}<small>${esc(T[lang][x.country])}</small></div><div><p>${esc(x.text)}</p>${cnd([x.l]).map((c) => `<p class="cond">${esc(c.t)} <a href="${esc(c.u)}">p. ${esc(c.p)}</a></p>`).join("")}<p class="why">${esc(x.r === "1" ? say("direct") : x.r === "2" ? say("hashIs", { n: name, h: x.name }) : x.r === "3" ? say("combo", { n: name }) : x.r === "5" ? say("named", { f: x.name }) : say(cert ? "named" : "family", { f: x.name, n: name }))}${lang === "ja" ? "。" : "."}</p><p class="src">${esc(say("src"))}: <a href="${esc(x.url)}">${esc(x.title)}${say("comma")}${esc(x.locator)}</a></p></div></li>`).join("")}</ul></div>`;
  const top = h; h = "";
  if (L.length) h += gap(L) + timeline(L) + qt;
  const alt = cert ? [] : aliases.filter((a) => set.some((x) => x.n === a.n));
  const iana = cert ? "" : `<p class="src">IANA: ${set.map((r) => `<a href="${esc(r.url)}">${esc(r.registry)}</a>${r.value ? " " + esc(r.value) : ""}${r.rec ? ` (${esc(say("rec"))}: ${esc(r.rec)})` : ""}`).join(say("comma"))} / <a href="${esc(path(set[0].n))}">${esc(say("page"))}</a>${alt.length ? `<br>${esc(say("osslOn"))}: ${alt.map((x) => esc(x.label)).join(", ")} (<a href="${esc(alt[0].url)}">${esc(say("basis"))}</a>)` : ""}</p>`;
  if (!mix) h += iana + products(new Set(L.map((m) => m.alg)));
  const dot = lang === "ja" ? "。" : ".";
  for (const c of ORDER) { const R = L.filter((m) => m.country === c); if (!R.length) continue;
    h += `<div class="jur"><h2>${esc(T[lang][c])}</h2><ul>` + [...Map.groupBy(R, (m) => m.basis === "all" ? m.m : [m.doc, m.use, m.bits].join()).values()].map((g) => { const m = g[0], b = m.basis === "named" && m.par && !/\/(rsa|ff)-\d+$/.test(m.par) ? "family" : m.basis, steps = [...new Map(g.map((x) => [x.m, x])).values()];
      return `<li><div><h3>${esc(m.short)}</h3><p class="src">${esc([...new Set(g.map((x) => x.basis === "all" && x.use !== m.use ? x.useName : x.sub).filter(Boolean))].join(say("comma")))}</p></div><div>${b === "strength" && !m.par ? `<p><strong>${esc(say("ifsize", { n: plain(m), b: m.bits }))}</strong></p>` : ""}<ul class="steps">${steps.map((x) => `<li><span class="yr ${kind(x)}">${esc(year(x))}</span><span>${esc(x.text)}</span></li>`).join("")}</ul>${[...new Map(steps.flatMap((x) => (condOf.get(x.m) || []).filter((c) => c.l === lang)).map((c) => [c.t, c])).values()].map((c) => `<p class="cond">${esc(say("cond"))}: ${esc(c.t)} <a href="${esc(c.u)}">p. ${esc(c.p)}</a></p>`).join("")}<p class="why">${esc(say(b, { n: b === "strength" ? m.sizes : name, f: m.algName, b: m.bits, l: m.bitsAt }))}${dot}</p><p class="src">${esc(say("aud"))}: ${esc(m.audience)} / ${esc(say("force"))}: ${esc(m.force)}<br>${esc(say("src"))}: ${[...new Map(steps.map((x) => [x.locator, x])).values()].map((x) => `<a href="${esc(x.url)}">${esc(x.title)}${say("comma")}${esc(x.locator)}</a>`).join(say("comma"))}</p></div></li>`; }).join("") + "</ul>";
    const ch = rows(`SELECT DISTINCT ?t ?e ?u1 ?u2 ?e1 ?e2 WHERE { ?c a pqd:Change ; pqd:to ?m ; dcterms:description ?t ; pqd:fromDocument ?d1 ; pqd:toDocument ?d2 . ?d1 schema:url ?u1 ; schema:version ?e1 . ?d2 schema:url ?u2 ; schema:version ?e2 . FILTER(LANG(?t) = "${lang}") VALUES ?m { ${[...new Set(R.map((m) => `<${m.m}>`))].join(" ")} } }`);
    h += ch.map((x) => `<div class="chg"><h3>${esc(say("chg"))}</h3><p>${esc(x.t)}</p><p class="src"><a href="${esc(x.u1)}">${esc(x.e1)}</a> / <a href="${esc(x.u2)}">${esc(x.e2)}</a></p></div>`).join("") + "</div>"; }
  h = top + (mix ? iana : "") + (mix && L.length ? `<details class="old"><summary>${esc(say("old"))}</summary><p>${esc(say("mix"))}</p>${h}</details>` : h);
  const rp = rows(`SELECT DISTINCT ?un ?a ?s ?std ?l ?ru ?t WHERE { ${pick} ?u pqd:usage ?use . ?r a pqd:Replacement ; pqd:usage ?use ; pqd:algorithm/skos:prefLabel ?a ; rdfs:label ?s ; pqd:standard ?std ; pqd:locator ?l ; schema:url ?ru ; pqd:document/skos:prefLabel ?t . ?use skos:prefLabel ?un . FILTER(LANG(?a) = "en" && LANG(?un) = "${lang}" && LANG(?t) = "${lang}") } ORDER BY ?un ?a`);
  if (rp.length) h += `<div class="jur"><h2>${esc(say("rep"))}</h2><ul>${rp.map((x) => `<li><div class="yr allow">${esc(x.a)}<small>${esc(x.un)}</small></div><div><p><a href="${esc(x.std)}">${esc(x.s)}</a></p><p class="src">${esc(say("src"))}: <a href="${esc(x.ru)}">${esc(x.t)}${say("comma")}${esc(x.l)}</a></p></div></li>`).join("")}</ul></div>`;
  const has = cert?.part ? like(cert.part.toLowerCase(), names) : []; if (has.length) h += `<div class="jur">${nearBox(has, say("part", { n: cert.part }))}</div>`;
  box.innerHTML = h; tail();
}
// 最初の画面ではウィキペディアの記事が多い順に 3 件を、名前を調べた後はその方式を使うものだけを表示する
function products(algs) {
  if (!WD) return "";
  const M = Map.groupBy(rows(`SELECT DISTINCT ?w ?a ?method ?country ?when ?start ?boundary ?act ?action ?url ?locator ?title WHERE { ?a skos:exactMatch ?w ; skos:prefLabel ?method . ?m a pqd:Milestone ; pqd:algorithm ?a ; pqd:when ?when ; pqd:boundary ?bc ; pqd:action ?ac ; schema:url ?url ; pqd:locator ?locator ; pqd:document ?d . ?ac skos:prefLabel ?action . ?d pqd:jurisdiction ?country ; pqd:documentStatus "final" ; skos:prefLabel ?title . ${ANYKEY} OPTIONAL { ?m pqd:whenStart ?start } BIND(REPLACE(STR(?bc), "^.*/", "") AS ?boundary) BIND(REPLACE(STR(?ac), "^.*/", "") AS ?act) FILTER(LANG(?method) = "${lang}" && LANG(?action) = "${lang}" && LANG(?title) = "${lang}") } ORDER BY ?when ?country ?method ?locator`), (x) => x.w);
  const P = WD.items.map((p) => ({ ...p, L: p.uses.flatMap((u) => M.get(u) || []).filter((x) => first || algs.has(x.a)) })).filter((p) => p.L.length).slice(0, 3); if (!P.length) return "";
  return `<div class="jur prod"><h2>${esc(say(first ? "prod" : "prodOf"))}</h2><ul>${P.map((p) => { const ms = [...new Set(p.L.map((x) => x.method))];
    return `<li><div><h3><a href="${esc(p.id)}">${esc(p[lang])}</a></h3><p class="src">${esc(ms.join(say("and")))}</p></div><ul class="steps">${[...Map.groupBy(p.L.toSorted((a, b) => a.when.localeCompare(b.when)), (x) => [x.country, x.when, x.boundary, x.act].join()).values()].map((g) => { const x = g[0], own = [...new Set(g.map((y) => y.method))];
      return `<li><span class="yr ${kind(x)}">${esc(year(x))}</span><span>${esc(T[lang][x.country])}: ${esc(x.action)}${own.length < ms.length ? ` (${esc(own.join(say("and")))})` : ""} <a class="src" href="${esc(x.url)}">${esc(x.title)}</a></span></li>`; }).join("")}</ul></li>`; }).join("")}</ul><p class="src">${esc(say("prodNote", { d: WD.at }))}</p><button type="button" data-all>${esc(say("prodAll"))}</button></div>`;
}
const ORDER = ["JP", "US", "EU", "UK", "KR"];
// X.509 から 4 つだけ読み取る: 鍵の OID、曲線または RSA の鍵長、発行者の署名 OID、有効期限。署名の検証はしない
function readCert(b) {
  const node = (p, end) => { let l = b[p + 1], q = p + 2; if (l & 128) { const n = l & 127; if (!n || n > 4) throw 0; l = 0; for (let i = 0; i < n; i++) l = l * 256 + b[q++]; } if (!(q + l <= end)) throw 0; return { t: b[p], s: q, e: q + l }; };
  const kids = (x) => { const r = []; for (let p = x.s; p < x.e;) { const k = node(p, x.e); r.push(k); p = k.e; } return r; };
  const oid = (x) => { const v = []; let n = 0; for (let i = x.s; i < x.e; i++) { n = n * 128 + (b[i] & 127); if (!(b[i] & 128)) { v.push(n); n = 0; } } const f = Math.min(2, Math.floor(v[0] / 40)); return [f, v[0] - 40 * f, ...v.slice(1)].join("."); };
  const [tbs, sig] = kids(node(0, b.length)), T = kids(tbs), o = T[0].t === 0xa0 ? 1 : 0, spki = T[o + 5], [alg, bits] = kids(spki), A = kids(alg), end = kids(T[o + 3])[1];
  const s = new TextDecoder().decode(b.slice(end.s, end.e)), y = end.t === 0x17 ? (+s.slice(0, 2) < 50 ? "20" : "19") + s.slice(0, 2) : s.slice(0, 4), m = s.slice(end.t === 0x17 ? 2 : 4);
  const key = oid(A[0]); let size = 0; if (key === "1.2.840.113549.1.1.1") { const n = kids(node(bits.s + 1, bits.e))[0]; let i = n.s; while (!b[i]) i++; size = (n.e - i) * 8 - Math.clz32(b[i]) + 24; }
  return { key, curve: A[1]?.t === 6 ? oid(A[1]) : null, size, sig: oid(kids(sig)[0]), end: `${y}-${m.slice(0, 2)}-${m.slice(2, 4)}` };
}
function certify(der) {
  $("#ce").textContent = ""; first = false;
  try {
    const c = readCert(der), of = (o) => rows(`SELECT ?c ?l WHERE { ?c pqd:oid ${lit(o || "-")} ; skos:prefLabel ?l FILTER(LANG(?l) IN ("", "en")) }`)[0], a = of(c.key), p = of(c.curve), id = (x) => x.c.split("/").pop(), ed = a && a.c.includes("/parameter/");
    if (!a) throw 0;
    const alg = ed ? "eddsa" : id(a), par = ed ? id(a) : p ? id(p) : c.size ? "rsa-" + c.size : "", use = (x) => `${BASE}use/signature/${x}`, exact = use(alg + (par ? "/" + par : "")), ok = rows(`SELECT ?a WHERE { <${exact}> pqd:algorithm ?a }`).length, sg = of(c.sig);
    const k = ed ? a.l : a.l + (p ? " " + p.l : c.size ? ` ${c.size}${lang === "ja" ? "ビット" : "-bit"}` : "");
    answer("", null, { der, title: say("ct", { k }), info: say("ci", { s: sg ? sg.l : c.sig, e: c.end }), use: ok ? exact : use(alg) });
  } catch { $("#ce").textContent = say("cbad"); }
}
const pem = (t) => { const m = t.match(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/); if (!m) return new Uint8Array(); try { return Uint8Array.from(atob(m[1].replace(/\s/g, "")), (c) => c.charCodeAt(0)); } catch { return new Uint8Array(); } };
$("#ct").oninput = (e) => { if (store && e.target.value.trim()) certify(pem(e.target.value)); };
$("#cf").onchange = async (e) => { const f = e.target.files[0]; if (!f || !store) return; const b = new Uint8Array(await f.arrayBuffer()); certify(b[0] === 0x30 ? b : pem(new TextDecoder().decode(b))); };
// 曲線が指定された期限は除く。Wikidata には製品が使う曲線の情報がない
const ANYKEY = "FILTER NOT EXISTS { ?m pqd:parameter ?anyKey }";
let WD = null, first = true, names = [], aliases = [], curUri = document.documentElement.dataset.uri || null, curQ = null, curCert = null;
let actOf = {}, condOf = new Map();
const EG = { eg1: () => curQ || Q("x25519", `VALUES ?n { <${BASE}name/tls-groups/x25519> } ?n pqd:use ?u .`), eg2: () => `SELECT ?country ?when ?text ?url WHERE {\n  ?m a pqd:Milestone ; pqd:when ?when ; pqd:year ?y ; schema:url ?url ; dcterms:description ?text ; pqd:document [ pqd:jurisdiction ?country ; pqd:documentStatus "final" ] .\n  FILTER(LANG(?text) = "${lang}" && xsd:integer(STR(?y)) <= 2035)\n} ORDER BY ?when ?country`, eg3: () => `SELECT ?from ?to ?text ?evidence WHERE {\n  ?c a pqd:Change ; pqd:fromDocument/schema:version ?from ; pqd:toDocument/schema:version ?to ; dcterms:description ?text ; pqd:evidence ?evidence .\n  FILTER(LANG(?text) = "${lang}")\n}`, eg4: () => `SELECT DISTINCT ?product ?method ?country ?when ?text ?url WHERE {
  # Wikidata: P2283 = ${lang === "ja" ? "使用するもの" : "uses"}
  GRAPH <${WQ}> { ?item wdt:P2283 ?w ; rdfs:label ?product }
  ?a skos:exactMatch ?w ; skos:prefLabel ?method .
  ?m a pqd:Milestone ; pqd:algorithm ?a ; pqd:when ?when ; schema:url ?url ; dcterms:description ?text ; pqd:document [ pqd:jurisdiction ?country ; pqd:documentStatus "final" ] .
  ${ANYKEY}
  FILTER(LANG(?method) = "${lang}" && LANG(?text) = "${lang}")
} ORDER BY ?product ?method ?when` };
const WQ = "https://query.wikidata.org/sparql";
// 入力した名前にかかわらず、常に同じクエリを送る。受け取った結果は別のグラフに入れ、こちらのデータと混ざらないようにする
async function outside() {
  const ids = rows("SELECT DISTINCT ?w WHERE { ?a skos:exactMatch ?w }").map((x) => `<${x.w}>`);
  const q = `PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> CONSTRUCT { ?s wdt:P2283 ?a ; rdfs:label ?sLabel } WHERE { VALUES ?a { ${ids.join(" ")} } ?s wdt:P2283 ?a . SERVICE wikibase:label { bd:serviceParam wikibase:language "${lang},en,mul" } }`;
  const r = await fetch(WQ + "?query=" + encodeURIComponent(q), { headers: { Accept: "text/turtle" }, referrerPolicy: "no-referrer", signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(r.status);
  store.update(`CLEAR SILENT GRAPH <${WQ}>`); store.load(await r.text(), { format: "text/turtle", to_graph_name: namedNode(WQ) });
}
function exec() {
  const DT = Object.fromEntries(rows(`SELECT ?u ?t WHERE { ?d schema:url ?u ; pqd:jurisdiction ?j ; skos:prefLabel ?t FILTER(LANG(?t) = "${lang}") }`).map((x) => [x.u, x.t]));
  try { const r = run($("#sparql").value), K = r.length ? [...new Set(r.flatMap((b) => [...b.keys()]))] : [];
    $("#res").innerHTML = `<p>${r.length} ${esc(say("rows"))}</p><table><tr>${K.map((k) => `<th>${esc(TH[lang][k] || k)}</th>`).join("")}</tr>${r.map((b) => `<tr>${K.map((k) => { const v = b.get(k)?.value ?? ""; if (k === "country" && T[lang][v]) return `<td class="nw">${esc(T[lang][v])}</td>`; return `<td${/^https:/.test(v) ? ' class="link"' : v.length > 24 ? ' class="long"' : ' class="nw"'}>${/^https:/.test(v) ? `<a href="${esc(v)}">${esc(DT[v.split("#")[0]] ? DT[v.split("#")[0]] + (/#page=/.test(v) ? " p. " + v.split("#page=")[1] : "") : v.split("/").pop().slice(0, 40))}</a>` : esc(v)}</td>`; }).join("")}</tr>`).join("")}</table>`;
  } catch (e) { $("#res").textContent = String(e.message || e); }
}
function paint() {
  document.documentElement.lang = lang; document.title = say("h1"); document.querySelectorAll("[data-t]").forEach((e) => { e.textContent = say(e.dataset.t); }); $("#lang").textContent = say("lang"); $("#load").textContent = say("load");
  $("#eg").innerHTML = Object.keys(EG).map((k) => `<button type="button" data-eg="${k}">${esc(say(k))}</button>`).join("");
  $("#eg").querySelectorAll("button").forEach((b) => { b.onclick = async () => { const k = b.dataset.eg; $("#sparql").value = EG[k](); if (k === "eg4") { $("#res").textContent = say("asking"); try { await outside(); } catch { $("#res").textContent = say("outbad"); return; } } exec(); }; });
  if (store) { $("#load").hidden = true; $("#sq").hidden = false; curCert ? certify(curCert.der) : answer(cur, curUri); }
}
$("#lang").onclick = () => { lang = lang === "ja" ? "en" : "ja"; paint(); };
$("#theme").onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark"; };
$("#ans").onclick = (e) => { if ("all" in e.target.dataset) { $("#sq").scrollIntoView(); $("[data-eg=eg4]").click(); } };
document.querySelectorAll("[data-q]").forEach((b) => { b.onclick = () => { $("#q").value = b.dataset.q; $("#f").requestSubmit(); }; });
$("#exc").onclick = async () => { const p = await (await fetch(root() + "sample.pem")).text(); $("#q").value = ""; $("#cd").open = true; $("#ct").value = p; if (store) certify(pem(p)); };
$("#f").onsubmit = (e) => { e.preventDefault(); first = false; cur = $("#q").value.trim(); curUri = curCert = null; if (store) { answer(cur); } else $("#load").hidden = false; };
$("#run").onclick = exec;
paint(); $("#q").value = cur; if (lang === "en") $("#ans").hidden = true;
try {
  const [, ttl, wd] = await Promise.all([init(), fetch(root() + "pqc-deadlines.ttl").then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }), root() ? null : fetch("wikidata.json").then((r) => r.json()).catch(() => null)]);
  WD = wd;
  const s = new Store(); s.load(ttl, { format: "text/turtle" });
  PFX = [...ttl.matchAll(/^@prefix (\w+): <(\S+)> \.$/gm)].map((m) => `PREFIX ${m[1]}: <${m[2]}>`).join("\n") + "\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\n";
  PFX = [...new Set(PFX.split("\n"))].join("\n"); if (!/PREFIX xsd:/.test(PFX)) PFX += "PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n"; PFX += "PREFIX wdt: <http://www.wikidata.org/prop/direct/>\n";
  BASE = PFX.match(/PREFIX pqd: <(.*)ns#>/)[1]; store = s;
  condOf = Map.groupBy(rows('SELECT ?m ?t (LANG(?t) AS ?l) ?p ?u WHERE { ?m pqd:condition ?c . ?c dcterms:description ?t ; pqd:printedPage ?p ; schema:url ?u } ORDER BY ?c'), (x) => x.m);
  actOf = Object.fromEntries(rows("SELECT ?m ?a WHERE { ?m a pqd:Milestone ; pqd:action ?a }").map((x) => [x.m, x.a.split("/").pop()]));
  names = rows(`SELECT ?n ?label ?registry ?value ?url ?rec ?other ?hash ?cipher (GROUP_CONCAT(STR(?u); separator=" ") AS ?uses) WHERE { ?n a pqd:ProtocolName ; rdfs:label ?label ; pqd:registry ?registry ; schema:url ?url . OPTIONAL { ?n pqd:use ?u } OPTIONAL { ?n pqd:registeredValue ?value } OPTIONAL { ?n pqd:registryRecommended ?rec } OPTIONAL { ?n pqd:otherAlgorithm ?other } OPTIONAL { ?n pqd:hash ?hash } OPTIONAL { ?n pqd:cipher ?cipher } } GROUP BY ?n ?label ?registry ?value ?url ?rec ?other ?hash ?cipher ORDER BY ?label DESC(?registry)`).map((x) => ({ ...x, uses: (x.uses || "").split(" ").sort().join(" ") }));
  aliases = Object.values(Object.groupBy(rows("SELECT ?label ?n ?url ?why (LANG(?why) AS ?l) WHERE { ?x a pqd:Alias ; rdfs:label ?label ; pqd:protocolName ?n ; schema:url ?url ; pqd:evidence ?why } ORDER BY ?label"), (x) => x.label)).map((g) => ({ ...g[0], why: Object.fromEntries(g.map((x) => [x.l, x.why])) }));
  $("#names").innerHTML = [...new Set([...names, ...aliases].map((x) => x.label))].map((l) => `<option value="${esc(l)}">`).join("");
  paint();
} catch (e) { $("#load").hidden = false; $("#load").textContent = String(e.message || e); }
const noProducts = () => { WD = null; };
export { noProducts, answer, say, names, aliases, esc };
