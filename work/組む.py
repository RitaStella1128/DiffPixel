"""docs/ のHTMLを組む。文章はこのファイル、マニュアルと規約の本文は work/元/（旧HP）から引き継ぐ。 使い方: python3 work/組む.py"""
import re, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; OUT = R/'docs'
STORE = 'https://chromewebstore.google.com/detail/eemgphmnhbckaohalcbcamgbpcpnokfh'
GH = 'https://github.com/RitaStella1128/DiffPixel'; SITE = 'https://diffpixel.ritastella.com/'
def pic(n, l, alt, eager=False, cls='', dim=(2880,1360)):
    a = 'fetchpriority="high"' if eager else 'loading="lazy"'
    c = f' class="{cls}"' if cls else ''
    return f'<picture{c}><source media="(max-width:500px)" srcset="img/{n}-{l}-sp.webp" width="{764 if n[0]=="n" else 780}" height="1880"><img src="img/{n}-{l}-pc.webp" width="{dim[0]}" height="{dim[1]}" alt="{alt}" {a}></picture>'
def L(ja, en): return f'<span data-l="ja">{ja}</span><span data-l="en">{en}</span>'

def page(name, title, desc, main, home=False, extra=''):
    url = SITE + ('' if home else name)
    cur = lambda n: ' aria-current="page"' if n == name else ''
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title[1]}</title>
<meta name="description" content="{desc[1]}">
<script>(function(h,n){{document.documentElement.lang=/^ja(-|$)/.test(h)?'ja':/^en(-|$)/.test(h)||/^(demo|workflow|how|capabilities|features|privacy|contact)$/.test(h)?'en':/^ja/i.test(n)?'ja':'en'}})(location.hash.slice(1),navigator.language)</script>
<link rel="canonical" href="{url}">
<link rel="icon" type="image/png" sizes="32x32" href="icons/icon32.png">
<link rel="icon" type="image/png" sizes="16x16" href="icons/icon16.png">
<link rel="apple-touch-icon" href="icons/icon128.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="DiffPixel">
<meta property="og:title" content="{title[1]}"><meta property="og:description" content="{desc[1]}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}img/og.png">
<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="ja_JP"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LINE+Seed+JP:wght@400;700;800&display=swap">
<link rel="stylesheet" href="style.css?v=1">{extra}
</head>
<body data-title-ja="{title[0]}" data-title-en="{title[1]}" data-desc-ja="{desc[0]}" data-desc-en="{desc[1]}">
<a class="skip" href="#main">{L('本文へ','Skip to content')}</a>
<header class="top w">
<a class="brand" href="./" data-page="./"><img src="icons/icon128.png" alt="" width="30" height="30">DiffPixel</a>
<nav aria-label="Main"><a href="./" data-page="./"{cur('index.html')}>{L('トップ','Home')}</a><a href="manual.html" data-page="manual.html"{cur('manual.html')}>{L('マニュアル','Manual')}</a><a href="privacy.html" data-page="privacy.html"{cur('privacy.html')}>{L('プライバシー','Privacy')}</a></nav>
<div class="lang" role="group" aria-label="Language"><button type="button" data-lang="ja" aria-pressed="false" lang="ja" aria-label="日本語">JA</button><button type="button" data-lang="en" aria-pressed="true" lang="en" aria-label="English">EN</button></div>
<a class="b" href="{STORE}">{L('Chrome に追加','Add to Chrome')}</a>
</header>
<main id="main" tabindex="-1">
{main}
</main>
<footer class="w"><a href="manual.html" data-page="manual.html">{L('マニュアル','Manual')}</a><a href="privacy.html" data-page="privacy.html">{L('プライバシーポリシー','Privacy policy')}</a><a href="{GH}">GitHub</a><a href="https://ritastella.com">{L('作者のサイト','Maker’s site')}</a><p>{L('バージョン 1.2.0','Version 1.2.0')}　© 2026 DiffPixel</p></footer>
<script src="site.js?v=1"></script>
</body>
</html>
'''
    (OUT/name).write_text(html)

T = {
'ja': dict(
 h1='合えば、黒。<br>ズレだけが、残る。', lead='デザイン画像を実際のページに重ねて、実装のズレを見つけるChrome拡張機能です。デザインどおりに組んだページを、公開前に確かめる人のために作りました。',
 add='Chrome に追加', free='無料。登録もいりません。パソコンのChromeで使えます。', seg=('重ねる','差分'), seglabel='見え方の切り替え', cap='見本のページで、実際の拡張機能を動かして撮影しています。',
 alt=dict(add='画像を入れる前。予約ページの上に、画像の追加を待つDiffPixelのパネルが出ている', overlay='デザイン画像を半透明で重ねた予約ページ。ボタンと席の4列目が二重に見える', diff='差分表示。一致した所は黒く、ずれたボタン、入力欄の下線、席の4列目だけに色が残っている', fixed='ズレを直した後の差分表示。パネル以外は全部黒い'),
 s2='重ねて、差分を見て、直す。', s2p='「ほぼ合っている」ページに残った数pxは、デザインと見比べても見落としがちです。DiffPixelなら、ページの上にデザインを置いたまま確かめられます。',
 tabs=[('add','1. 画像を入れる','拡張機能のアイコンを押すと、ページの上にパネルが出ます。デザイン画像は、ファイルを選ぶ、ドロップする、貼り付ける、のどれでも入れられます。'),
  ('overlay','2. 重ねる','画像は半透明で重なります。位置と倍率を合わせると、ズレている所が二重に見えてきます。'),
  ('diff','3. 差分を見る','合成を「差の絶対値」、不透明度を100%にします。一致した所は黒くなり、違う所に色が残ります。'),
  ('fixed','4. 直して確かめる','CSSを直してページを再読み込みしても、重ねた画像と設定は残っています。違いがなくなれば、ページは全部黒くなります。')],
 note='残る色は、元の色の差で決まります。薄い灰色のように差が小さい所は暗く残るので、「重ねる」に戻して見比べてください。', manual='使い方を読む',
 s3='1pxずつ、合わせる。', s3p='重ねた画像は、矢印キーで1px、Shiftを押しながらなら10px動きます。下のボタンで、4pxずれた画像を合わせてみてください。', nl='← 左へ1px', nr='右へ1px →', nalt=lambda n: f'重ねた画像が左に{n}pxずれた差分表示。文字と席の縁に色が残っている',
 s4='調整は、ページの上のパネルで。', palt=('明るいテーマのパネル。レイヤー、名前、合成、不透明度、X、Y、スケール、グリッドが並ぶ','暗いテーマのパネル。並びは明るいテーマと同じ'),
 dl=[('複数の画像を重ねる','状態違いや画面幅違いの画像をレイヤーとして持てます。並べ替え、固定、非表示、削除はレイヤーごとに。'),('見え方を変える','不透明度、位置、倍率を数値で指定できます。合成は8種類から選べます。'),('余白を測る','2〜128px幅のグリッドをページ全体に重ねられます。'),('続きから始める','画像と設定はサイトごとに端末へ保存され、開き直すと元の状態に戻ります。')],
 s5='使う前に', facts=[('料金','無料です。登録も、有料プランもありません。'),('必要なもの','パソコンのChrome。'),('使えるページ','http と https のページ。手元のHTMLファイルは、拡張機能の設定で「ファイルの URL へのアクセスを許可する」をオンにすると使えます。Chromeの設定画面などでは動きません。'),('求める権限','すべてのサイトへのアクセスを求めます。どのページで使うかを先に決められないためです。パネルの表示と、再読み込み後の復元に使います。'),('表示言語','日本語と英語。')],
 s6='画像は、あなたの端末から出ません。', s6p='重ねた画像も設定も、保存先は端末内のChromeです。DiffPixelは画像やページの内容を外部へ送らず、アクセス解析も広告も入れていません。', s6a='プライバシーポリシーを読む',
 s7='ズレがなくなると、<br>画面は黒だけになります。'),
'en': dict(
 h1='Matches go black.<br>Only the drift stays.', lead='A Chrome extension that lays your design over the real page, so you can find what drifted. Made for people who build from a design and check the page before it ships.',
 add='Add to Chrome', free='Free. No account. Works in Chrome on a computer.', seg=('Overlay','Difference'), seglabel='Switch the view', cap='Captured from the real extension running on a sample page.',
 alt=dict(add='Before adding an image: the DiffPixel panel waits for a file on top of a booking page', overlay='The booking page with the design laid over it at half opacity. The button and the fourth row of seats look doubled', diff='Difference view. Matching areas are black; color remains only on the shifted button, the edge of an input and the fourth row of seats', fixed='Difference view after the fix. Everything except the panel is black'),
 s2='Overlay, check the difference, fix.', s2p='The last few pixels on an “almost right” page are easy to miss when you compare side by side. With DiffPixel, the design stays on top of the page while you check.',
 tabs=[('add','1. Add an image','Click the extension icon and a panel opens on the page. Choose a design image, drop it in, or paste it.'),
  ('overlay','2. Overlay','The image sits on the page at half opacity. Match its position and scale, and anything out of place looks doubled.'),
  ('diff','3. See the difference','Set Blend to Difference and Opacity to 100%. Matching areas turn black, and color stays where something differs.'),
  ('fixed','4. Fix and check again','Edit your CSS and reload. The image and settings are still there. When nothing differs, the whole page is black.')],
 note='The color that stays depends on how far apart the two colors are. Small differences, such as pale gray, stay dark, so switch back to the overlay to compare those.', manual='Read the manual',
 s3='Line it up, 1px at a time.', s3p='Arrow keys move the image by 1px, or 10px with Shift. Use the buttons below to line up an image that is 4px off.', nl='← Left 1px', nr='Right 1px →', nalt=lambda n: f'Difference view with the image {n}px too far left. Color remains along the edges of text and seats',
 s4='Adjust it from a panel on the page.', palt=('The panel in its light theme, with layers, name, blend, opacity, X, Y, scale and grid','The panel in its dark theme, with the same controls'),
 dl=[('Stack several images','Keep other states or screen widths as layers. Reorder, lock, hide or remove each one.'),('Change how it blends','Set opacity, position and scale by number, and choose from eight blend modes.'),('Measure spacing','Lay a grid over the whole page, from 2px to 128px.'),('Pick up where you left off','Images and settings are saved on your device for each site and come back when you reopen it.')],
 s5='Before you install', facts=[('Price','Free. No account and no paid plan.'),('What you need','Chrome on a computer.'),('Where it works','http and https pages. For local HTML files, turn on “Allow access to file URLs” in the extension’s settings. It does not run on Chrome’s own pages, such as Settings.'),('Permissions','It asks for access to all sites, because it cannot know in advance which page you will check. The access is used to show the panel and bring it back after a reload.'),('Languages','English and Japanese.')],
 s6='Your images stay on your device.', s6p='Images and settings are stored inside Chrome on your device. DiffPixel does not send images or page contents anywhere, and has no analytics or ads.', s6a='Read the privacy policy',
 s7='When nothing is off,<br>all you see is black.')}

def home(l):
    t = T[l]; p = 'ja-' if l == 'ja' else ''; A = t['alt']
    tabs = ''.join(f'<button type="button" role="tab" id="{l}-t{i}" aria-controls="{l}-p{i}" aria-selected="{str(i==0).lower()}" tabindex="{0 if i==0 else -1}">{h}</button>' for i,(n,h,x) in enumerate(t['tabs']))
    panes = ''.join(f'<div class="pane" role="tabpanel" id="{l}-p{i}" aria-labelledby="{l}-t{i}"{"" if i==0 else " hidden"}><p>{x}</p>{pic(n,l,A[n])}</div>' for i,(n,h,x) in enumerate(t['tabs']))
    frames = ''.join(pic(f'n{n}', l, t['nalt'](n) if n else A['fixed'], cls='on' if n==4 else '', dim=(2864,1360)) for n in (4,3,2,1,0))
    dl = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in t['dl']); facts = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in t['facts'])
    crop = lambda th,alt: f'<img src="img/panel-{l}-{th}.webp" width="752" height="1114" alt="{alt}" loading="lazy">'
    return f'''<div data-l="{l}" lang="{l}">
