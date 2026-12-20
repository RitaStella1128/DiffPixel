#!/bin/zsh
# 組み立て → 画面・操作・リンク・静的点検を同時に → 動きの計数と録画。1つでも失敗したら終了コード1
cd "$(dirname "$0")/.."; R=$PWD; S=/Users/Ryusei/.claude/skills/app-product-hp/scripts; T=$(mktemp -d); F=0
python3 work/組む.py && python3 work/撮影/書き出す.py || exit 1
mkdir -p work/完成 $T/a $T/b
typeset -A P
run(){ local n=$1; shift; "$@" >$T/$n.log 2>&1 &
  local id=$!; P[$n]=$id; }
join(){ for n in "$@"; do wait $P[$n]; local c=$?; echo "== $n 終了コード $c"; [ $c -ne 0 ] && F=1; grep -v '^OK' $T/$n.log; echo "   OK行: $(grep -c '^OK' $T/$n.log)"; done; P=(); }
links(){ local f=0; for u in $(grep -ohE 'href="https://[^"]+"' site/*.html | sed 's/href="//;s/"$//;s/&amp;/\&/g' | grep -v diffpixel.ritastella.com | grep -vE '^https://fonts\.(googleapis|gstatic)\.com$' | sort -u); do r=$(curl -sL -o /dev/null --max-time 25 -w '%{http_code} %{url_effective}' "$u"); echo "$r <- $u"; [[ $r == 200* ]] || f=1; done; return $f; }
run shots_home node $S/shoot.cjs $T/a "site=file://$R/site/index.html#ja" "en=file://$R/site/index.html#en"
run shots_docs node $S/shoot.cjs $T/b "manual=file://$R/site/manual.html#ja" "privacy=file://$R/site/privacy.html#ja"
run test node work/操作テスト.cjs
run static node $S/product_check.cjs site work/静的点検.md
run links links
run claims node work/主張テスト.cjs
join shots_home shots_docs test static links claims
cp $T/test.log work/操作テスト結果.txt; cp $T/claims.log work/主張テスト結果.txt
cat $T/a/_log.tsv $T/b/_log.tsv > work/完成/_log.tsv; cp $T/[ab]/*.png work/完成/
run motion node $S/motion_count.cjs work/完成 "site=file://$R/site/index.html#ja"
run record node $S/record.cjs site/index.html work/動き_録画.mp4 pc manual.html privacy.html
join motion record
cat work/完成/_motion.tsv
python3 $S/sheet.py work/完成/シルエット.png --cols 2 --width 180 --height 140 "参考=work/参考/perfectpixel_pc_fv.png" "完成=work/完成/site_pc_fv.png" || F=1
python3 $S/sheet.py work/比較_参考と完成.png --cols 2 --width 720 --height 1100 "参考=work/参考/perfectpixel_pc_full.png" "完成=work/完成/site_pc_full.png" || F=1
rm -rf $T; exit $F
