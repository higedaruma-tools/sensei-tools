{
const $=i=>document.getElementById(i),by=id=>ITEMS.find(x=>x.id===id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(CFG.key+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(CFG.key+k,JSON.stringify(v))}catch{}};
const K={open:'開くだけ',dl:'保存して使う',in:CFG.inLabel,mv:'動画'},GO={open:'開いて使う',dl:'保存する',mv:'動画を見る'};
const TAB=k=>CFG.tabs.find(t=>t.id===k),inTab=(x,t)=>TAB(t).f(x);
/* 道具の数は動画(k:'mv')を除く。画面に出す数はすべてここから作る */
const nTools=a=>a.filter(x=>x.k!=='mv').length;
const nLabel=(a,u)=>{const t=nTools(a),v=a.length-t;return!v?`${t}${u}`:t?`${t}${u}と動画${v}本`:`動画${v}本`};
let S={tab:CFG.tabs[0].id,g:'',s:'',c:'',only:false,alt:false,view:load('view','rows'),q:'',mo:0};
let stars=load('star',[]).filter(by),opens=load('open',{});
const kana=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const IDX=new Map(ITEMS.map(x=>[x.id,kana([x.n,x.m,x.d,x.y,x.c.join(' '),x.s.join(' '),x.sh?'特別支援':''].join(' '))]));
/* 言いかえ(data.js の SYN)。打った言葉そのものが左の欄にあるときだけ、右の言葉でも探す */
const ALT=new Map();SYN.forEach(([from,to])=>from.split(' ').forEach(f=>ALT.set(kana(f),[...(ALT.get(kana(f))||[]),...to.split(' ').map(kana)])));
/* 合うほど大きい点。名前、ひとこと、それ以外の順。言いかえで当たったものは低め。合わなければ0 */
const point=(x,w)=>{const n=kana(x.n),m=kana(x.m),t=IDX.get(x.id),at=(a,p)=>n.includes(a)?p[0]:m.includes(a)?p[1]:t.includes(a)?p[2]:0;return Math.max(at(w,[9,6,3]),...(ALT.get(w)||[]).map(a=>at(a,[5,4,2])))};
const now=new Date(),mo=now.getMonth()+1;
const isNew=x=>{if(!x.add||x.add<CFG.newFrom&&x.add>CFG.newFrom0)return false;const d=(now-new Date(+x.add.slice(0,4),+x.add.slice(5,7)-1,+x.add.slice(8)))/864e5;return d>=0&&d<=30};
const say=t=>{($('dlg').open?$('dlg'):document.body).append($('toast'));$('toast').textContent=t;$('toast').hidden=false;clearTimeout(say.h);say.h=setTimeout(()=>$('toast').hidden=true,2600)};
const go=(id)=>$(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
const hash=h=>{try{history.replaceState(null,'',h)}catch{}};

const starB=x=>`<button class="star" data-star="${x.id}" aria-pressed="${stars.includes(x.id)}" aria-label="${esc(x.n)}を${stars.includes(x.id)?'あとで使うから外す':'あとで使うにとっておく'}">${stars.includes(x.id)?'★ とってある':'☆ あとで'}</button>`;
const goB=x=>x.gd&&x.k==='dl'?`<button class="go" data-open="${x.id}">中を見る・使い方</button>`:x.k==='in'?`<button class="go" data-run="${x.id}">はじめる</button>`:x.u?`<a class="go" href="${esc(x.u)}" target="_blank" rel="noopener" data-cnt="${x.id}">${GO[x.k]}</a>`:'';
const vidB=x=>x.v?`<a class="go ln" href="${x.v.u}" target="_blank" rel="noopener">▶ 使い方の動画</a>`:'';
const badge=x=>`${isNew(x)?'<span class="k new">新しい</span>':''}<span class="k">${K[x.k]}</span>`;
const why=x=>TAB(S.tab).why&&!S.q?x[TAB(S.tab).why]+'。'+x.d:x.d;
const shot=x=>`<button class="shot${x.gd.w/x.gd.h>2?' wide':''}" data-open="${x.id}" aria-label="${esc(x.n)}の画面と使い方を見る"><img src="${x.gd.img}" alt="" loading="lazy"></button>`;
const card=x=>`<article class="card">${shot(x)}<button class="t" data-open="${x.id}">${esc(x.n)}</button><p class="d">${esc(why(x))}</p><div class="row">${badge(x)}</div><div class="row">${goB(x)}${starB(x)}</div></article>`;
const line=x=>`<article class="li" data-i="${x.id}"><button class="t" data-open="${x.id}"><b>${esc(x.n)}</b><span>${esc(x.m)}</span></button><div class="row">${isNew(x)?'<span class="k new">新しい</span>':''}${x.k==='dl'?'<span class="k">保存して使う</span>':`<a href="${esc(x.u)}" target="_blank" rel="noopener" data-cnt="${x.id}">${GO[x.k]}</a>`}${starB(x)}</div></article>`;
const pv=id=>{const x=by(id);if(!x||S.view!=='rows')return;$('pv').dataset.i=id;$('pv').innerHTML=`<button class="im" data-open="${id}" aria-label="${esc(x.n)}の画面と使い方を見る"><img src="${x.gd.img}" width="${x.gd.w}" height="${x.gd.h}" alt="${esc(x.gd.alt)}"></button><div><p>${esc(why(x))}</p><div class="row">${goB(x)}${x.k==='open'?`<button class="go ln" data-open="${id}">使い方を見る</button>`:''}${starB(x)}</div></div>`;document.querySelectorAll('#list .li').forEach(e=>e.classList.toggle('sel',e.dataset.i===id))};

const board=()=>{const t=$('tsuki'),l=t.scrollLeft;t.innerHTML=CFG.board(mo,S.mo);const c=t.querySelector(`[data-mo="${S.mo}"]`);t.scrollLeft=c&&t.scrollWidth>t.clientWidth?c.offsetLeft-t.offsetLeft-20:l};
const month=n=>{const y=YEAR.find(a=>a[0]===n);reset();if(y[2]){S.tab=CFG.sceneTab(y[2]);S.c=y[2]}else S.q=y[3];S.mo=n;list()};
/* 4つの場面。LIVE にある道具は、その場で小さく動く */
const nums=n=>Array.from({length:n},(_,i)=>i+1),mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let left=252,run1=!matchMedia('(prefers-reduced-motion:reduce)').matches,pt=12,last={},done=new Set([1,2,3,5,6,7,9,10]);
const cells=(a,on)=>`<span class="mini">${a.map(n=>`<span${on?.has(n)?' class="on"':''}>${n}</span>`).join('')}</span>`,unit=(n,t)=>`<b>${n}</b>${t}`;
const mmss=()=>String(left/60|0).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
const other=n=>{let v;do v=1+(Math.random()*n|0);while(v===last[n]);return last[n]=v};
const LIVE={timer:[()=>run1?'止める':'動かす',f=>{if(f)run1=!run1;return mmss()}],sekigae:[()=>'席替えする',()=>cells(mix(nums(24)))],shimei:[()=>'指名する',()=>unit(other(30),'番')],teishutsu:[()=>'1人ぶん印をつける',f=>{if(f){const r=nums(24).filter(n=>!done.has(n));r.length?done.add(mix(r)[0]):done.clear()}return cells(nums(24),done)}],tokuten:[()=>'1点足す',f=>unit(f?++pt:pt,'点')],hanwake:[()=>'班を引く',()=>unit(other(6),'班')]};
const lv=id=>document.querySelector(`[data-lv="${id}"]`),live=id=>{lv(id).innerHTML=LIVE[id][1](1);document.querySelector(`[data-live="${id}"]`).textContent=LIVE[id][0]()};
const val=id=>`<div class="lv" data-lv="${id}"${id==='timer'?'':' aria-live="polite"'}>${LIVE[id][1]()}</div>`,tryB=id=>`<button class="go ln" data-live="${id}">${LIVE[id][0]()}</button>`,nm=x=>`<h3><button class="t" data-open="${x.id}">${esc(x.n)}</button></h3>`;
const VIEW={
 timer:x=>`<div class="timer onkey">${nm(x)}<p>${esc(x.m)}</p>${val(x.id)}<div class="row">${goB(x)}${tryB(x.id)}</div></div>`,
 te:x=>`<div class="te">${nm(x)}<p>${esc(x.m)}</p>${val(x.id)}<div class="row">${tryB(x.id)}${goB(x)}</div></div>`,
 zu:x=>`<div class="zu">${nm(x)}<p>${esc(x.m)}</p>${val(x.id)}<div class="row">${goB(x)}${tryB(x.id)}</div></div>`,
 txt:(x,d)=>`<li><button class="t" data-open="${x.id}"><b>${esc(x.n)}</b><span>${esc(d||x.m)}</span></button></li>`};
const koma=()=>{const k=CFG.koma,g=(id,h)=>$(id).innerHTML=h,m=(a,f)=>a.map(by).map(x=>f(x)).join('');
 g('b-jugyo',VIEW.timer(by(k.jugyo[0]))+`<div class="nows">${m(k.jugyo.slice(1),VIEW.te)}</div>`);
 g('b-gakkyu',m(k.gakkyu.slice(0,2),VIEW.zu)+`<ul class="txt">${m(k.gakkyu.slice(2),x=>VIEW.txt(x,x.d))}</ul>`);
 g('b-tesuto',m(k.tesuto,x=>VIEW.txt(x,x.d.split('。')[0]+'。')));g('b-koumu',m(k.koumu,VIEW.txt));
 setInterval(()=>{if(run1&&!document.hidden){left=left?left-1:300;lv('timer').textContent=mmss()}},1000)};
const day=Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(2026,0,1))/864e5);
const pick=(a)=>by(a[((day%a.length)+a.length)%a.length]);
const three=()=>{$('three').innerHTML=CFG.today.map(([l,a])=>[l,pick(a)]).map(([l,x])=>`<article class="td">${shot(x)}<div><p class="tag">${l}</p><button class="t" data-open="${x.id}">${esc(x.n)}</button><p class="d">${esc(x.d)}</p></div><div class="row">${goB(x)}${starB(x)}</div></article>`).join('')};
const SHELF=CFG.shelf(mo);
$('scenes').innerHTML=SHELF.map(([t,a,n])=>`<div class="scene${n?' now':''}"><h3>${n?mo+'月 ':''}${t}</h3><ul>${a.map(by).map(x=>`<li><button data-open="${x.id}"><b>${esc(x.n)}</b><span class="m">${esc(x.m)}</span></button></li>`).join('')}</ul></div>`).join('');
$('tdate').textContent=`${mo}月${now.getDate()}日（${'日月火水木金土'[now.getDay()]}）。日付が変わると入れ替わります。`;

