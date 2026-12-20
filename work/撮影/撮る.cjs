// 使い方: node work/撮影/撮る.cjs <出力フォルダ> <ja|en>
// 実際の拡張機能を読み込み、見本ページで各状態を撮る。本体を改修したら同じ手順で撮り直す。
const {chromium}=require(process.env.PW_PATH||'/Users/Ryusei/.claude/skills/app-product-hp/node_modules/playwright');
const fs=require('fs'),os=require('os'),path=require('path');
const [,,out,lang='ja']=process.argv;if(!out){console.error('出力フォルダを指定してください');process.exit(1)}
const root=path.join(__dirname,'../..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dp-')),ext=path.join(tmp,'ext');
for(const f of ['manifest.json','background','content','icons','_locales'])fs.cpSync(path.join(root,f),path.join(ext,f),{recursive:true});
fs.mkdirSync(out,{recursive:true});
const sizes={pc:{w:1440,h:680,pos:{x:1042,y:32}},sp:{w:390,h:940,pos:{x:8,y:366}}};
// 名前, ページ, 合成, 不透明度, X, テーマ（add は画像を入れる前）
const states=[['add','impl',null],['overlay','impl','normal',.5,0],['diff','impl','difference',1,0],['fixed','design','difference',1,0],
 ...[1,2,3,4].map(n=>['n'+n,'design','difference',1,-n]),['dark','impl','normal',.5,0,'dark']];
(async()=>{const c=await chromium.launchPersistentContext(path.join(tmp,'prof'),{channel:'chromium',headless:true,viewport:{width:1440,height:680},deviceScaleFactor:2,args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`]});
try{const sw=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker');const body=fs.readFileSync(path.join(__dirname,'見本ページ.html'),'utf8');
await c.route('http://mihon.test/**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body}));const p=await c.newPage();
for(const [size,z] of Object.entries(sizes)){await p.setViewportSize({width:z.w,height:z.h});await p.goto('about:blank');await sw.evaluate(()=>chrome.storage.local.clear());
await p.goto(`http://mihon.test/?v=design&l=${lang}`);const ref='data:image/png;base64,'+(await p.screenshot()).toString('base64');
for(const [name,v,blend,op,x,theme='light'] of states){if(name==='dark'&&size==='sp')continue;
await p.goto('about:blank');
await sw.evaluate(async a=>{const k='dp_mihon.test';await chrome.storage.local.set({dp_lang:a.lang,dp_theme:a.theme,dp_panel_pos:a.pos,[k+'_panel_visible']:true,[k+'_images']:a.blend?{'dp-a':a.ref}:{},[k+'_state']:{enabled:true,activeLayerId:a.blend?'dp-a':null,grid:{enabled:false,size:8},layerDefaults:{opacity:.5,blendMode:'normal'},layers:a.blend?[{id:'dp-a',name:'design.png',opacity:a.op,x:a.x,y:0,scale:.5,blendMode:a.blend,visible:true,invert:false,locked:false}]:[]}})},{lang,theme,ref,blend,op,x,pos:z.pos});
await p.goto(`http://mihon.test/?v=${v}&l=${lang}`);
await p.waitForFunction(b=>{const i=document.querySelector('#dp-root .dp-layer img');const panel=[...document.documentElement.children].some(e=>e.shadowRoot||e.id.startsWith('dp-')&&e.id!=='dp-root'&&e.id!=='dp-grid');return b?i&&i.complete&&i.naturalWidth>0:document.querySelector('#dp-root')&&!i},blend,{timeout:15000});
await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
let prev=null,shot=await p.screenshot({animations:'disabled'});for(let i=0;i<30&&!(prev&&prev.equals(shot));i++){prev=shot;shot=await p.screenshot({animations:'disabled'})}
if(!prev.equals(shot))throw new Error('画面が安定しない: '+name);
fs.writeFileSync(path.join(out,`${name}-${lang}-${size}.png`),shot)}}
console.log('ok',lang)}finally{await c.close();fs.rmSync(tmp,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exit(1)});
