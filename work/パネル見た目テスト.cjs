// 使い方: node work/パネル見た目テスト.cjs <画像の出力先>  … 実際の拡張機能で、文字の大きさ・コントラスト・はみ出し・文字切れを測る
const {chromium}=require(process.env.PW_PATH||'/Users/Ryusei/.claude/skills/app-product-hp/node_modules/playwright');
const fs=require('fs'),os=require('os'),path=require('path'),root=path.join(__dirname,'..'),out=process.argv[2],tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dpv-')),ext=path.join(tmp,'ext');fs.mkdirSync(out,{recursive:true});
for(const f of ['manifest.json','background','content','icons','_locales'])fs.cpSync(path.join(root,f),path.join(ext,f),{recursive:true});
let bad=0;const ok=(n,c,d='')=>{if(!c)bad++;console.log(c?'OK':'NG',n,d)};
const mk=(id,o={})=>({id,name:id.slice(3),opacity:.5,x:0,y:0,scale:.5,blendMode:'normal',visible:true,invert:false,locked:false,...o});
const S={empty:[],normal:[mk('dp-design')],diff:[mk('dp-design',{blendMode:'difference',opacity:1,x:-1234,y:1234,scale:19.99})],many:[mk('dp-header',{locked:true,opacity:1}),mk('dp-a',{name:'とても長い名前のデザインカンプ画像ファイル最終版修正済み'}),mk('dp-hover',{visible:false})]};
(async()=>{const c=await chromium.launchPersistentContext(path.join(tmp,'p'),{channel:'chromium',headless:true,viewport:{width:1200,height:760},args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`]});
try{const sw=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker');const img='data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#fff"/><rect x="40" y="40" width="160" height="40" fill="#14171f"/><rect x="40" y="200" width="160" height="50" fill="#05c"/></svg>').toString('base64');
// 元のページの強いCSSがパネルへ漏れないことも同時に見る
await c.route('http://v.test/**',r=>r.fulfill({contentType:'text/html',body:'<style>html{font-size:30px}*{letter-spacing:3px;line-height:3}button,input,select{font-size:40px!important;padding:20px!important}body{background:#888;margin:0}</style><body>x</body>'}));
const p=await c.newPage();p.on('pageerror',e=>ok('ページのエラー',false,e.message));
for(const lang of ['ja','en'])for(const theme of ['light','dark'])for(const [st,layers] of Object.entries(S))for(const w of [1200,360,320]){
 await p.setViewportSize({width:w,height:760});await p.goto('about:blank');
 await sw.evaluate(([lang,theme,layers,img,w])=>chrome.storage.local.set({dp_lang:lang,dp_theme:theme,dp_panel_pos:{x:w>400?400:8,y:20},'dp_v.test_panel_visible':true,'dp_v.test_images':Object.fromEntries(layers.map(l=>[l.id,img])),'dp_v.test_state':{enabled:true,activeLayerId:layers[1]?.id??layers[0]?.id??null,grid:{enabled:layers.length===3,size:8},layerDefaults:{opacity:.5,blendMode:'normal'},layers}}),[lang,theme,layers,img,w]);
 await p.goto('http://v.test/');await p.locator('#dpp').waitFor();await p.waitForFunction(n=>document.getElementById('dp-panel-host').shadowRoot.querySelectorAll('.dp-li').length===n,layers.length);await p.evaluate(()=>document.getElementById('dp-panel-host').shadowRoot.getAnimations().forEach(a=>a.finish()));
 const r=await p.evaluate(()=>{const R=document.getElementById('dp-panel-host').shadowRoot,P=R.getElementById('dpp'),pr=P.getBoundingClientRect(),ng=[];let min=99,minF=99,minT=99;
  const lum=c=>{const v=c.map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]},rgb=s=>s.match(/[\d.]+/g).map(Number),bg=e=>{while(e){const c=rgb(getComputedStyle(e).backgroundColor);if(c.length<4||c[3]>.9)return c.slice(0,3);e=e.parentElement}return[136,136,136]};
  P.querySelectorAll('*').forEach(e=>{if(!e.checkVisibility()||e.closest('option')||e.matches('[type=file],[type=checkbox]'))return;const b=e.getBoundingClientRect(),q=getComputedStyle(e),field=e.matches('input:not([type=range]),select'),own=field||[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());
   if(b.right>pr.right+.5||b.left<pr.left-.5)ng.push('はみ出し '+(e.id||e.className));
   if(e.matches('button,select,label.dp-btn'))minT=Math.min(minT,b.width,b.height);
   if(!own)return;const z=parseFloat(q.fontSize);minF=Math.min(minF,z);const a=lum(rgb(q.color).slice(0,3)),k=lum(bg(e)),x=(Math.max(a,k)+.05)/(Math.min(a,k)+.05);min=Math.min(min,x);if(x<4.5)ng.push('薄い '+(e.id||e.className)+x.toFixed(2));if(z<13)ng.push('小さい '+(e.id||e.className));
   if(e.scrollWidth>e.clientWidth+1&&q.display!=='inline'&&!e.matches('.dp-lname,.dp-lmeta,select,#dp-lname'))ng.push('文字切れ '+(e.id||e.className)+':'+(e.value||e.textContent).trim());
   if(!field&&!e.matches('.dp-empty')&&b.height>z*2.2&&!e.matches('button'))ng.push('折り返し '+e.textContent.trim().slice(0,12))});
  const s=R.querySelector('.dp-body');return{ng:[...new Set(ng)],min:min.toFixed(2),minF,minT,h:Math.round(pr.height),w:pr.width,bottom:Math.round(pr.bottom),scroll:s.scrollHeight>s.clientHeight+1}});
 ok(`${lang} ${theme} ${st} ${w}`,!r.ng.length&&r.bottom<=760&&r.w===Math.min(376,w-16),`幅${r.w} 高さ${r.h}${r.scroll?' スクロールあり':''} 最小文字${r.minF} 最小コントラスト${r.min} 最小の押せる幅${r.minT} ${r.ng.join(' / ')}`);
 if(w!==360&&(w===1200||theme==='light'))await p.screenshot({path:path.join(out,`${lang}-${theme}-${st}-${w}.png`),clip:{x:w>400?380:0,y:0,width:w>400?420:320,height:760}})}
 // 低い画面でも一番下まで届く
 await p.setViewportSize({width:1200,height:420});await p.reload();await p.locator('#dp-help').scrollIntoViewIfNeeded();const b=await p.locator('#dp-help').boundingBox();ok('高さ420pxでも使い方まで届く',b.y+b.height<=420,JSON.stringify(b));
}finally{await c.close();fs.rmSync(tmp,{recursive:true,force:true})}console.log(bad?`NG ${bad}件`:'全部OK');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