const shelf=()=>{$('n0').textContent=stars.length;
 $('shelf').innerHTML=stars.length?`<div class="notes">${stars.map(by).map(x=>`<div class="n"><button class="t" data-open="${x.id}"><b>${esc(x.n)}</b><span class="m">${esc(x.m)}</span></button><div class="row">${goB(x)}<button class="x" data-star="${x.id}">外す</button></div></div>`).join('')}</div>`:'<p>まだ何もありません。道具の「☆ あとで」を押すと、ここに並びます。</p>';
 const o=Object.entries(opens).filter(([k,v])=>by(k)&&v>1).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('often').innerHTML=o.length?`<h3>この端末でよく開く道具</h3><div class="row">${o.map(([k,v])=>`<button class="go ln" data-open="${k}">${esc(by(k).n)}（${v}回）</button>`).join('')}</div>`:''};

$('words').innerHTML=CFG.words.map(w=>`<button data-word="${w}">${w}</button>`).join('');
const base=t=>ITEMS.filter(x=>inTab(x,t)&&(!S.only||x.k==='open'||x.k==='in')&&(!S.alt||x.alt));
/* any=true は「言葉のどれか1つでも合う」(全部に合う道具がないときに使う) */
const find=(q,any)=>{const all=ITEMS.filter(x=>!S.only||x.k==='open'||x.k==='in');if(q==='新しい道具')return all.filter(isNew);
 const w=kana(q).split(/[\s、,・]+/).filter(Boolean);
 return all.map(x=>({x,p:w.map(k=>point(x,k))})).filter(r=>r.p.length&&(any?r.p.some(Boolean):r.p.every(Boolean))).map(r=>({x:r.x,s:r.p.reduce((a,b)=>a+b,0)})).sort((a,b)=>b.s-a.s).map(r=>r.x)};
