// 使い方: node work/パネルテスト.cjs [拡張機能のフォルダ]  … 実際の拡張機能を読み込み、パネルの全操作を確かめる
const {chromium}=require(process.env.PW_PATH||'/Users/Ryusei/.claude/skills/app-product-hp/node_modules/playwright');
const fs=require('fs'),os=require('os'),path=require('path'),root=path.resolve(process.argv[2]||path.join(__dirname,'..')),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dpt-')),ext=path.join(tmp,'ext');
for(const f of ['manifest.json','background','content','icons','_locales'])fs.cpSync(path.join(root,f),path.join(ext,f),{recursive:true});
let bad=0,good=0;const ok=(n,c,d='')=>{c?good++:bad++;console.log(c?'OK':'NG',n,c?'':d)};
const same=(n,a,b)=>ok(n,JSON.stringify(a)===JSON.stringify(b),`実際 ${JSON.stringify(a)} / 期待 ${JSON.stringify(b)}`);
const svg=(w,h,c)=>'data:image/svg+xml;base64,'+Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${c}"/></svg>`).toString('base64');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
(async()=>{const c=await chromium.launchPersistentContext(path.join(tmp,'p'),{channel:'chromium',headless:true,viewport:{width:1200,height:900},args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`]});
try{const sw=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker');
await c.route(/^http:\/\/[a-z]+\.localhost\//,r=>r.fulfill({contentType:'text/html',body:'<body style="background:#fff;margin:0;height:2000px"><input id="own">x</body>'}));
await sw.evaluate(()=>chrome.storage.local.set({dp_lang:'ja',dp_theme:'light',dp_panel_pos:{x:800,y:20}}));
const L=(id,o={})=>({id,name:id.slice(3),opacity:.5,x:0,y:0,scale:1,blendMode:'normal',visible:true,invert:false,locked:false,...o});
const open=async(host,layers,o={})=>{const k=`dp_${host}.localhost`,p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));if(o.size)await p.setViewportSize(o.size);
 await sw.evaluate(([k,layers,images])=>chrome.storage.local.set({[k+'_panel_visible']:true,[k+'_images']:images,[k+'_state']:{enabled:true,activeLayerId:layers[0]?.id??null,grid:{enabled:false,size:8},layerDefaults:{opacity:.5,blendMode:'normal'},layers}}),[k,layers,Object.fromEntries(layers.map(l=>[l.id,svg(400,200,'#05c')]))]);
 await p.goto(`http://${host}.localhost/`);await p.locator('#dpp').waitFor();await p.waitForFunction(n=>document.querySelectorAll('#dp-root .dp-layer').length===n,layers.length);
 p.g=id=>p.locator('#'+id);p.li=i=>p.locator('.dp-li').nth(i);
 p.st=()=>p.evaluate(()=>[...document.querySelectorAll('#dp-root .dp-layer')].map(e=>{const s=e.style,m=new DOMMatrix(s.transform);return{x:m.e,y:m.f,s:+m.a.toFixed(4),o:+(+e.firstChild.style.opacity).toFixed(2),b:s.mixBlendMode,f:e.firstChild.style.filter,v:s.display==='block',l:s.pointerEvents==='none'}}));
 p.one=async(i=0)=>(await p.st())[i];
 p.saved=async f=>{for(let i=0;i<100;i++){const s=await sw.evaluate(async k=>(await chrome.storage.local.get(k+'_state'))[k+'_state'],k);if(f(s))return true;await p.evaluate(()=>new Promise(r=>setTimeout(r,30)))}return false};
 p.names=()=>p.locator('.dp-lname').allTextContents();p.fin=async n=>{ok(n+' エラー無し',!p.errs.length,p.errs.join());await p.close()};return p};
const jobs=[
// 固定したレイヤーの下にあるページを、実際に押して確かめる。レイヤーは1枚だけにして、ほかのレイヤーが受け止める場合と区別する
async()=>{const p=await open('lock',[L('dp-a',{locked:true})]);const b=await p.locator('#own').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
 const top=()=>p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.closest('.dp-layer')?'layer':e.id},[x,y]);
 same('固定中はクリックが下のページへ届く',await top(),'own');await p.mouse.click(x,y);same('固定中に下の入力欄を押せる',await p.evaluate(()=>document.activeElement?.id),'own');
 await p.locator('.dp-list-lock').click();same('解除するとレイヤーがクリックを受ける',await top(),'layer');
 await p.locator('.dp-list-lock').click();same('もう一度固定するとまた届く',await top(),'own');await p.fin('固定とクリック')},
async()=>{const p=await open('move',[L('dp-a')]),o=async()=>{const s=await p.one();return[s.x,s.y,s.s]};
 const b=(f,d)=>p.locator(`.dp-sb[data-f=${f}][data-d="${d}"]`);
 await b('x',1).click();await b('x',1).click();await b('x',-1).click();await b('y',1).click();await b('y',1).click();await b('y',-1).click();same('X・Yのボタン',await o(),[1,1,1]);
 await b('scale',1).click();same('スケール +',(await o())[2],1.1);await b('scale',-1).click();await b('scale',-1).click();same('スケール −',(await o())[2],.9);
 await p.g('dp-half').click();same('0.5倍',(await o())[2],.45);await p.g('dp-double').click();same('2倍',(await o())[2],.9);
 await p.g('dp-xi').fill('-1234');await p.g('dp-yi').fill('56');await p.g('dp-si').fill('0.5');same('数値の入力',await o(),[-1234,56,.5]);await p.g('dp-si').blur();same('スケールの表示',await p.g('dp-si').inputValue(),'0.50');
 await p.g('dp-xi').press('ArrowRight');same('入力欄で矢印キー',(await o())[0],-1233);
 await p.g('dp-reset').click();same('リセット',await o(),[0,0,1]);await p.g('dp-center').click();same('中央',await o(),[400,350,1]);await p.g('dp-fitw').click();same('幅に合わせる',await o(),[0,350,3]);
 await p.g('dp-reset').click();await p.keyboard.press('ArrowRight');await p.keyboard.press('Shift+ArrowDown');same('ページで矢印キー',await o(),[1,10,1]);
 await p.locator('#own').click({force:true}).catch(()=>{});ok('位置の保存',await p.saved(s=>s.layers[0].x===1&&s.layers[0].y===10));await p.reload();await p.locator('#dpp').waitFor();await p.waitForFunction(()=>document.querySelector('#dp-root .dp-layer'));same('再読み込み後の位置',await o(),[1,10,1]);same('再読み込み後の入力欄',await p.g('dp-xi').inputValue(),'1');
 const r=p.locator('#dp-root .dp-layer');await p.mouse.move(200,100);await p.mouse.down();await p.mouse.move(230,140);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.mouse.up();same('画像をドラッグ',await o(),[31,50,1]);same('ドラッグ後の入力欄',[await p.g('dp-xi').inputValue(),await p.g('dp-yi').inputValue()],['31','50']);await p.fin('移動')},
async()=>{const p=await open('look',[L('dp-a'),L('dp-b')]);
 await p.g('dp-osl').fill('30');same('不透明度のつまみ',[(await p.one()).o,await p.g('dp-onum').inputValue()],[.3,'30']);await p.g('dp-onum').fill('75');same('不透明度の数値',[(await p.one()).o,await p.g('dp-osl').inputValue()],[.75,'75']);await p.g('dp-onum').fill('500');same('不透明度の上限',(await p.one()).o,1);
 const got=[];for(const v of ['invert','difference','multiply','screen','overlay','hard-light','exclusion','normal']){await p.g('dp-blend').selectOption(v);const s=await p.one();got.push(s.b+(s.f.includes('invert')?'+invert':''))}same('合成8種',got,['normal+invert','difference','multiply','screen','overlay','hard-light','exclusion','normal']);
 await p.g('dp-blend').selectOption('difference');same('適用前の2枚目',(await p.one(1)).b,'normal');await p.g('dp-blend-all').click();same('すべてに適用',(await p.st()).map(s=>s.b),['difference','difference']);
 await p.g('dp-lname').fill('新しい名前');await p.waitForFunction(()=>document.querySelector('#dp-panel-host').shadowRoot.querySelector('.dp-lname').textContent==='新しい名前');ok('名前の保存',await p.saved(s=>s.layers[0].name==='新しい名前'));
 await p.locator('#dp-panel-host #dp-grid').click();same('グリッド オン',[await p.evaluate(()=>getComputedStyle(document.getElementById('dp-grid')).display!=='none'),await p.locator('#dp-panel-host #dp-grid').getAttribute('aria-pressed')],[true,'true']);
 const gs=()=>p.evaluate(()=>document.getElementById('dp-grid').style.backgroundSize);await p.locator('#dp-gnum').fill('20');ok('グリッドの幅',(await gs()).includes('20px'),await gs());await p.locator('#dp-gnum').fill('999');ok('グリッドの上限',(await gs()).includes('128px'),await gs());
 await p.locator('#dp-panel-host #dp-grid').click();same('グリッド オフ',await p.evaluate(()=>getComputedStyle(document.getElementById('dp-grid')).display),'none');await p.fin('見え方')},
async()=>{const p=await open('list',[L('dp-a'),L('dp-b',{x:5}),L('dp-c')]);const act=()=>p.locator('.dp-li').evaluateAll(e=>e.map(x=>x.getAttribute('aria-selected')).join());
 await p.li(1).locator('.dp-linfo').click();same('クリックで選択',[await act(),await p.g('dp-xi').inputValue(),await p.g('dp-lname').inputValue()],['false,true,false','5','b']);await p.li(2).focus();await p.keyboard.press('Enter');same('Enterで選択',await act(),'false,false,true');
 const B=(i,k)=>p.li(i).locator(k);ok('端の並べ替えは押せない',await B(0,'.dp-orderbtn').nth(0).isDisabled()&&await B(2,'.dp-orderbtn').nth(1).isDisabled());await B(0,'.dp-orderbtn').nth(1).click();same('下へ移動',await p.names(),['b','a','c']);await B(2,'.dp-orderbtn').nth(0).click();same('上へ移動',await p.names(),['b','c','a']);
 await B(0,'.dp-list-lock').click();same('固定',[(await p.one()).l,await B(0,'.dp-list-lock').getAttribute('aria-pressed')],[true,'true']);await B(0,'.dp-linfo').click();await B(0,'.dp-linfo').press('ArrowRight').catch(()=>{});await p.li(0).focus();await p.keyboard.press('ArrowRight');same('固定中は動かない',(await p.one()).x,5);await B(0,'.dp-list-lock').click();same('固定の解除',(await p.one()).l,false);
 await B(1,'.dp-visbtn').click();same('1枚だけ非表示',[(await p.st()).map(s=>s.v),await B(1,'.dp-visbtn').getAttribute('aria-pressed')],[[true,false,true],'false']);same('一括ボタンの名前',await p.g('dp-vis-all').textContent().then(s=>s.trim()),'すべて表示');await p.g('dp-vis-all').click();same('すべて表示',(await p.st()).map(s=>s.v),[true,true,true]);await p.g('dp-vis-all').click();same('すべて非表示',(await p.st()).map(s=>s.v),[false,false,false]);await p.g('dp-vis-all').click();
 await B(1,'.dp-list-del').click();same('1枚削除',[await p.names(),(await p.st()).length],[['b','a'],2]);
 p.once('dialog',d=>d.dismiss());await p.g('dp-clear-all').click();same('全削除をやめる',(await p.st()).length,2);let msg='';p.once('dialog',d=>{msg=d.message();d.accept()});await p.g('dp-clear-all').click();same('全削除',[(await p.st()).length,await p.locator('.dp-li').count(),msg.includes('すべて削除')],[0,0,true]);ok('空の案内が出る',await p.g('dp-empty').isVisible());ok('空のとき調整欄は出ない',!await p.g('dp-ctrl').isVisible());ok('全削除の保存',await p.saved(s=>s.layers.length===0));await p.fin('一覧')},
async()=>{const p=await open('keys',[L('dp-a'),L('dp-b')]);await p.locator('body').press('Escape');const K=k=>p.keyboard.press(k),o=()=>p.one();
 await K('Alt+g');same('Alt+G',await p.locator('#dp-panel-host #dp-grid').getAttribute('aria-pressed'),'true');await K('Alt+h');same('Alt+H',(await o()).v,false);await K('Alt+h');await K('Alt+l');same('Alt+L',(await o()).l,true);await K('Alt+l');
 await K('Alt+;');same('Alt+;',(await o()).s,1.1);await K('Alt+-');same('Alt+-',(await o()).s,1);await K('Alt+,');same('Alt+,',(await o()).s,.5);await K('Alt+.');same('Alt+.',(await o()).s,2);
 await K('Alt+c');same('Alt+C',[(await o()).x,(await o()).y],[200,250]);await K('Alt+w');same('Alt+W',(await o()).s,3);await K('Alt+0');same('Alt+0',[(await o()).x,(await o()).y,(await o()).s],[0,0,1]);
 await p.keyboard.down('Alt');await p.keyboard.down('b');await K(';');await p.keyboard.up('b');await p.keyboard.up('Alt');same('Alt+B → ;',[await p.g('dp-blend').inputValue(),(await o()).f.includes('invert')],['invert',true]);
 await p.keyboard.down('Alt');await p.keyboard.down('a');await K(';');await p.keyboard.up('a');await p.keyboard.up('Alt');same('Alt+A → ;',[(await o()).o,await p.g('dp-onum').inputValue()],[.51,'51']);
 await K('Alt+Shift+J');same('Alt+Shift+J',await p.g('dp-lname').inputValue(),'b');await K('Alt+Shift+K');same('Alt+Shift+K',await p.g('dp-lname').inputValue(),'a');await p.fin('キー')},
async()=>{const p=await open('add',[]);const n=async k=>{await p.waitForFunction(k=>document.querySelectorAll('#dp-root .dp-layer').length===k,k,{timeout:8000}).catch(()=>{});return(await p.st()).length};
 const f=x=>({name:x,mimeType:'image/png',buffer:PNG});const[ch]=await Promise.all([p.waitForEvent('filechooser'),p.g('dp-add').click()]);await ch.setFiles([f('カンプ.png'),f('two.png')]);same('ファイルを2枚追加',[await n(2),(await p.names()).sort()],[2,['two','カンプ']]);
 const[c2]=await Promise.all([p.waitForEvent('filechooser'),p.g('dp-add').press('Enter')]);await c2.setFiles([f('three.png')]);same('Enterでも追加',await n(3),3);
 const dt=(type)=>p.evaluate(([b,type])=>{const d=new DataTransfer();d.items.add(new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],'d.png',{type:'image/png'}));const P=document.getElementById('dp-panel-host').shadowRoot.getElementById('dpp');if(type==='paste')document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}));else P.dispatchEvent(new DragEvent(type,{dataTransfer:d,bubbles:true,cancelable:true}))},[PNG.toString('base64'),type]);
 await dt('dragenter');ok('ドロップの案内が出る',await p.g('dp-dropzone').isVisible());await dt('drop');same('ドロップ',await n(4),4);ok('案内が消える',!await p.g('dp-dropzone').isVisible());await dt('paste');same('キーで貼り付け',await n(5),5);
 await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://add.localhost'});await p.bringToFront();await p.evaluate(async b=>{await navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:'image/png'})})])},PNG.toString('base64'));await p.g('dp-paste').click();same('貼り付けボタン',await n(6),6);ok('画像の保存',await p.saved(s=>s.layers.length===6));await p.fin('追加')},
];
let i=0;await Promise.all([1,2,3].map(async()=>{while(i<jobs.length){const j=jobs[i++];await j().catch(e=>ok('実行エラー',false,String(e).slice(0,400)))}}));
// 言語・テーマ・位置は全サイト共通の設定なので、最後に1つずつ
await (async()=>{const p=await open('head',[L('dp-a')]);
 const en=v=>p.evaluate(v=>{const i=document.getElementById('dp-panel-host').shadowRoot.getElementById('dp-en');return i.checked},v);await p.locator('.dp-tog').click();same('表示をオフ',[await en(),(await p.one()).v],[false,false]);await p.locator('.dp-tog').click();same('表示をオン',[await en(),(await p.one()).v],[true,true]);await p.locator('#dp-en').focus();await p.keyboard.press('Space');same('スペースキーでオフ',(await p.one()).v,false);await p.keyboard.press('Space');
 await p.g('dp-col').click();ok('折りたたみ',!await p.g('dp-ll').isVisible());await p.g('dp-col').click();ok('展開',await p.g('dp-ll').isVisible());
 await p.g('dp-theme').click();same('暗いテーマ',await p.g('dpp').getAttribute('data-theme'),'dark');await p.reload();await p.g('dpp').waitFor();same('テーマの保存',await p.g('dpp').getAttribute('data-theme'),'dark');await p.g('dp-theme').click();same('明るいテーマ',await p.g('dpp').getAttribute('data-theme'),'light');
 await p.g('dp-lang').selectOption('en');same('英語',await p.g('dp-reset').textContent().then(s=>s.trim()),'Reset');await p.locator('.dp-sb[data-f=x][data-d="1"]').click();same('言語を変えた後も動く',(await p.one()).x,1);
 await c.route(/github\.io|ritastella\.com/,r=>r.fulfill({contentType:'text/html',body:'manual'}));const[w]=await Promise.all([c.waitForEvent('page'),p.g('dp-help').click()]);await w.waitForURL(/manual/);ok('使い方を開く',/manual(\.html)?#en$/.test(w.url()),w.url());await w.close();await p.g('dp-lang').selectOption('ja');
 const bx=()=>p.g('dpp').boundingBox(),h=await p.locator('.dp-logo-tx').boundingBox();await p.mouse.move(h.x+5,h.y+5);await p.mouse.down();await p.mouse.move(h.x-295,h.y+45);await p.mouse.up();const q=await bx();same('パネルをドラッグ',[q.x,q.y],[500,60]);let s;for(let k=0;k<50&&s!==500;k++){s=await sw.evaluate(async()=>(await chrome.storage.local.get('dp_panel_pos')).dp_panel_pos.x);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(r)))}same('パネル位置の保存',s,500);
 await p.mouse.move(q.x+50,q.y+20);await p.mouse.down();await p.mouse.move(3000,3000);await p.mouse.up();const e=await bx();ok('画面の外へ出ない',e.x+e.width<=1200.5&&e.y+40<=900.5,JSON.stringify(e));await p.fin('上下の欄')})().catch(e=>ok('実行エラー',false,String(e).slice(0,400)));
}finally{await c.close();fs.rmSync(tmp,{recursive:true,force:true})}console.log(`${bad?'NG '+bad+'件':'全部OK'}（OK ${good}件）`);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
