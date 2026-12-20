"""STORE_LISTING.md と画像から、work/提出/ に貼り付け用のシートとファイル一式を作る。"""
import re, html, json, shutil, pathlib
R=pathlib.Path(__file__).resolve().parent.parent; O=R/'work/提出'
V=json.loads((R/'manifest.json').read_text())['version']
en,ja=(R/'STORE_LISTING.md').read_text().split('# Chrome Web Store Listing Draft - Japanese')
def sec(s,h): return re.search(rf'^## {re.escape(h)}\n\n(.*?)(?=\n## |\n---|\Z)',s,re.S|re.M).group(1).strip()
desc=lambda s: sec(s,'Detailed Description')+'\n\n'+sec(s,'Item Introduction and Installation Benefits')
perm=dict(re.findall(r'^- (?:`(\w+)`|Host permissions)[^:\n]*(?:\([^)]*\))?: (.*)$',sec(en,'Permission Justification'),re.M))
perm={(k or 'host'):v[0].upper()+v[1:].replace('`','') for k,v in perm.items()}
need=json.loads((R/'manifest.json').read_text())['permissions']; assert set(need)|{'host'}==set(perm),perm.keys()
shutil.rmtree(O,ignore_errors=True); (O/'英語').mkdir(parents=True); (O/'日本語').mkdir()
shutil.copy(R/f'dist/DiffPixel-{V}.zip',O)
for n in range(1,6): shutil.copy(R/f'store-screenshots/slide{n}.png',O/f'英語/{n}.png'); shutil.copy(R/f'store-screenshots/slide{n}_ja.png',O/f'日本語/{n}.png')
for k,d in(('small','440x280'),('marquee','1400x560')): shutil.copy(R/f'store-promo/diffpixel-promo-{k}-en.png',O/f'宣伝_{d}.png')
i=0
def box(label,text,lang='en'):
    global i; i+=1
    return f'<div class="f"><div class="h"><h3 id="h{i}">{label}</h3><button type="button" data-c="t{i}" aria-describedby="h{i}">コピー</button></div><pre id="t{i}" lang="{lang}" tabindex="0">{html.escape(text)}</pre></div>'
P=[('ZIPを入れる（パッケージ／Package）',f'<p>「新しいパッケージをアップロード（Upload new package）」で <b>DiffPixel-{V}.zip</b> を選びます。</p>'),
('英語の掲載情報（ストアの掲載情報／Store listing）','<p>上の言語の選択を <b>English</b> にします。前の画像は消し、<b>英語</b> フォルダの 1〜5 を番号順に入れます。</p>'+box('詳細な説明（Description）',desc(en))),
('日本語の掲載情報','<p>言語の選択を <b>日本語</b> に切り替えます。前の画像は消し、<b>日本語</b> フォルダの 1〜5 を番号順に入れます。</p>'+box('詳細な説明（Description）',desc(ja),'ja')),
('宣伝用の画像','<p>小さいタイルに <b>宣伝_440x280.png</b>、マーキーに <b>宣伝_1400x560.png</b> を入れます。全言語で1組だけなので、英語版にしています。</p>'),
('権限の説明（プライバシーへの取り組み／Privacy practices）','<p>すでに入っている欄は、下の文と違うときだけ差し替えます。リモートコードは「使用していない」、収集するデータは「なし」のまま変わりません。</p>'+box('単一用途（Single purpose）',sec(en,'Single Purpose'))+''.join(box(k,perm[k]) for k in need)+box('ホスト権限（Host permission）',perm['host'])+box('プライバシーポリシーのURL','https://diffpixel.ritastella.com/privacy.html')),
('審査に出す','<p>「審査のため送信（Submit for review）」を押すと、確認の画面が出ます。<b>審査に通ったら自動で公開する、のチェックを外して</b>から送ります。通ったあと30日以内に、HPの公開と合わせて自分で公開できます。</p>')]
body=''.join(f'<section><h2><label><input type="checkbox"> {n}. {t}</label></h2>{b}</section>' for n,(t,b) in enumerate(P,1))
(O/'提出シート.html').write_text(f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DiffPixel {V} 提出シート</title><style>
*{{box-sizing:border-box}}body{{margin:0 auto;max-width:860px;padding:40px 24px 96px;color:#14171f;font:400 17px/1.75 "Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif;overflow-wrap:anywhere}}
h1{{font-size:32px;line-height:1.35}}h2{{font-size:21px;line-height:1.5;margin:0}}h3{{font-size:17px;margin:0}}section{{border-top:1px solid #14171f;padding:24px 0}}a{{color:#05c}}label{{cursor:pointer}}input{{width:20px;height:20px;vertical-align:-3px;accent-color:#05c}}
.f{{margin-top:20px}}.h{{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:8px}}button{{min-width:128px;min-height:44px;border:1px solid #05c;border-radius:4px;background:#05c;color:#fff;font:inherit;font-weight:700;cursor:pointer}}button:hover{{background:#0047ab}}:focus-visible{{outline:3px solid #14171f;outline-offset:3px}}
pre{{margin:0;padding:16px;background:#f2f3f8;border-radius:4px;font:inherit;font-size:16px;line-height:1.65;white-space:pre-wrap;max-height:280px;overflow:auto}}</style></head><body>
<h1>DiffPixel {V} 提出シート</h1><p><a href="https://chrome.google.com/webstore/devconsole">Chrome ウェブストアの管理画面</a>を開き、上から順に進めます。画像とZIPは、このシートと同じフォルダにあります。欄の名前は、管理画面の表示と少し違うことがあります。</p>
{body}<script>document.addEventListener('click',async e=>{{const b=e.target.closest('[data-c]');if(!b)return;const p=document.getElementById(b.dataset.c);try{{await navigator.clipboard.writeText(p.textContent);b.textContent='コピーしました'}}catch{{getSelection().selectAllChildren(p);b.textContent='選択しました'}}setTimeout(()=>b.textContent='コピー',1800)}})</script></body></html>''')
print(len(desc(en)),len(desc(ja)),{k:len(v) for k,v in perm.items()})
