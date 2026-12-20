// HPに書いた動作を、実際の拡張機能で確かめる
const {chromium}=require(process.env.PW_PATH||'/Users/Ryusei/.claude/skills/app-product-hp/node_modules/playwright');
const fs=require('fs'),os=require('os'),path=require('path'),root=path.join(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dpc-')),ext=path.join(tmp,'ext');
for(const f of ['manifest.json','background','content','icons','_locales'])fs.cpSync(path.join(root,f),path.join(ext,f),{recursive:true});
let bad=0;const ok=(n,c,d='')=>{if(!c)bad++;console.log(c?'OK':'NG',n,d)};
(async()=>{const c=await chromium.launchPersistentContext(path.join(tmp,'p'),{channel:'chromium',headless:true,viewport:{width:1000,height:600},args:[`--disable-extensions-except=${ext}`,`--load-extension=${ext}`]});
try{const sw=c.serviceWorkers()[0]||await c.waitForEvent('serviceworker');await c.route('http://claim.test/**',r=>r.fulfill({contentType:'text/html',body:'<body style="background:#fff;height:3000px">x</body>'}));
const p=await c.newPage();await p.goto('http://claim.test/');const img='data:image/png;base64,'+(await p.screenshot()).toString('base64');
await sw.evaluate(i=>chrome.storage.local.set({'dp_claim.test_panel_visible':true,'dp_claim.test_images':{'dp-a':i},'dp_claim.test_state':{enabled:true,activeLayerId:'dp-a',grid:{enabled:false,size:8},layerDefaults:{opacity:.5,blendMode:'normal'},layers:[{id:'dp-a',name:'a',opacity:.5,x:0,y:0,scale:1,blendMode:'normal',visible:true,invert:false,locked:false}]}}),img);
const x=v=>p.waitForFunction(v=>{const l=document.querySelector('#dp-root .dp-layer');return l&&new DOMMatrix(getComputedStyle(l).transform).e===v},v,{timeout:8000}).then(()=>true,()=>false);
const saved=async v=>{for(let i=0;i<80;i++){if(await sw.evaluate(async()=>(await chrome.storage.local.get('dp_claim.test_state'))['dp_claim.test_state'].layers[0].x)===v)return true;await p.evaluate(()=>new Promise(r=>requestAnimationFrame(r)))}return false};
await p.reload();ok('保存した画像が出る',await x(0));await p.mouse.click(500,500);await p.keyboard.press('ArrowRight');ok('矢印キーで1px',await x(1));await p.keyboard.press('Shift+ArrowRight');ok('Shift+矢印で10px',await x(11));
ok('位置が保存される',await saved(11));await p.reload();ok('再読み込み後も画像と位置が残る',await x(11));
// 背景色の指定がないページでも、一致すれば全部黒くなる
await c.route('http://nobg.test/**',r=>r.fulfill({contentType:'text/html',body:'<h1>予約</h1><p>背景色の指定がないページ</p><button style="background:#05c;color:#fff">送信</button>'}));
const q=await c.newPage();await q.goto('http://nobg.test/');const ref='data:image/png;base64,'+(await q.screenshot()).toString('base64');
await sw.evaluate(i=>chrome.storage.local.set({dp_panel_pos:{x:610,y:20},'dp_nobg.test_panel_visible':true,'dp_nobg.test_images':{'dp-a':i},'dp_nobg.test_state':{enabled:true,activeLayerId:'dp-a',grid:{enabled:false,size:8},layerDefaults:{opacity:.5,blendMode:'normal'},layers:[{id:'dp-a',name:'a',opacity:1,x:0,y:0,scale:1,blendMode:'difference',visible:true,invert:false,locked:false}]}}),ref);
await q.reload();await q.waitForFunction(()=>document.querySelector('#dp-root .dp-layer img')?.naturalWidth>0);const shot=(await q.screenshot({animations:'disabled'})).toString('base64');
const max=await p.evaluate(async b=>{const m=await createImageBitmap(await(await fetch('data:image/png;base64,'+b)).blob()),k=new OffscreenCanvas(600,600).getContext('2d');k.drawImage(m,0,0);let x=0;const d=k.getImageData(0,0,600,600).data;for(let i=0;i<d.length;i++)if(i%4!==3&&d[i]>x)x=d[i];return x},shot);ok('背景色のないページも一致すれば黒',max===0,'最大の画素値 '+max);
}finally{await c.close();fs.rmSync(tmp,{recursive:true,force:true})}process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
