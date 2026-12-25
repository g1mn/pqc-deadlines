(async () => {
  const w = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 150 && document.querySelector("#sq").hidden; i++) await w(100);
  const bad = [];
  { // 最初の画面の製品 3 件。曲線を指定した EU の期限は曲線が分からないビットコインに付いてはならず、静的ページと同じでなければならない
    const p = document.querySelector(".prod"), t = p?.innerText || "", d = new DOMParser().parseFromString(await (await fetch("./")).text(), "text/html");
    if (p?.querySelectorAll("h3").length !== 3 || !/ビットコイン[\s\S]*2035年の後[\s\S]*Signal[\s\S]*TLS 1.3/.test(t) || /EU/.test(t.split("Signal")[0]) || /Double Ratchet/.test(t)) bad.push("最初の画面の製品が違う: " + t.slice(0, 200));
    if (d.querySelector("#ans").innerHTML !== document.querySelector("#ans").innerHTML) bad.push("最初の画面が静的ページと違う");
    document.querySelector("#exc").click(); for (let i = 0; i < 50 && !/証明書の鍵/.test(document.querySelector("#ans").innerText); i++) await w(50); { const a = document.querySelector("#ans").innerText; if (!/ECDSA P-256/.test(a) || !/基準では2040年まで/.test(a) || !/この方式を使う製品[\s\S]*ビットコイン/.test(a)) bad.push("サンプル証明書のボタン: " + a.slice(0, 200)); }
    for (const [q, y] of [["ssh-ed25519", "TLS 1.3"], ["RSA-2048", "TLS 1.3"]]) { document.querySelector(`[data-q="${q}"]`).click(); await w(30); const a = document.querySelector("#ans").innerText; if (document.querySelector("#q").value !== q || !/基準では|鍵の大きさ/.test(a) || !(document.querySelector(".prod")?.innerText || "").includes(y)) bad.push("例のボタン: " + q); }
  }
  const txt = () => document.querySelector("#ans").innerText;
  const go = async (n) => { document.querySelector("#q").value = n; document.querySelector("#f").requestSubmit(); await w(30); return txt(); };
  const has = async (n, yes, no = []) => { const t = await go(n); for (const x of bars()) bad.push(`${n}: ${x}`); for (const y of yes) if (!t.includes(y)) bad.push(`${n}: '${y}' がない`); for (const x of no) if (t.includes(x)) bad.push(`${n}: '${x}' が出てはならない`); };
  // 静的ページの答えが画面で描き直した答えと同じか。アドレスの先頭(../../)はページの位置で変わるので除く
  for (const [n, u] of [["X25519", "./"], ["TLS_RSA_WITH_AES_128_GCM_SHA256", "name/tls-cipher-suites/TLS_RSA_WITH_AES_128_GCM_SHA256.html"], ["ssh-ed25519", "name/ssh-public-keys/ssh-ed25519.html"], ["MLKEM768", "name/tls-groups/MLKEM768.html"]]) {
    await go(n); const d = new DOMParser().parseFromString(await (await fetch(u)).text(), "text/html"), f = (e) => { const c = e.cloneNode(true); c.querySelector(".prod")?.remove(); return c.innerHTML.replaceAll("../../", ""); };
    if (f(d.querySelector("#ans")) !== f(document.querySelector("#ans"))) bad.push(`${n}: 静的ページと画面の答えが違う`);
  }
  const SIZE = "鍵の大きさで年が変わります";
  await has("X25519", ["基準では2040年まで", "2035年が目標", "少なくとも2033年まで", "「Curve25519」を 128 ビット", "イギリス", "すべてのシステム・サービス・製品", "原文の表に、この名前がそのまま"], [SIZE, "112ビット強度の鍵共有は"]);
  await has("TLS_RSA_WITH_AES_128_GCM_SHA256", [SIZE, "RSA 2048ビット", "RSA 3072ビット", "2031-12-31 まで"]);
  await has("TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256", [SIZE, "RSA 3072ビット", "P-256", "少なくとも2033年まで"]);
  const LIM = "推奨方式と比べて安全性の保証に限界がある", NEW = "正当な理由なしに新しいシステムで使わない";
  await has("X25519", [LIM, "楕円曲線を単独で使わず", "p. 29"], [NEW]);
  await has("TLS_RSA_WITH_AES_128_GCM_SHA256", [NEW, "RSA を単独で使わず", "p. 26"], [LIM]);
  await has("TLS_DHE_RSA_WITH_AES_128_GCM_SHA256", [NEW, "有限体の DH を単独で使わず", "p. 28"]);
  await has("ssh-rsa", [SIZE, "RSA 2048ビット", "RSA 3072ビット"]);
  await has("x509v3-rsa2048-sha256", ["基準では2030年までに移行を終えます"], [SIZE, "RSA 3072", "3000ビット以上の RSA は"]);
  await has("ssh-ed25519", ["「Edwards25519」を 128 ビット"], ["Curve25519 は", SIZE]);
  await has("X25519MLKEM768", ["移行先です", "「推奨」", "p. 40", "p. 17-18", "従来の方式の部分だけの期限を見る"], ["少なくとも2033年", "利用不可\n", "2035年が目標"]);
  await has("ssh-rsa", ["SHA-1 も含まれます", "すでに非推奨"]); await has("MLKEM768", ["単独では使わず", "p. 38"]); await has("sntrup761x25519-sha512", ["NIST の標準ではない sntrup"], ["2035年が目標"]);
  await has("MLKEM768", ["移行先として書かれています"], ["2035年が目標"]);
  await has("TLS_AES_128_GCM_SHA256", ["少なくとも2033年まで使えます"], ["2035年が目標"]);
  await has("A128GCM", ["公開鍵暗号の期限だけです"], ["2035年が目標"]);
  await has("ES256", ["登録簿によって違う意味"]);
  // OpenSSL の名前は根拠とともに登録名へ、方式の名前と大きさはその方式の答えへ進む
  await has("prime256v1", ["P-256\n", "OpenSSL での名前", "RFC 8422 付録A の表4", "基準では2040年まで", "署名"]); await has("sha256WithRSAEncryption", ["RS256\n", "1.2.840.113549.1.1.11", SIZE]); await has("ecdsa-with-SHA256", ["ES256\n", SIZE], ["基準では2040年まで"]);
  await has("ecdhe-rsa-aes128-gcm-sha256", ["TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256\n", "番号 0xC0,0x2F", SIZE]); await has("TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256", ["OpenSSL での名前: ECDHE-RSA-AES128-GCM-SHA256"], ["は OpenSSL での名前です"]);
  await has("RSA-2048", ["RSA 2048ビット", "基準では2030年までに移行を終えます", "鍵共有", "署名"], [SIZE, "3000ビット以上の RSA は"]); await has("RSA 3072", ["RSA 3072ビット", "基準では2040年まで"], [SIZE]); await has("RSA-1024", ["分けて扱っていません", SIZE]);
  await has("RSA", [SIZE, "「RSA」を含む登録名", "件のうち24件を表示しています", "名前の一覧"], ["この中から選んで"]); await has("AES", ["この中から選んで", "残りの"]); await has("ML-KEM", ["移行先として書かれています"], ["(0)"]); await has("RSA-abc", ["まだない名前です"]); await has("TLSv1.2", ["まだない名前です"]);
  { await go("RSA"); const p = [...document.querySelectorAll(".near")].at(-1), n = +p.previousElementSibling.textContent.match(/\((\d+)\)/)[1], [all, k, m] = p.nextElementSibling.textContent.match(/\d+/g).map(Number); if (p.children.length !== k || all !== n || k + m !== n) bad.push(`残りの件数が違う ${n} ${k} ${m}`); }
  await has('nope"} <b>x', ["まだない名前です"]); if (document.querySelector("#ans b")) bad.push("入力が HTML として挿入される");
  for (const [f, yes, no] of [["rsa2048", ["RSA 2048ビット", "基準では2030年までに", "2027-12-23"], ["3000ビット以上の RSA は"]], ["rsa3072", ["RSA 3072ビット", "基準では2040年まで", "少なくとも2033年まで"], []], ["rsa4096", ["RSA 4096ビット", "この大きさがありません", "少なくとも2033年まで"], ["の名前はありません"]], ["ecP-256", ["ECDSA P-256", "基準では2040年まで"], []], ["ecP-384", ["ECDSA P-384", "2070年まで"], []], ["ed25519", ["Edwards25519", "基準では2040年まで"], ["少なくとも2033年まで"]], ["mldsa65", ["ML-DSA", "移行先として書かれています"], ["2035年が目標"]]]) {
    const t = document.querySelector("#ct"); t.value = CERTS[f]; t.dispatchEvent(new Event("input")); await w(30); const s = txt();
    for (const y of yes) if (!s.includes(y)) bad.push(`${f}: '${y}' がない`); for (const x of no) if (s.includes(x)) bad.push(`${f}: '${x}' が出てはならない`);
  }
  { const t = document.querySelector("#ct"), cut = CERTS.rsa2048.split("\n"); for (const v of ["abc", "-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----", [...cut.slice(0, 5), cut.at(-2), cut.at(-1)].join("\n"), "-----BEGIN CERTIFICATE-----\nMIIC\n-----END CERTIFICATE-----"]) { t.value = v; t.dispatchEvent(new Event("input")); await w(10); if (!document.querySelector("#ce").textContent) bad.push("壊れた証明書が通ってしまう"); } }
  await go("X25519"); { const c = [...document.querySelectorAll(".tl circle")].map((x) => x.getAttribute("fill")), t = document.querySelector(".tl").textContent;
    if (c.length < 5 || new Set(c).size !== 1) bad.push("移行を終える点の色がそろっていない: " + [...new Set(c)]); if (!t.includes("少なくとも2033年まで")) bad.push("EU の棒に終了年がない"); if (document.querySelectorAll(".key span").length !== 5) bad.push("凡例がない"); if (!txt().includes("NCSC すべての移行")) bad.push("イギリスの 2 行の名前が同じ"); }
  document.querySelectorAll("#eg button")[0].click(); await go("X25519"); for (const b of document.querySelectorAll("#eg button:not([data-eg=eg4])")) { b.click(); if (!/^[1-9]\d* 件/.test(document.querySelector("#res").innerText)) bad.push("例のクエリが失敗: " + b.innerText); const th = [...document.querySelectorAll("#res th")].map((x) => x.textContent).filter((x) => /^[a-zA-Z]+$/.test(x)); if (th.length) bad.push("表の見出しが日本語でない: " + th); }
  if (document.documentElement.scrollWidth > innerWidth) bad.push("横にはみ出している");
  return bad.length ? { 失敗: bad } : "合格";
})()