<section id="{p}demo" aria-labelledby="{l}-h1">
<div class="hero w"><h1 id="{l}-h1">{t['h1']}</h1><div class="buy"><p>{t['lead']}</p><a class="b" href="{STORE}">{t['add']}</a><p>{t['free']}</p></div></div>
<div class="bar w"><div class="seg" role="group" aria-label="{t['seglabel']}" data-for="{l}-stage"><button type="button" value="overlay" aria-pressed="false">{t['seg'][0]}</button><button type="button" value="diff" aria-pressed="true">{t['seg'][1]}</button></div><p>{t['cap']}</p></div>
<div class="stage" id="{l}-stage">{pic('diff',l,A['diff'],True)}{pic('overlay',l,A['overlay'],True,'over')}</div>
</section>
<section class="sec w" id="{p}workflow" aria-labelledby="{l}-h2"><div class="intro"><h2 id="{l}-h2">{t['s2']}</h2><p>{t['s2p']}</p></div>
<div class="tabs" role="tablist" aria-labelledby="{l}-h2">{tabs}</div>{panes}
<div class="after"><p>{t['note']}</p><a class="b b2" href="manual.html#{l}">{t['manual']}</a></div></section>
<section class="k" aria-labelledby="{l}-h3"><div class="w intro" style="padding-top:var(--gap);margin-bottom:24px"><h2 id="{l}-h3">{t['s3']}</h2><p>{t['s3p']}</p>
<div class="nudge" data-for="{l}-frames"><button type="button" aria-disabled="true">{t['nl']}</button><button type="button" aria-disabled="false">{t['nr']}</button><output aria-live="polite">X −4px</output></div></div>
<div class="frames" id="{l}-frames">{frames}</div></section>
<section class="sec w" id="{p}capabilities" aria-labelledby="{l}-h4"><div class="intro"><h2 id="{l}-h4">{t['s4']}</h2></div><div class="panel"><div class="shots">{crop('light',t['palt'][0])}{crop('dark',t['palt'][1])}</div><dl>{dl}</dl></div></section>
<section class="sec w pale" aria-labelledby="{l}-h5"><div class="intro"><h2 id="{l}-h5">{t['s5']}</h2></div><dl class="facts">{facts}</dl></section>
<section class="sec w" id="{p}privacy" aria-labelledby="{l}-h6"><div class="intro" style="margin:0"><h2 id="{l}-h6">{t['s6']}</h2><p>{t['s6p']}</p><p><a href="privacy.html#{l}">{t['s6a']}</a></p></div></section>
<section class="k end" id="{p}contact" aria-labelledby="{l}-h7"><div class="say w"><h2 id="{l}-h7">{t['s7']}</h2><a class="b" href="{STORE}">{t['add']}</a><p>{t['free']}</p></div>{pic('fixed',l,A['fixed'])}</section>
</div>'''

title=('DiffPixel — デザイン画像をページに重ねて、実装のズレを見つける','DiffPixel — Lay your design over the live page and find what drifted')
desc=('デザイン画像を実際のページに重ねて、実装のズレを見つける無料のChrome拡張機能。登録不要で、画像と設定は端末内に保存されます。','A free Chrome extension that lays your design image over the live page so you can find what drifted. No account, and images stay on your device.')
ld={"@context":"https://schema.org","@type":"SoftwareApplication","name":"DiffPixel","applicationCategory":"DeveloperApplication","applicationSubCategory":"Browser Extension","operatingSystem":"Google Chrome","softwareVersion":"1.2.0","url":SITE,"downloadUrl":STORE,"image":SITE+"img/og.png","description":desc[1],"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"inLanguage":["en","ja"]}
page('index.html',title,desc,home('ja')+'\n'+home('en'),True,'\n<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>')

def article(src, l):
    s = (R/'work/元'/src).read_text(); m = re.search(rf'<div data-lang-panel="{l}"[^>]*>\s*<article[^>]*>(.*?)</article>', s, re.S); a = m.group(1)
    a = re.sub(r'\s*<p class="eyebrow">.*?</p>','',a); a = a.replace(' class="doc-head"','').replace(' class="doc-lead"','').replace(' class="doc-toc"','').replace(' class="doc-note"','').replace(' class="doc-table"','').replace(' class="doc-media"','')
    a = re.sub(r'\s*<p class="doc-links">.*?</p>','',a,flags=re.S); assert a.count('</nav>') == 1
    return a.replace('</nav>','</nav><div>')+'</div>'
def swap(s, pairs):
    for a,b in pairs:
        assert a in s, a
        s = s.replace(a,b)
    return s
def figs(a, l, caps):
    it = iter(caps)
    def f(_): n,c = next(it); return f'<figure>{pic(n,l,T[l]["alt"][n])}<figcaption>{c}</figcaption></figure>'
    a, n = re.subn(r'<figure>.*?</figure>', f, a, flags=re.S); assert n == len(caps); return a
mj = figs(article('manual.html','ja'),'ja',[('add','パネルを開いた直後。まだ画像は入っていません'),('overlay','画像を入れて、半透明で重ねた状態'),('diff','合成を「差の絶対値」、不透明度を100%にした状態')])
mj = swap(mj,[('<p class="doc-meta">全6章 · Chrome 拡張機能 · ローカル動作</p>',''),('最初の参照画像から最後の1px確認まで、DiffPixelのワークフローを順番に説明します。','パネルを開いてから、画像を重ね、ズレを確かめるまでの操作を順に説明します。'),('リズムを測る','グリッドで余白を確かめる'),('1pxずつ整列する','位置と見え方を合わせる'),('同じ状態へ戻る','保存と復元'),('反転、差分、乗算','反転、差の絶対値、乗算'),('実装ページをレイアウトシステムと比較します','ページの余白と見比べます'),('<strong>追加</strong>から','<strong>画像を追加</strong>から'),('太陽/月ボタンでライト/ダークテーマを切り替えられます。言語メニュー','パネルの一番下にある<strong>テーマ</strong>のボタンで、ライトとダークを切り替えられます。その左の言語メニュー'),('<strong>貼り付け</strong>を押します','<strong>クリップボードから貼り付け</strong>を押します')])
me = figs(article('manual.html','en'),'en',[('add','The panel right after opening, before any image is added'),('overlay','An image added and laid over the page at half opacity'),('diff','Blend set to Difference, with Opacity at 100%')])
me = swap(me,[('<p class="doc-meta">6 chapters · Chrome extension · Local only</p>',''),('From the first reference image to the final pixel check, this is the complete DiffPixel workflow.','How to open the panel, lay an image over the page, and check what differs.'),('Measure the rhythm','Check spacing with a grid'),('Align every pixel','Match position and blending'),('Return to your setup','Saving and restoring'),('compare the live page against the intended layout system','compare it with the spacing on the page'),('Click <strong>Add</strong>','Click <strong>Add image</strong>'),('Fit W:','Fit width:'),('Use the sun or moon button to switch between light and dark panel themes. The language menu','Use the <strong>Theme</strong> button at the bottom of the panel to switch between light and dark. The language menu beside it'),('click <strong>Paste</strong>','click <strong>Paste from clipboard</strong>')])
wrap = lambda j,e: f'<div data-l="ja" lang="ja"><article class="doc w">{j}</article></div>\n<div data-l="en" lang="en"><article class="doc w">{e}</article></div>'
page('manual.html',('マニュアル — DiffPixel','Manual — DiffPixel'),('DiffPixelの使い方。パネルの開き方、画像の重ね方、合成モード、グリッド、キーボードショートカット、保存と復元。','How to use DiffPixel: open the panel, overlay images, blend modes, the grid, keyboard shortcuts, and saved settings.'),wrap(mj,me))
strip = lambda a: swap(a.replace(' class="doc-meta"',''),[('1.1.0',json.loads((R/'manifest.json').read_text())['version'])])
page('privacy.html',('プライバシーポリシー — DiffPixel','Privacy Policy — DiffPixel'),('DiffPixelは個人データを収集、送信、販売、共有しません。画像と設定は端末内に保存されます。','DiffPixel does not collect, transmit, sell, or share personal data. Images and settings stay on your device.'),wrap(strip(article('privacy.html','ja')),strip(article('privacy.html','en'))))
(OUT/'privacy_ja.html').write_text(f'<!DOCTYPE html>\n<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="0; url=privacy.html#ja"><title>プライバシーポリシー — DiffPixel</title><meta name="description" content="DiffPixelのプライバシーポリシーへ移動します。"><meta name="robots" content="noindex, follow"><link rel="canonical" href="{SITE}privacy.html"><meta property="og:title" content="プライバシーポリシー — DiffPixel"><meta property="og:description" content="DiffPixelのプライバシーポリシーへ移動します。"><meta property="og:image" content="{SITE}img/og.png"><link rel="icon" type="image/png" href="icons/icon32.png"><link rel="stylesheet" href="style.css?v=1"></head><body><main class="sec w"><h1>ページを移動します</h1><p><a href="privacy.html#ja">プライバシーポリシーを開く</a></p></main></body></html>\n')
sm=(R/'work/元/sitemap.xml').read_text(); (OUT/'sitemap.xml').write_text(sm.replace('2026-07-03','2026-12-20'))
(OUT/'llms.txt').write_text((R/'work/元/llms.txt').read_text().replace('overview, features, how it works, FAQ','overview, how it works, panel features, requirements, privacy'))
print('ok')
