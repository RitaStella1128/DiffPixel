# Chrome Web Store Listing Draft

## Short Description

Compare a web page with a reference image using an in-page overlay, grid, and simple floating controls.

## Detailed Description

DiffPixel helps you check whether a web page matches a design or screenshot.

Click the extension icon, upload a reference image, and compare it directly on the page. You can adjust opacity, position, scale, blend mode, and grid size from a floating panel while the page stays visible.

Set Blend to Difference and Opacity to 100%, and matching areas turn black. Color stays only where something differs.

Images and settings stay on your device. DiffPixel does not send your uploaded images to a server.

User manual: https://diffpixel.ritastella.com/manual.html#en

## Item Introduction and Installation Benefits

DiffPixel is a simple visual comparison tool for web pages.

It is made for the moments when a page looks almost right, but you still want to check spacing, alignment, size, or layout against a design reference. Instead of switching between tabs or image tools, you can place the reference image over the live page and compare them in the browser.

After installation, open a page, click the DiffPixel icon, and upload a local PNG or JPG. A floating panel appears on the page, so you can keep the page visible while adjusting the overlay.

DiffPixel can help you:

- Compare a live page and a reference image in one place.
- Find small differences with the Difference blend mode: matching areas turn black, and color stays where something differs.
- Adjust position, opacity, and scale with fine control.
- Use multiple layers for variants, responsive states, or component checks.
- Turn on a grid when you want to inspect spacing and alignment.
- Save overlay settings per site, locally in Chrome.
- Keep uploaded images private on your own device.

DiffPixel does not try to replace design tools or full QA platforms. It focuses on one job: making visual checks easier inside the browser.

Highlights:

- Floating in-page panel instead of a small browser popup.
- Multiple overlay layers with visibility, lock, invert, and delete controls.
- Blend modes including Difference, Multiply, Screen, Overlay, Hard Light, and Exclusion.
- Fine scale control with decimal input and keyboard arrow adjustment.
- Toggleable pixel grid with adjustable size.
- Local-only operation. Images and settings stay on the user's device.

## Category

Developer Tools

## Single Purpose

DiffPixel overlays local reference images on the active web page so users can visually compare design and implementation.

## Permission Justification

- `activeTab`: runs on the current page only after the user clicks the extension icon.
- `scripting`: injects the floating overlay panel and page styles.
- `storage`: saves per-site overlay layer settings locally.
- `unlimitedStorage`: stores local reference images and layer state without hitting the default quota during visual QA.
- Host permissions (`http://*/*`, `https://*/*`, `file:///*`): shows the panel and the reference image on the page the user chooses, and brings the panel back after a reload on sites where the user has turned DiffPixel on. The pages a user will check cannot be known in advance. Local files also need "Allow access to file URLs" in Chrome.

## Privacy Answers

DiffPixel does not collect user data. It stores uploaded images and settings locally in Chrome storage. It does not send data to servers, use analytics, show ads, or load remote code.

## Suggested Screenshots

Upload in this order (1280x800):

1. `store-screenshots/slide1.png` - Difference view
2. `store-screenshots/slide2.png` - Design laid over the page
3. `store-screenshots/slide3.png` - Moving the image 1px at a time
4. `store-screenshots/slide4.png` - Everything black after the fix
5. `store-screenshots/slide5.png` - The panel in light and dark themes

Promo tiles: `store-promo/diffpixel-promo-small-en.png` (440x280) and `store-promo/diffpixel-promo-marquee-en.png` (1400x560). The store takes one set for all languages.

## Suggested Test Instructions

1. Install the extension.
2. Open any normal HTTPS web page.
3. Click the DiffPixel icon to open the floating panel.
4. Upload a PNG or JPG reference image.
5. Toggle Grid, adjust scale and opacity, and verify the overlay updates on the page.

---

# Chrome Web Store Listing Draft - Japanese

## Short Description

Webページと参考画像を、ページ上のオーバーレイ・グリッド・フローティング操作でかんたんに比較できます。

## Detailed Description