const list=()=>{
 let L,h='',msg='';const q=S.q.trim(),y=S.mo&&YEAR.find(a=>a[0]===S.mo);board();
 document.body.classList.toggle('found',!!q&&!S.mo);$('nav').hidden=!!q||S.alt||!!S.mo;$('q').value=S.mo?'':S.q;$('clear').hidden=!q||!!S.mo;
 document.querySelectorAll('[data-word]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.word===q));
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===S.view));
 $('only').checked=S.only;$('list').className=S.view==='rows'?'rows':'';$('split').className=S.view==='rows'?'split two2':'split';
 if(q){L=find(q);$('lh').textContent=`「${q}」の道具`;
  let part=false;if(!L.length&&!S.mo){L=find(q,true);part=L.length>0}
  msg=L.length&&!S.mo?`${part?'<p class="say">全部の言葉に合う道具はありません。一部の言葉に合う道具を出しています。</p>':''}<div class="row" style="margin-bottom:16px"><button class="go ln" data-reset>さがすのをやめて全部見る</button><button class="go ln" data-tell="view">この結果をほかの先生に教える</button></div>`:'';
 }else if(S.alt){L=ITEMS.filter(x=>x.alt&&(!S.only||x.k==='open'||x.k==='in'));$('lh').textContent='ほかの形がある道具';msg='<div class="row" style="margin-bottom:16px"><button class="go ln" data-reset>全部の道具を見る</button><button class="go ln" data-tell="view">この一覧をほかの先生に教える</button></div>'}
 else{$('lh').textContent='道具をさがす';
  const all=base(S.tab),tb=TAB(S.tab),scenes=tb.scenes||[];
  $('tabs').innerHTML=CFG.tabs.map(({id:k,n})=>`<button role="tab" id="tab-${k}" aria-selected="${k===S.tab}" data-tab="${k}">${n}<small>${nTools(base(k))}</small></button>`).join('');
  const sj=tb.subj?SUBJ.map(s=>s[0]).filter(n=>n!=='学活'):[];
  const hasS=x=>!S.s||x.s.includes(S.s)||x.s.includes('全教科'),hasC=x=>!S.c||x.c.includes(S.c),hasG=(x,g=S.g)=>!g||!x.g||x.g.includes(+g);
  const cs=c=>nTools(all.filter(x=>(!c||x.c.includes(c))&&hasS(x)&&hasG(x))),cj=n=>nTools(all.filter(x=>(!n||x.s.includes(n))&&hasC(x)&&hasG(x))),cg=g=>nTools(all.filter(x=>hasG(x,g)&&hasS(x)&&hasC(x)));
  $('fac').innerHTML=(!tb.grade?'':`<b>学年</b><div class="chips">${['',1,2,3].map(g=>`<button class="chip" data-g="${g}" aria-pressed="${S.g==g}">${g?'中'+g:'すべて'}<small>${cg(g)}</small></button>`).join('')}</div>`)+(sj.length?`<b>教科</b><div class="chips"><button class="chip" data-s="" aria-pressed="${!S.s}">すべて<small>${cj('')}</small></button>${sj.map(n=>`<button class="chip" data-s="${n}" aria-pressed="${S.s===n}">${n}<small>${cj(n)}</small></button>`).join('')}</div>`:'')+(scenes.length?`<b>場面</b><div class="chips"><button class="chip" data-c="" aria-pressed="${!S.c}">すべて<small>${cs('')}</small></button>${scenes.map(n=>`<button class="chip" data-c="${n}" aria-pressed="${S.c===n}">${n}<small>${cs(n)}</small></button>`).join('')}</div>`:'');
  L=all.filter(x=>hasS(x)&&hasC(x)&&hasG(x));
  if(S.s&&S.s!=='全教科'){const own=L.filter(x=>x.s.includes(S.s));L=[...own,...L.filter(x=>!x.s.includes(S.s))];
   if(!own.length&&L.length)msg=`<p class="say">${esc(S.s)}だけの道具はまだありません。どの教科でも使える道具を出しています。</p>`}
  if(tb.say)msg+=tb.say;
  msg+='<div class="row" style="margin-bottom:16px"><button class="go ln" data-tell="view">この絞り込みをほかの先生に教える</button></div>';
 }
 if(y){$('lh').textContent=`${S.mo}月、${y[1]}に使う道具`;msg='<div class="row" style="margin-bottom:16px"><button class="go ln" data-reset>全部の道具を見る</button><button class="go ln" data-tell="view">この月の道具をほかの先生に教える</button></div>'}
 $('lc').textContent=nLabel(L,'個');const one=S.view==='rows'?line:card,wrap=a=>S.view==='rows'?a.map(one).join(''):`<div class="grid">${a.map(one).join('')}</div>`;
 if(!L.length)h=`<div class="zero"><p>${q?`「${esc(q)}」に合う道具はまだありません。短いことばや、ひらがなでも探せます。`:'この組み合わせの道具はまだありません。'}</p><p class="row" style="margin-top:14px"><button class="go" data-reset>条件をけして全部見る</button><a class="go ln" href="contact.html">こんな道具がほしい、と伝える</a></p></div>`;
 else if(!q&&!S.s&&!S.c&&!S.g&&!S.alt&&TAB(S.tab).group){const g=TAB(S.tab).scenes,done=new Set();
  h=g.map(c=>{const a=L.filter(x=>x.c.find(k=>g.includes(k))===c&&!done.has(x.id));a.forEach(x=>done.add(x.id));return a.length?`<h3 class="grp">${c}<small>${nLabel(a,'件')}</small></h3>${wrap(a)}`:''}).join('')}
 else h=wrap(L);
 $('say').innerHTML=msg;$('list').innerHTML=h;$('pv').innerHTML='';$('pv').hidden=!L.length;const f=$('list').querySelector('.li');if(f)pv(f.dataset.i);
};
const news=()=>{$('new').innerHTML=ITEMS.filter(isNew).sort((a,b)=>b.add.localeCompare(a.add)).slice(0,8).map(x=>`<li><button class="r" data-open="${x.id}"><time>${+x.add.slice(5,7)}/${+x.add.slice(8)}</time><b>${esc(x.n)}</b><span class="k">${K[x.k]}</span></button></li>`).join('')+'<li style="border:0;padding-top:16px"><button class="go ln" data-word="新しい道具">新しい道具をすべて見る</button></li>'};
$('ca').textContent=nTools(ITEMS);$('co').textContent=ITEMS.filter(x=>x.k==='open').length;$('cd').textContent=ITEMS.filter(x=>x.k==='dl').length;
$('chlink').href=$('chlink2').href=CH;
const reset=()=>{S.q='';$('q').value='';S.s=S.c=S.g='';S.only=S.alt=false;S.mo=0};
const draw=()=>{list();shelf()};

