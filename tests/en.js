(async () => {
  const w = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 150 && document.querySelector("#sq").hidden; i++) await w(100);
  const bad = [], first = document.querySelector("main").innerText.replace(/日本語/g, ""), CJK = /[\u3001-\u303f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af][^\n]*/g;
  if (!/Bitcoin[\s\S]*Signal Protocol/.test(first)) bad.push("最初の画面の製品"); for (const m of new Set(first.replace(/(表 \d+|第1 4\(4\)④ア), p\. \d+/g, "").match(CJK) || [])) bad.push("最初の画面: " + m.slice(0, 60));
  for (const n of ["X25519", "RSA", "RSA-1024", "ECDHE-RSA-AES128-GCM-SHA256", "AES128-SHA", "ML-DSA-44", "X25519MLKEM768", "ssh-dss", "ES256K", "RSA-2048", "ssh-ed25519", "ssh-rsa", "ecdsa-sha2-nistp256", "TLS_RSA_WITH_AES_128_GCM_SHA256", "TLS_DHE_RSA_WITH_AES_128_GCM_SHA256", "ECDSA", "nope"]) {
    document.querySelector("#q").value = n; document.querySelector("#f").requestSubmit(); await w(30);
    const t = document.querySelector("#ans").innerText.replace(/(表 \d+|第1 4\(4\)④ア), p\. \d+/g, "");  // 日本の文書内の位置は原文の表記のままにする
    for (const x of bars()) bad.push(`${n}: ${x}`); if (t.length < 15 || /undefined|\{\w\}/.test(t)) bad.push(`${n}: 空の値`); for (const m of new Set(t.match(CJK) || [])) bad.push(`${n}: ${m.slice(0, 60)}`);
  }
  document.querySelector("#exc").click(); await w(300); for (const x of bars()) bad.push(`サンプル証明書: ${x}`);
  for (const b of document.querySelectorAll("#eg button:not([data-eg=eg4])")) { b.click(); for (const m of new Set(document.querySelector("#res").innerText.replace(/(表 \d+|第1 4\(4\)④ア), p\. \d+/g, "").match(CJK) || [])) bad.push(`${b.innerText}: ${m.slice(0, 40)}`); }
  return bad.length ? { 失敗: bad.slice(0, 12) } : "合格";
})()
