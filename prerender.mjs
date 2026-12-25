// 画面と同じ app.js で答えをあらかじめ描き、静的 HTML にしておく。スクリプトを実行しない読み手(検索ロボット、プレビュー、curl)も同じ答えを読める。
import fs from "node:fs";
const R = new URL("./", import.meta.url), S = new URL("site/", R), tpl = fs.readFileSync(new URL("template.html", R), "utf8"), el = {};
const E = () => ({ value: "", innerHTML: "", textContent: "", dataset: {}, querySelectorAll: () => [] }), html = E();
globalThis.document = { documentElement: html, querySelector: (s) => (el[s] ??= E()), querySelectorAll: () => [] };
globalThis.location = { search: "" };
globalThis.fetch = async (u) => new Response(fs.readFileSync(String(u).startsWith("file:") ? new URL(u) : new URL(String(u), S)), { headers: { "content-type": /wasm$/.test(u) ? "application/wasm" : "text/turtle" } });
const A = await import(new URL("app.js", S)), { esc, say } = A;
if (!A.names.length) throw new Error("app.js がデータを読み込めない: " + el["#load"].textContent);
const put = (f, o) => { const u = new URL(f, S); fs.mkdirSync(new URL("./", u), { recursive: true });
  const h = tpl.replace(/(<(\w+)[^>]*data-t="(\w+)"[^>]*>)(<\/\2>)/g, (_, a, t, k, z) => a + esc(say(k)) + z).replace(/\{\{(\w+)\}\}/g, (_, k) => o[k] ?? "");
  if (/undefined|\[object/.test(h)) throw new Error("空の値が入っている: " + f); fs.writeFileSync(u, h); };
const draw = (name, uri, root) => { if (root) A.noProducts(); html.dataset.root = root; A.answer(name, uri); return el["#ans"].innerHTML; };
const lead = (h) => (h.match(/<p class="lead">([^<]*)/) || [, ""])[1];
const BASE = A.names[0].n.split("name/")[0], h1 = say("h1");
const home = draw("X25519", null, ""); put("index.html", { root: "", title: esc(h1), desc: "暗号の名前を入れると、各国の公式文書に書かれた期限と、そのページまでたどれるオープンデータ", ans: home });
fs.rmSync(new URL("name/", S), { recursive: true, force: true });
for (const x of A.names) { const a = draw(x.label, x.n, "../../"); put(x.n.slice(BASE.length) + ".html", { root: "../../", who: ` data-name="${esc(x.label)}" data-uri="${esc(x.n)}"`, title: esc(`${x.label} | ${h1}`), desc: `${esc(x.label)}: ${lead(a)}`, ans: a }); }
const list = [...Map.groupBy(A.names, (x) => x.registry)].map(([r, L]) => `<h2>${esc(r)} (${L.length}件)</h2><p class="src names">${L.map((x) => `<a href="${esc(x.n.slice(BASE.length))}.html">${esc(x.label)}</a>`).join("\n")}</p>`).join("") + `<h2>${esc(say("osslOn"))} (${A.aliases.length}件)</h2><p>押すと、同じものを指す IANA の登録名のページが開きます。</p><p class="src names">${A.aliases.map((x) => `<a href="${esc(x.n.slice(BASE.length))}.html">${esc(x.label)}</a>`).join("\n")}</p>`;
fs.writeFileSync(new URL("names.html", S), `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(say("list"))} | ${esc(h1)}</title><link rel="stylesheet" href="style.css"></head><body><header><a class="name" href="./">${esc(say("site"))}</a></header><main><h1>${esc(say("list"))}</h1><p>IANA の登録簿にある名前 ${A.names.length}件です。名前ごとのページで期限を見られます。公開鍵暗号を使わない名前には期限がありません。</p>${list}<footer><p><a rel="license" href="https://creativecommons.org/licenses/by/4.0/deed.ja">CC BY 4.0</a> ${esc(say("lic"))}</p><p>${esc(say("keep"))}</p></footer></main></body></html>`);
const J = (n) => JSON.parse(fs.readFileSync(new URL(`data/${n}.json`, R), "utf8")), D = J("documents"), CH = J("changes"), RL = J("releases"), CK = J("checks"), last = CK[0], W = { same: "変わりなし", changed: "変わった", unreadable: "開けなかった" }, ST = { final: "現行", draft: "草案", superseded: "旧版" };
const at = (s) => s.slice(0, 16).replace("T", " "), row = (c) => `<tr>${c.map((x) => `<td>${x}</td>`).join("")}</tr>`, table = (h, r) => `<div class="scroll rec"><table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${r.join("")}</table></div>`;
fs.writeFileSync(new URL("record.html", S), `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(say("record"))} | ${esc(h1)}</title><link rel="stylesheet" href="style.css"></head><body><header><a class="name" href="./">${esc(say("site"))}</a></header><main><h1>${esc(say("record"))}</h1>
<p class="lead">原文 ${Object.keys(last.results).length}件を ${at(last.at)} に点検し、${Object.values(last.results).filter((x) => x === "same").length}件が変わりなしでした。</p><p>PDF は指紋(SHA-256)で、ウェブページは収録した日付の文言が残っているかで比べます。変わっていたら、人が二つの版を読み比べてからデータを直します。別の URL に出た新しい版は、この点検では見つかりません。</p>
<h2>原文</h2>${table(["文書", "版", "発行", "扱い", "点検", "指紋"], Object.entries(D).map(([k, d]) => row([`<a href="${esc(d.url)}">${esc(d.titleJa)}</a>`, esc(d.edition), esc(d.issued), ST[d.status], W[last.results[k]] || "未点検", d.sha256 ? `<code>${d.sha256.slice(0, 12)}…</code>` : "なし"])))}
<h2>版の間で変わった期限 (${CH.length}件)</h2><ul>${CH.map((c) => `<li><p>${esc(c.noteJa)}</p><p class="src"><a href="${esc(D[c.fromDocument].url)}">${esc(D[c.fromDocument].edition)}</a> から <a href="${esc(D[c.toDocument].url)}">${esc(D[c.toDocument].edition)}</a></p></li>`).join("")}</ul>
<h2>データの版</h2>${table(["版", "日付", "内容"], RL.map((r) => row([esc(r.version), esc(r.date), esc(r.ja)])))}
<h2>点検の記録</h2>${table(["日時", "変わりなし", "変わった", "開けなかった"], CK.map((c) => row([at(c.at), ...["same", "changed", "unreadable"].map((s) => Object.values(c.results).filter((x) => x === s).length)])))}<footer><p><a rel="license" href="https://creativecommons.org/licenses/by/4.0/deed.ja">CC BY 4.0</a> ${esc(say("lic"))}</p><p>${esc(say("keep"))}</p></footer></main></body></html>`);
console.log("静的ページ", A.names.length + 3);
