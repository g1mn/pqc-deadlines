// 画面を 2 通りの幅で開き、ACT のコードをページ内で実行して結果を出力し、画面を保存する。
//   URL_=<アドレス> ACT='<コード>' OUT=<保存名> node tests/page.mjs     (READ: 1.2 秒後にもう一度評価する式、FULL=1: 縦長の画面全体)
// 外部パッケージなしで、インストール済みの Chrome を使う(Node 22 以上)。場所は環境変数 CHROME で変える。
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { URL_, ACT, READ = "1", OUT, FULL } = process.env;
if (!URL_ || !ACT || !OUT) { console.error("URL_、ACT、OUT が必要です"); process.exit(2); }
const CHROME = process.env.CHROME || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "page-check-"))}`,
  "--no-first-run", "--window-size=1440,1000", "about:blank"], { stdio: "ignore" });
let up; for (let i = 0; i < 200 && !up; i++) { try { up = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await sleep(200); } }
if (!up) { chrome.kill(); console.error(`Chrome が起動しない (${CHROME})`); process.exit(2); }
const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl), waiting = new Map(); let id = 0;
ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
await new Promise((r) => (ws.onopen = r));
const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send("Page.enable");
for (const [width, height] of [[1440, 1000], [390, 844]]) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send("Page.navigate", { url: URL_ });
  for (let i = 0; i < 100; i++) { await sleep(150); if ((await ev("document.readyState")) === "complete") break; }
  await sleep(900);
  console.log(width, JSON.stringify(await ev(ACT))); await sleep(1200);
  console.log(JSON.stringify(await ev(READ)));
  const clip = FULL ? { clip: { x: 0, y: 0, width, height: Math.min(4200, await ev("document.documentElement.scrollHeight")), scale: 1 } } : {};
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!FULL, ...clip });
  writeFileSync(`${OUT}-${width}.png`, Buffer.from(shot.result.data, "base64"));
}
ws.close(); chrome.kill();
