#!/bin/bash
# 画面の答えのテスト。先に build.py を実行し、site/ をポート 8797 で配信しておく。
cd "$(dirname "$0")" || exit 1; U=${URL_:-http://127.0.0.1:8797/} O=${OUT:-/tmp/lod}
certs=$(python3 -I -c 'import glob,json,os;print(json.dumps({os.path.basename(f)[:-4]:open(f).read() for f in glob.glob("certs/*.pem")}))')
one() { local out; out=$(URL_=$1 ACT=$2 READ=1 OUT=$3 node page.mjs) && echo "$out" && [ "$(grep -c '"合格"' <<<"$out")" = 2 ]; }
one "$U?lang=en" "$(cat bars.js en.js)" "$O-en" & en=$!
one "$U" "window.CERTS=$certs;$(cat bars.js answers.js)" "$O"; ja=$?
wait $en && [ $ja = 0 ]