/* ほかの先生に教える: 今開いているアドレスから作るので、公開先が変わっても直さなくてよい。
   検索語などは # より後ろに入れる(サーバーや解析には送られない)。QRは端末の中で作る */
const HERE=()=>location.href.split('#')[0].split('?')[0];
const shareBox=(title,url)=>{const u=encodeURIComponent(url),t=encodeURIComponent(title);return`<div class="share" data-url="${esc(url)}"><div class="row"><button class="go ln" data-link>リンクをコピー</button><a class="go ln" href="https://social-plugins.line.me/lineit/share?url=${u}" target="_blank" rel="noopener">LINEで送る</a><a class="go ln" href="https://twitter.com/intent/tweet?text=${t}&url=${u}" target="_blank" rel="noopener">Xで送る</a><button class="go ln" data-qr aria-expanded="false">QRコードを表示</button></div><div class="qr" hidden></div><p class="m url">${esc(url)}</p></div>`};
const viewURL=()=>{const p=new URLSearchParams();if(S.mo)p.set('m',S.mo);else if(S.q.trim())p.set('q',S.q.trim());else{if(S.alt)p.set('alt',1);p.set('t',S.tab);for(const k of ['c','s','g'])if(S[k])p.set(k,S[k])}if(S.only)p.set('only',1);return HERE()+'#v?'+p};
const openView=h=>{if($('dlg').open)$('dlg').close();const p=new URLSearchParams(h.slice(2)),m=+p.get('m');reset();
 if(YEAR.some(a=>a[0]===m))month(m);else{/* URLは誰でも作れるので、知っている値だけを受け取る(そのまま画面に出さない) */
  if(TAB(p.get('t')))S.tab=p.get('t');const ok=(k,f)=>{const v=p.get(k)||'';return v&&f(v)?v:''};
  S.q=p.get('q')||'';S.c=ok('c',v=>ITEMS.some(x=>x.c.includes(v)));S.s=ok('s',v=>SUBJ.some(a=>a[0]===v));S.g=ok('g',v=>['1','2','3'].includes(v));S.alt=!!p.get('alt')}
 S.only=!!p.get('only');list();hash('#sagasu');go('sagasu')};
