/* 道具の紹介画像(img/)を撮り直し、data.js の大きさ(w・h)も直す。使い方: node tools-src/shots.js [道具のid ...] */
const {chromium}=require(process.env.HOME+'/node_modules/playwright'),fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
let srv;const http=()=>srv||(srv=new Promise(ok=>{const s=require('http').createServer((q,r)=>{const f=path.join(process.cwd(),decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':{'.html':'text/html; charset=utf-8','.js':'text/javascript'}[path.extname(f)]||'application/octet-stream'});r.end(e?'':b)})});s.listen(0,'127.0.0.1',()=>{s.unref();ok('http://127.0.0.1:'+s.address().port)})}));
const c=(...s)=>async p=>{for(const x of s)await p.click(x)};
const sample=c('#sample');
// id:[フォルダ, 操作, 切り出しの始まり, 終わり, 高さの上限]
const T={
"shoken-bun":["shoken-bun",async p=>{await p.click('#sample');await p.click('#nums button[data-no="3"]');await p.locator('#records button').first().click();await p.$eval('#setpaste',e=>e.open=false)},"h1","#app",1100],
"shuan":["shuan",async p=>{await p.clock.setFixedTime(new Date('2027-04-14T07:00:00+09:00'));await p.evaluate(()=>{const c={},w=[['3年A組 英語','2年B組 英語','3年C組 英語','1年A組 英語','3年A組 英語'],['2年B組 英語','3年C組 英語','','3年A組 英語','学年会'],['','3年A組 英語','2年B組 英語','3年C組 英語','1年A組 英語'],['3年C組 英語','','1年A組 英語','2年B組 英語',''],['1年A組 英語','1年A組 英語','3年A組 英語','','2年B組 英語'],['道徳','','総合','総合','学級活動']];w.forEach((r,y)=>r.forEach((v,x)=>{if(v)c['0|'+(x+1)+'|'+(y+1)]=v}));localStorage.setItem('akikoma-shuan',JSON.stringify({v:1,school:'j',days:5,periods:6,stamp:true,sub:'英語科',tables:[{from:'2027-04-05',patterns:1,cells:c}],ex:[{from:'2027-04-16',to:'2027-04-16',kind:'short',limit:4,text:'授業参観'}],weekPat:{},cells:{'2027-04-14|1':{t:'小テストを返す'}},memo:{'2027-04-12':'金曜までに提出物を集める'},plans:[{id:'a',name:'3年英語',text:['自己紹介の表現','現在完了形の導入','本文の読み取り','ペアで伝え合う','まとめと小テスト','復習','発表の準備','発表'].join('\n')}],assign:{'3年A組英語':{plan:'a',from:'2027-04-12',start:1,name:'3年A組 英語'},'3年C組英語':{plan:'a',from:'2027-04-12',start:1,name:'3年C組 英語'}}}))});await p.reload()},"#weekbar","#memorow",1100],
"test-tsukuri":["test-tsukuri",async p=>{await p.selectOption('#sample','en');await p.waitForTimeout(500)},"#tabs","#scroll",1100],
"gakunenmatsu":["gakunenmatsu",async p=>{},"h1","#out",1100],
"jikoshoukai":["jikoshoukai",async p=>{},"h1","#out",1100],
"pairtalk":["pairtalk",async p=>{await p.selectOption('#sample','talk');await p.waitForTimeout(400)},"h2","#scroll",1100],
"tairyoku":["tairyoku",async p=>{await p.click('#sample')},"h1","#big",1100],
"link":["link",async p=>{for(const [g,n,u] of [['校務','出張の手引き','https://example.com/trip'],['校務','行事予定表','https://example.com/calendar'],['授業','英語の音声教材','https://example.com/audio']]){await p.fill('#name',n);await p.fill('#group',g);await p.fill('#url',u);await p.click('#form button')}},"h1","#list",1100],
"bingo":["bingo",async p=>{},"#pnote","#out",1100],
"toi":["toi",async p=>{},"h1","#stage",1100],
countdown:['countdown',async p=>{await p.clock.setFixedTime(new Date('2027-01-12T08:30:00+09:00'));await p.reload();await p.fill('#off','2/11\n2/23')},'h1','#stage',1100],
hanashi:['hanashi',async p=>{},'h1','#stage',1100],
shiori:['shiori',async p=>{await p.click('#sample')},'#preview','.page >> nth=1',1100],
kurasugae:['kurasugae',async p=>{await p.click('#sample');await p.click('#make');await p.waitForSelector('#res:not([hidden])')},'#res','#classes',1100],
taisen:['taisen',async p=>{await p.click('#sample');await p.selectOption('#kind','cup');await p.click('#make')},'h1','#res',1100],mensetsu:['mensetsu',async p=>{await p.clock.install();await p.reload();await p.click('#next');await p.clock.runFor(23000)},'h1','.row:has(#next)'],
pdfmatome:['pdf-matome',async p=>{await p.click('#sample');await p.waitForFunction(()=>document.querySelectorAll('#pages img').length===5)},'#view','#view'],qr:['qr',c('#sample'),'h1','#view'],
timer:['jugyo-timer',async p=>{await p.clock.install();await p.reload();await p.selectOption('#view','both');await c('text="5分"','#start')(p);await p.clock.runFor(48000)}],
stopwatch:['stopwatch',async p=>{await p.clock.install();await p.reload();await p.fill('.row input:not([type=checkbox])','3').catch(()=>{});await p.click('#start');for(const t of [12370,11900,13050]){await p.clock.runFor(t);await p.click('#lap')}await p.clock.runFor(4230)}],
shimei:['shimei',c('#pick','#pick','#pick')],pair:['pair',c('#go')],happyo:['happyo',c('#go','.it >> nth=0','.it >> nth=1')],yakuwari:['yakuwari',c('#go')],
tokuten:['tokuten',async p=>{const s=[12,9,15,8,11,10];for(let i=0;i<6;i++){const t=p.locator('.t:has(> .score)').nth(i);for(let k=0;k<(s[i]/10|0);k++)await t.locator('text="+10"').click();for(let k=0;k<(s[i]%10/5|0);k++)await t.locator('text="+5"').click();for(let k=0;k<s[i]%5;k++)await t.locator('text="+1"').click()}}],
kuji:['kuji',c('#draw','#draw','#draw','#draw','#draw')],saiten:['saiten-goukei',c('#demo')],sekigae:['sekigae',async p=>{await p.addStyleTag({content:'.ak-up{display:none}'});for(const x of ['#shuffle','.seat >> nth=2','.seat >> nth=9'])await p.click(x)},'h1','#board ~ .row'],
maeseki:['maeseki',c('#sample','#go'),'#verdict','#seats'],zaseki:['zaseki',sample,'#stage','#stage'],hanwake:['hanwake',async p=>{await p.addStyleTag({content:'.ak-up{display:none}'});await p.click('#go')},'h1','#groups'],
hansuu:['hansuu',async p=>{await p.locator('input[type=number]').first().fill('34');await p.keyboard.press('Tab')}],
katayori:['katayori',c('#sample','#go'),'#verdict','.mwrap'],toban:['toban',c('#go')],
teishutsu:['teishutsu',async p=>{for(let n=1;n<=30;n++)if(n%4||n===24)await p.click(`#grid button >> nth=${n-1}`)}],
bunrei:['ai-bunrei',c('[data-a=ex] >> nth=0'),'#list section','#list section'],
okikae:['kojin-jouhou-okikae',async p=>{await p.click('#sample');await p.locator('main section textarea').nth(1).fill('鈴木 花子さんと佐藤さんが、昼休みに言い合いになりました。連絡先は 090-0000-0000 です。');await p.click('#go')},'main section >> nth=1','#copy'],
booklet:['booklet-maker',async p=>{},'h1','.tip'],haifu:['haifu',async p=>{},'#result','#pack'],akiko:['akiko',sample,'#edith','#list'],nagare:['nagare',sample],
zansu:['zansu',sample,'h2 >> nth=0','#res',1400],mendanwari:['mendan',sample,'h2:has-text("面談の時間割り")','#res'],shukin:['shukin',sample,'h2:has-text("番号を押して")','#res'],gyakusan:['gyakusan',sample,'h2:has-text("準備の仕事")','#res',1250],
matome:['matome',async p=>{await p.click('#sample');await p.click('#run')},'#result','#summary',1200],
flash:['flashcard',c('#sample','#start','#next','#next'),'#play','#play']};
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--lang=ja-JP'],env:{...process.env,LANG:'ja_JP.UTF-8',LANGUAGE:'ja'}});const only=process.argv.slice(2);let d=fs.readFileSync('data.js','utf8');const q=Object.keys(T).filter(k=>!only.length||only.includes(k)),R={};
await Promise.all([1,2,3,4].map(async()=>{while(q.length){const id=q.shift(),[dir,act,from='h1',to,max=1000]=T[id];const p=await b.newPage({viewport:{width:900,height:900},deviceScaleFactor:2,locale:'ja-JP'});p.setDefaultTimeout(5000);
try{await p.goto((dir==='pdf-matome'?await http():'file://'+process.cwd())+'/'+dir+'/index.html'); /* pdf.js は file:// では読めない */await p.evaluate(()=>localStorage.clear());await act(p);await p.addStyleTag({content:'.ak-bar{visibility:hidden}'});await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready.then(()=>0));await p.waitForTimeout(150);
for(const [q,k] of [[from,'previousElementSibling'],[to,'nextElementSibling']])if(to)await p.locator(q).first().evaluate((e,k)=>{for(;e&&e!==document.body;e=e.parentElement)for(let n=e[k];n;n=n[k])n.style.visibility='hidden'},k);
const y0=(await p.locator(from).first().boundingBox()).y;let e=to&&await p.locator(to).first().boundingBox();const end=e?e.y+e.height:await p.evaluate(()=>Math.max(...[...document.querySelectorAll('#app > *')].filter(x=>x.offsetHeight).map(x=>x.getBoundingClientRect().bottom)));
const y=Math.max(0,Math.round(y0-28)),h=Math.round(Math.min(max,end+28-y));await p.screenshot({path:`img/${id}.png`,fullPage:true,clip:{x:0,y,width:900,height:h}});R[id]=[1800,h*2]}catch(x){console.log('NG',id,x.message.slice(0,200))}await p.close()}}));await b.close();
for(const [id,[w,h]] of Object.entries(R)){const f=`img/${id}.png`,i=d.search(new RegExp(`"?img"?: ?['"]${f.replace('.','\\.')}['"]`));if(i<0){console.log('NG data',id);continue}d=d.slice(0,i)+d.slice(i).replace(/("?w"?: ?)\d+(, ?"?h"?: ?)\d+/,`$1${w}$2${h}`)}
fs.writeFileSync('data.js',d);console.log(Object.keys(R).length,'枚')})()
