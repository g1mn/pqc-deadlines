# この暗号、いつまで使える？ 暗号の期限データ

設定やログに出てくる暗号の名前(`X25519`、`ECDHE-RSA-AES128-GCM-SHA256` など)から、日本、アメリカ、EU、イギリス、韓国の公式文書に書かれた期限を引けるオープンデータです。
期限には、原文の版、ページ番号、リンクが一件ずつ付いています。
データは Turtle、JSON-LD、CSV で配り、画面(`site/`)も同じデータだけで動きます。

**画面を開く: https://g1mn.github.io/pqc-deadlines/**

[![X25519 を調べた画面。移行を終える目標は、アメリカ2030年、イギリス2031年、韓国2031年、日本2035年](screen.png)](https://g1mn.github.io/pqc-deadlines/)

| 入っているもの | 件数 | 元のファイル |
|---|---|---|
| IANA 登録簿の名前 | 646 | `data/identifiers.json` |
| OpenSSL での名前(登録名につないだもの) | 167 | `data/aliases.json` |
| 公式文書 | 13 | `data/documents.json` |
| 期限 | 60 | `data/milestones.json` |
| 期限のない推奨、許可、非推奨の記載 | 11 | `data/listings.json` |
| 版が変わって期限が動いた記録 | 6 | `data/changes.json` |

## もう一度作る

必要なもの: Python 3.12 以上、Node.js 21 以上、curl。原文との照合には `pdftotext`(Poppler)、画面の試験には Google Chrome も使います。

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python build.py
```

`build.py` は `data/` を読み、形の検査(SHACL)に通ったときだけ `out/` と `site/` を書き出します。データを変えていなければ、できるファイルは配布しているものと同じです。

画面は次のコマンドで開きます。アドレスは http://127.0.0.1:8797/ です。

```bash
python3 -m http.server 8797 --bind 127.0.0.1 -d site
```

検査は次の四行です。原文の PDF はこのリポジトリに入れていないので、最初に各機関のサイトから受け取ります。「開けない」と出た文書は、表示されたアドレスをブラウザで開いて保存し、出た名前で `source/` に置いてください。機械での受け取りを断るサイトがあります。

```bash
python3 fetch_sources.py             # 原文を source/ に保存する。指紋(SHA-256)が違う PDF は保存しない
python3 check_sources.py             # 書いたページに、その日付と方式の名前が本当にあるか
.venv/bin/python tests/static.py     # 名前、リンク、文字の抜け
bash tests/run.sh                    # 画面の答え(上のサーバーを動かしたまま、別の端末で)
```

## 原文が変わったら

1. `python3 watch_sources.py` で、13点が変わったかどうかを調べます。PDF は指紋で、ウェブページは日付の文言が残っているかで比べます。結果は `data/checks.json` に残り、記録のページに出ます。データは自動では書き換えません。
2. 「変わった」と出たら、二つの版を人が読みます。この点検は同じアドレスのファイルしか見ません。新しい版が別のアドレスで出ていないか、各機関の一覧も開いて確かめてください。
3. 新しい版を `data/documents.json` に足します。前の版は消さず、`status` を `superseded` にして、新しい版の `replaces` に前の版の名前を書きます。
4. 期限を `data/milestones.json` に足します。`page` は印刷されたページ番号、`stated` は原文の日付の文言です。期限のない記載は `data/listings.json` に入れます。
5. 期限が動いていたら、前と後の `id` と、両方の版で確かめられる場所を `data/changes.json` に書きます。
6. `data/releases.json` の先頭に、版の番号、日付、変えた内容を書きます。
7. `fetch_sources.py`、`check_sources.py`、`build.py`、`tests/static.py`、`tests/run.sh` の順に動かします。`check_sources.py` で一件でも失敗したら公開しません。

IANA の名前が増えたときは、次の順に動かします。

```bash
python3 fetch_sources.py --iana      # IANA の表8個を受け取り直す
python3 identifiers.py               # 名前から用途、方式、鍵の大きさを読み取る
python3 aliases.py                   # OpenSSL での名前をつなぎ直す
.venv/bin/python build.py
```

OpenSSL の新しい版に合わせるときは、`source/openssl/` の二つのファイルを次のコマンドの出力に置き換えてから `aliases.py` を動かします。暗号スイートは同じ番号を持つ登録名に、ほかは OID と RFC の表で確かめた登録名につなぎます。つづりが似ているだけではつなぎません。

```bash
openssl ciphers -V -stdname 'ALL:COMPLEMENTOFALL:@SECLEVEL=0' > source/openssl/ciphers.txt
openssl list -objects > source/openssl/objects.txt
```

## 引き継ぐ

- 応募後1年間は管理を続け、原文を毎週自動で点検します。
- 管理が終わっても、CC BY 4.0 なので、だれでもこのリポジトリを写して続けられます。最後に点検した日は、記録のページに残ります。
- データの識別子は `https://w3id.org/pqc-deadlines/` で始まります。w3id.org は転送だけをするサービスなので、置き場所が変わっても、転送先を書き換えれば識別子は変わりません。引き継ぐ人は w3id.org のリポジトリに転送先の変更を申し込みます。
- 別の識別子で始めるときは、`config.json` の `base` を変えて `build.py` を動かします。
- 利用条件と管理期間の文は `data/terms.json` にあります。引き継いだら書き換えてください。

## このデータの限界

- 載せているのは、五つの国と地域の13点の文書です。ここに期限がない名前にも、ほかの文書に期限があるかもしれません。
- 名前と期限の対応づけと日本語の説明は私たちが作ったもので、公式の訳や、基準への適合の保証ではありません。使うかどうかを決めるときは、リンク先の原文を確かめてください。
- `TLS_ECDHE_RSA_…` のように鍵の大きさが決まらない名前では、強度ごとの期限を並べます。実際の大きさは設定や証明書で確かめてください。

## ほかの資料とのちがい

暗号の期限の一覧は PostQuantumSecurity.org、QuantumCrypto.dev、DeployQuantum、The PQ Ledger にもあります。このデータは、設定やログに出てくる名前から引けて、原文のページまで戻れて、RDF でほかのデータとつなげます。

## 利用条件

このデータは CC BY 4.0 で使えます。出典に「暗号の期限データ」と書いてください。この条件は私たちが作ったデータだけに当てはまります。引用した原文の文書の権利は、各機関にあります。

スクリプト(`*.py`、`*.mjs`、`site/app.js`、`tests/`)は MIT License です(`LICENSE-MIT`)。`site/lib/` は Oxigraph(MIT)です。IANA の表は CC0 です。`source/openssl/` の二つのファイルは OpenSSL 4.1.1 のコマンドの出力で、OpenSSL は Apache License 2.0 で配布されています。

## In English

Look up a cryptographic name as it appears in a config file or a log, and see the deadlines that official documents from Japan, the US, the EU, the UK and South Korea give for it. Every deadline carries the edition, the page number and a link. The data comes as Turtle, JSON-LD and CSV. Open it at https://g1mn.github.io/pqc-deadlines/.

To rebuild it, run the three commands under 「もう一度作る」. `build.py` writes `out/` and `site/` only if the data passes its SHACL shapes. `watch_sources.py` reports source documents that changed, and a person then reads both editions and records the difference in `data/changes.json`. The data covers 13 documents, so a missing deadline does not mean that none exists. Licence: CC BY 4.0 for the data, credit “Crypto deadline data”; MIT for the scripts.