const tell=what=>{const site=what==='site';$('dt').textContent=site?'あきこまをほかの先生に教える':'この一覧をほかの先生に教える';
 $('db').innerHTML=`<div class="dbody">${site?'':`<p>開くと、${esc($('lh').textContent)}(${esc($('lc').textContent)})が同じ条件で表示されます。</p>`}${shareBox(site?'あきこま｜中学校の先生の、授業と校務の道具箱':'あきこま：'+$('lh').textContent,site?HERE():viewURL())}</div>`;
 shown='';if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
const save1=x=>x.k==='dl'?`<a class="go" href="${esc(x.u)}" target="_blank" rel="noopener" data-cnt="${x.id}">このファイルを保存する</a>`:goB(x);
const guide=x=>{const g=x.gd;return`<div class="guide"><button class="zoom" data-zoom aria-pressed="false"><img src="${g.img}" alt="${esc(g.alt)}" width="${g.w}" height="${g.h}"></button>${g.steps?`<p class="m">画像を押すと大きくなります。中身は架空の例です。</p><dl class="io"><dt>入れるもの</dt><dd>${esc(g.in)}</dd><dt>できること</dt><dd>${esc(g.out)}</dd></dl><h4>使い方</h4><ol>${g.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:`<p class="m">使い方は、下の「動画を見る」で説明しています。</p>`}${x.page?`<p class="m"><a href="${x.page}">くわしい説明のページ</a></p>`:''}<div class="row">${save1(x)}${vidB(x)}${starB(x)}</div>${x.v?`<p class="m">動画：第${x.v.no}回 ${esc(x.v.t)}（<a href="${CH}" target="_blank" rel="noopener">ひげだるまチャンネル</a>）</p>`:''}</div>`};
const detail=x=>{const alt=[...(x.alt||[]).map(([t,id])=>`<button class="go ln" data-open="${id}">${esc(t)}</button>`),...(x.alt2||[]).map(([t,u])=>`<a class="go ln" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`)].join('');
 $('dt').textContent=x.n;
 const rest=`<p class="m">学年：${x.g?'中'+x.g.join('、中'):'中1〜中3'}　場面：${x.c.join('、')}　教科：${x.s.join('、')}</p>${alt?`<div><b>ほかの形</b><div class="row" style="margin-top:6px">${alt}</div></div>`:''}${x.u?`<button class="star" data-copy="${x.id}">名前とリンクをコピー</button>`:''}<div><b>ほかの先生に教える</b>${shareBox('あきこま：'+x.n,HERE()+'#i-'+x.id)}</div>`;
 $('db').innerHTML=`<div class="dbody"><p>${esc(x.d)}</p>${guide(x)}${rest}</div>`;
 show('i-'+x.id)};
let shown='';
const show=h=>{shown=h;hash('#'+h);if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
let stop=null;const run=id=>{stop?.();stop=null;const x=by(id);$('dt').textContent=x.n;$('db').innerHTML='<div class="app"></div>';count(id);show('i-'+id);stop=APPS[id]($('db').firstChild,{load,save,esc,copy})||null};
const count=id=>{opens[id]=(opens[id]||0)+1;save('open',opens);shelf()};
const copy=(t,m)=>{const bad=()=>say('コピーできませんでした。文を長押しして選んでください。');try{navigator.clipboard.writeText(t).then(()=>say(m),bad)}catch{bad()}};
$('close').onclick=()=>$('dlg').close();
$('dlg').addEventListener('close',()=>{stop?.();stop=null;shown='';$('db').innerHTML='';hash('#sagasu')});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});

document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(d.star){const on=!stars.includes(d.star);stars=on?[d.star,...stars]:stars.filter(i=>i!==d.star);save('star',stars);
  const x=by(d.star);shelf();document.querySelectorAll(`.star[data-star="${d.star}"]`).forEach(s=>{s.outerHTML=starB(x)});(document.querySelector(`${$('dlg').open?'dialog ':''}.star[data-star="${d.star}"]`))?.focus({preventScroll:true});say(on?`「${x.n}」をとっておきました`:`「${x.n}」を外しました`)}
 else if(d.live)live(d.live);
 else if(d.mo){month(+d.mo);document.querySelector(`[data-mo="${d.mo}"]`)?.focus({preventScroll:true});go('tsuki')}
 else if(d.open)detail(by(d.open));
 else if('zoom' in d){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.scrollLeft=0}
 else if(d.run)run(d.run);
 else if(d.tell)tell(d.tell);
 else if('link' in d)copy(b.closest('.share').dataset.url,'リンクをコピーしました');
 else if('qr' in d){const s=b.closest('.share'),q=s.querySelector('.qr');q.hidden=!q.hidden;if(!q.hidden){q.innerHTML=qrSvg(s.dataset.url)||'<p class="m">このリンクは長いため、QRコードにできません。「リンクをコピー」を使ってください。</p>';q.scrollIntoView({block:'nearest'})}b.setAttribute('aria-expanded',!q.hidden);b.textContent=q.hidden?'QRコードを表示':'QRコードを閉じる'}
 else if(d.cnt)count(d.cnt);
 else if(d.sub){reset();S.tab=CFG.subTab;S.s=d.sub;list();go('sagasu')}
 else if(d.scene){reset();S.tab=CFG.sceneTab(d.scene);S.c=d.scene;list();go('sagasu')}
 else if(d.tab){S.tab=d.tab;S.s=S.c=S.g='';list();$('tab-'+d.tab).focus({preventScroll:true});$('tab-'+d.tab).scrollIntoView({block:'nearest',inline:'center'})}
 else if('s' in d){S.s=d.s;list();document.querySelector(`[data-s="${d.s}"]`)?.focus({preventScroll:true})}
 else if('g' in d){S.g=d.g;list();document.querySelector(`[data-g="${d.g}"]`)?.focus({preventScroll:true})}
 else if('c' in d){S.c=d.c;list();document.querySelector(`[data-c="${d.c}"]`)?.focus({preventScroll:true})}
 else if(d.word){const off=!S.mo&&S.q===d.word;S.alt=false;S.mo=0;S.q=$('q').value=off?'':d.word;list();if(!off)go('sagasu')}
 else if(d.view){S.view=d.view;save('view',S.view);list()}
 else if('reset' in d){reset();list();go('ltop')}
 else if('fam' in d)copy([CFG.fam.title,'',...base('katei').map(x=>`・${x.n}：${x.d}`),'',...CFG.fam.notes.map(t=>'※ '+t)].join('\n'),'文をコピーしました');
 else if(d.copy){const x=by(d.copy);copy(`${x.n}\n${x.d}\n${x.u}`,'名前とリンクをコピーしました')}
});
if($('alts'))$('alts').onclick=()=>{reset();S.alt=true;list();go('ltop')};
$('only').onchange=e=>{S.only=e.target.checked;list()};
$('clear').onclick=()=>{S.q=$('q').value='';list();$('q').focus()};
$('q').addEventListener('input',()=>{S.q=$('q').value;S.alt=false;S.mo=0;list()});
$('find').onsubmit=e=>{e.preventDefault();$('q').blur();go('sagasu')};
addEventListener('keydown',e=>{if(e.key==='/'&&!$('dlg').open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('q').focus()}});
const pk=e=>{const r=e.target.closest('.li');if(r&&r.dataset.i!==$('pv').dataset.i)pv(r.dataset.i)};
$('list').addEventListener('pointerover',pk);$('list').addEventListener('focusin',pk);
const route=()=>{const h=location.hash.slice(1);if(h.startsWith('v?'))return openView(h);if(h.startsWith('i-')&&h!==shown&&by(h.slice(2)))detail(by(h.slice(2)))};
addEventListener('hashchange',route);
const start=d=>{if(d&&d.S&&TAB(d.S.tab)){S={...S,...d.S};$('q').value=S.q}else S.mo=mo,S.q='',(y=>y[2]?(S.tab=CFG.sceneTab(y[2]),S.c=y[2]):S.q=y[3])(YEAR.find(a=>a[0]===mo));koma();three();news();draw();route()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data??{});
}