DiffPixelは、Webページがデザインやスクリーンショットと合っているかを確認するための拡張機能です。

拡張機能アイコンをクリックして参考画像をアップロードすると、ページ上に画像を重ねて比較できます。ページを見たまま、不透明度、位置、スケール、合成モード、グリッドの幅をフローティングパネルから調整できます。

合成を「差の絶対値」、不透明度を100%にすると、一致した所は黒くなり、違う所にだけ色が残ります。

画像と設定は端末内に保存されます。アップロードした画像がサーバーへ送信されることはありません。

使い方マニュアル: https://diffpixel.ritastella.com/manual.html#ja

## Item Introduction and Installation Benefits

DiffPixelは、Webページの見た目を確認するためのシンプルな比較ツールです。

「ほぼ合っているけれど、余白や位置、サイズが本当に合っているか確認したい」場面で使えます。タブや画像編集ツールを行き来せず、参考画像を実際のページに重ねて、ブラウザ内でそのまま比較できます。

インストール後は、ページを開いてDiffPixelのアイコンをクリックし、PNGまたはJPG画像をアップロードするだけです。操作パネルはページ内に表示されるため、ページを見失わずに調整できます。

DiffPixelでできること:

- 実装中のページと参考画像を同じ画面で比較できます。
- 合成の「差の絶対値」で、小さなズレを見つけられます。一致した所は黒くなり、違う所に色が残ります。
- 位置、不透明度、スケールを細かく調整できます。
- 複数レイヤーで、状態違いやレスポンシブ表示も確認できます。
- グリッドを表示して、余白や整列を確認できます。
- サイトごとの設定をChrome内にローカル保存できます。
- アップロード画像は端末内に残り、外部サーバーには送信されません。

DiffPixelは、デザインツールや本格的なQAサービスを置き換えるものではありません。ブラウザ上での見た目確認を、もっと手早く、わかりやすくすることに集中したツールです。

## Category

Developer Tools

## Single Purpose

DiffPixelは、ローカルの参考画像を現在のWebページに重ね、デザインと実装の見た目を比較できるようにします。

## Permission Justification

- `activeTab`: ユーザーが拡張機能アイコンをクリックした現在のタブでのみ動作するために使用します。
- `scripting`: ページ内にフローティングパネルとオーバーレイを表示するために使用します。
- `storage`: サイトごとのレイヤー設定をローカルに保存するために使用します。
- `unlimitedStorage`: 参考画像とレイヤー状態を、通常の保存容量制限に妨げられずローカル保存するために使用します。
- ホスト権限（`http://*/*`、`https://*/*`、`file:///*`）: ユーザーが選んだページにパネルと参考画像を表示し、DiffPixelをオンにしたサイトで再読み込み後にパネルを復元するために使用します。どのページを確認するかは事前に決められません。手元のファイルでは、Chrome側で「ファイルの URL へのアクセスを許可する」も必要です。

## Privacy Answers

DiffPixelはユーザーデータを収集しません。アップロード画像と設定はChromeのローカルストレージに保存されます。サーバー送信、アクセス解析、広告、リモートコードの読み込みは行いません。

## Suggested Screenshots

この順番で登録します（1280x800）。

1. `store-screenshots/slide1_ja.png` - 差分表示
2. `store-screenshots/slide2_ja.png` - デザイン画像を重ねた画面
3. `store-screenshots/slide3_ja.png` - 1pxずつ合わせる画面
4. `store-screenshots/slide4_ja.png` - 直した後、全部黒くなった画面
5. `store-screenshots/slide5_ja.png` - ライトとダークのパネル

宣伝用の画像は全言語で1組だけ登録できる。英語版を使う。

## Suggested Test Instructions

1. 拡張機能をインストールします。
2. 通常のHTTPSページを開きます。
3. DiffPixelアイコンをクリックして、フローティングパネルを開きます。
4. PNGまたはJPGの参考画像をアップロードします。
5. グリッド、スケール、不透明度を調整し、オーバーレイがページ上で更新されることを確認します。
