{
const $=i=>document.getElementById(i),by=id=>ITEMS.find(x=>x.id===id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(CFG.key+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(CFG.key+k,JSON.stringify(v))}catch{}};
const P={timer:'<circle cx="24" cy="27" r="16"/><path d="M24 27V17M19 5h10M24 5v6M37 13l3 3"/>',dice:'<rect x="8" y="8" width="32" height="32" rx="6"/><path d="M17 17h.1M31 17h.1M24 24h.1M17 31h.1M31 31h.1" stroke-width="5"/>',people:'<circle cx="17" cy="16" r="6"/><circle cx="33" cy="18" r="5"/><path d="M5 40c0-9 5-14 12-14s12 5 12 14M31 27c7 0 12 4 12 13"/>',list:'<path d="M18 12h23M18 24h23M18 36h23M7 12h3M7 24h3M7 36h3"/>',chart:'<path d="M7 6v35h35M16 34V24M25 34V13M34 34V20" />',doc:'<path d="M11 5h18l9 9v29H11zM28 5v10h10M17 23h15M17 30h15M17 37h9"/>',table:'<rect x="6" y="8" width="36" height="32" rx="2"/><path d="M6 18h36M6 29h36M18 8v32"/>',cal:'<rect x="6" y="10" width="36" height="32" rx="3"/><path d="M6 19h36M15 5v9M33 5v9M14 28h6M28 28h6M14 35h6"/>',check:'<rect x="7" y="7" width="34" height="34" rx="4"/><path d="M15 25l7 7 12-15"/>',pen:'<path d="M9 39l3-10L33 8l7 7-21 21zM29 12l7 7M26 41h15"/>',talk:'<path d="M6 8h36v24H24l-9 9v-9H6zM15 17h18M15 24h11"/>',calc:'<rect x="10" y="5" width="28" height="38" rx="3"/><path d="M16 12h16v6H16zM17 26h.1M24 26h.1M31 26h.1M17 34h.1M24 34h.1M31 34h.1" stroke-width="3.5"/>',seat:'<path d="M12 6h24v5H12zM6 18h10v8H6zM19 18h10v8H19zM32 18h10v8H32zM6 33h10v8H6zM19 33h10v8H19zM32 33h10v8H32z"/>',ball:'<circle cx="24" cy="24" r="18"/><path d="M24 6v36M6 24h36M11 11c8 7 8 19 0 26M37 11c-8 7-8 19 0 26"/>',book:'<path d="M24 12c-5-5-12-5-18-4v29c6-1 13-1 18 4 5-5 12-5 18-4V8c-6-1-13-1-18 4zM24 12v29"/>',play:'<rect x="5" y="9" width="38" height="30" rx="4"/><path d="M20 17l12 7-12 7z" fill="currentColor"/>'};
const svg=i=>`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${P[i]}</svg>`;
const sub=n=>SUBJ.find(s=>s[0]===n);
const col=x=>{const s=x.s.find(n=>n!=='全教科'&&n!=='学活');return s?sub(s)[2]:CFG.col[x.c[0]]};
const lab=x=>x.s.find(n=>n!=='全教科'&&n!=='学活')||x.c[0];
const K={open:'開くだけ',dl:'保存して使う',in:CFG.inLabel,mv:'動画'},GO={open:'開いて使う',dl:'保存する',mv:'動画を見る'};
const TAB=k=>CFG.tabs.find(t=>t.id===k),inTab=(x,t)=>TAB(t).f(x);
let S={tab:CFG.tabs[0].id,g:'',s:'',c:'',only:false,alt:false,view:load('view',innerWidth<640?'rows':'card'),q:''};
let stars=load('star',[]).filter(by),opens=load('open',{});
const kana=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const IDX=new Map(ITEMS.map(x=>[x.id,kana([x.n,x.m,x.d,x.y,x.c.join(' '),x.s.join(' ')].join(' '))]));
const now=new Date(),mo=now.getMonth()+1;
const isNew=x=>{if(!x.add||x.add<CFG.newFrom&&x.add>CFG.newFrom0)return false;const d=(now-new Date(+x.add.slice(0,4),+x.add.slice(5,7)-1,+x.add.slice(8)))/864e5;return d>=0&&d<=30};
const say=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(say.h);say.h=setTimeout(()=>$('toast').hidden=true,2600)};
const go=(id)=>$(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
const hash=h=>{try{history.replaceState(null,'',h)}catch{}};

const starB=x=>`<button class="star" data-star="${x.id}" aria-pressed="${stars.includes(x.id)}" aria-label="${esc(x.n)}を${stars.includes(x.id)?'あとで使うから外す':'あとで使うにとっておく'}">${stars.includes(x.id)?'★ とってある':'☆ あとで'}</button>`;
const goB=x=>x.gd&&x.k==='dl'?`<button class="go" data-open="${x.id}">中を見る・使い方</button>`:x.k==='in'?`<button class="go" data-run="${x.id}">はじめる</button>`:x.u?`<a class="go" href="${esc(x.u)}" target="_blank" rel="noopener" data-cnt="${x.id}">${GO[x.k]}</a>`:'';
const vidB=x=>x.v?`<a class="go ln" href="${x.v.u}" target="_blank" rel="noopener">▶ 使い方の動画</a>`:'';
const badge=x=>`${isNew(x)?'<span class="k new">新しい</span>':''}<span class="k">${K[x.k]}</span>`;
const card=x=>`<article class="card">${x.gd?`<button class="pic shot" data-open="${x.id}" aria-label="${esc(x.n)}の画面と使い方を見る"><img src="${x.gd.img}" alt="" loading="lazy"></button>`:`<div class="pic" style="background:${col(x)}"><span>${esc(lab(x))}</span>${svg(x.i)}</div>`}<div class="in"><button class="t" data-open="${x.id}">${esc(x.n)}</button><p class="m">${esc(x.m)}</p><p class="d">${esc(TAB(S.tab).why&&!S.q?x[TAB(S.tab).why]+'。'+x.d:x.d)}</p><div class="row bd">${badge(x)}</div><div class="row">${goB(x)}${x.gd&&x.gd.steps&&x.k==='open'?`<button class="go ln" data-open="${x.id}">使い方を見る</button>`:''}${vidB(x)}${starB(x)}</div></div></article>`;

const board=()=>{$('bhint').textContent=CFG.hint;$('tt').innerHTML=CFG.board(mo)};
const day=Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(2026,0,1))/864e5);
const pick=(a)=>by(a[((day%a.length)+a.length)%a.length]);
const three=()=>{const T3=CFG.today.map(([l,a])=>[l,pick(a)]);
 $('three').innerHTML=T3.map(([l,x])=>`<article class="big"><div class="pic" style="background:${col(x)}"><span class="tag">${l}</span>${svg(x.i)}</div><div class="in"><button class="t" data-open="${x.id}">${esc(x.n)}</button><p class="d">${esc(x.d)}</p><div class="row">${goB(x)}${starB(x)}</div></div></article>`).join('')};
const SHELF=CFG.shelf(mo);
$('scenes').innerHTML=SHELF.map(([t,a,n])=>`<div class="scene${n?' now':''}"><h3>${n?mo+'月 ':''}${t}</h3><ul>${a.map(by).map(x=>`<li><button data-open="${x.id}"><span class="sq" style="background:${col(x)}">${svg(x.i)}</span><span><b>${esc(x.n)}</b><span class="m">${esc(x.m)}</span></span></button></li>`).join('')}</ul></div>`).join('');
$('tdate').textContent=`${mo}月${now.getDate()}日（${'日月火水木金土'[now.getDay()]}）。日付が変わると入れ替わります。`;

const shelf=()=>{$('n0').textContent=stars.length;
 $('shelf').innerHTML=stars.length?`<div class="notes">${stars.map(by).map(x=>`<div class="note"><button class="t" data-open="${x.id}">${esc(x.n)}</button><span style="font-size:14px">${esc(x.m)}</span><div class="row">${goB(x)}<button class="x" data-star="${x.id}">はがす</button></div></div>`).join('')}</div>`:'<p class="empty">まだ何もありません。道具の「☆ あとで」を押すと、ここに付箋のように並びます。</p>';
 const o=Object.entries(opens).filter(([k,v])=>by(k)&&v>1).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('often').innerHTML=o.length?`<h3 style="margin:30px 0 10px">この端末でよく開く道具</h3><div class="row">${o.map(([k,v])=>`<button class="go ln" style="border-color:currentColor;color:inherit" data-open="${k}">${esc(by(k).n)}（${v}回）</button>`).join('')}</div>`:''};

$('words').innerHTML=CFG.words.map(w=>`<button class="chip" data-word="${w}">${w}</button>`).join('');
const base=t=>ITEMS.filter(x=>inTab(x,t)&&(!S.only||x.k==='open'||x.k==='in')&&(!S.alt||x.alt));
const find=q=>{const w=kana(q).split(/\s+/).filter(Boolean);return ITEMS.filter(x=>(!S.only||x.k==='open'||x.k==='in')&&(q==='新しい道具'?isNew(x):w.every(k=>IDX.get(x.id).includes(k))))};
const list=()=>{
 let L,h='',msg='';const q=S.q.trim();
 $('nav').hidden=!!q||S.alt;$('clear').hidden=!q;
 document.querySelectorAll('[data-word]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.word===q));
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===S.view));
 $('only').checked=S.only;$('list').className=S.view==='rows'?'rows':'';
 if(q){L=find(q);$('lh').textContent=`「${q}」の道具`;
  msg=L.length?'<div class="row" style="margin-bottom:16px"><button class="go ln" data-reset>さがすのをやめて全部見る</button></div>':'';
 }else if(S.alt){L=ITEMS.filter(x=>x.alt&&(!S.only||x.k==='open'||x.k==='in'));$('lh').textContent='ほかの形がある道具';msg='<div class="row" style="margin-bottom:16px"><button class="go ln" data-reset>全部の道具を見る</button></div>'}
 else{$('lh').textContent='道具をさがす';
  const all=base(S.tab),tb=TAB(S.tab),scenes=tb.scenes||[];
  $('tabs').innerHTML=CFG.tabs.map(({id:k,n})=>`<button role="tab" id="tab-${k}" aria-selected="${k===S.tab}" data-tab="${k}">${n}<small>${base(k).length}</small></button>`).join('');
  const sj=tb.subj?SUBJ.map(s=>s[0]).filter(n=>n!=='学活'):[];
  const hasS=x=>!S.s||x.s.includes(S.s)||x.s.includes('全教科'),hasC=x=>!S.c||x.c.includes(S.c),hasG=(x,g=S.g)=>!g||!x.g||x.g.includes(+g);
  const cs=c=>all.filter(x=>(!c||x.c.includes(c))&&hasS(x)&&hasG(x)).length,cj=n=>all.filter(x=>(!n||x.s.includes(n))&&hasC(x)&&hasG(x)).length,cg=g=>all.filter(x=>hasG(x,g)&&hasS(x)&&hasC(x)).length;
  $('fac').innerHTML=(!tb.grade?'':`<b>学年</b><div class="chips">${['',1,2,3].map(g=>`<button class="chip" data-g="${g}" aria-pressed="${S.g==g}">${g?'中'+g:'すべて'}<small>${cg(g)}</small></button>`).join('')}</div>`)+(sj.length?`<b>教科</b><div class="chips"><button class="chip" data-s="" aria-pressed="${!S.s}">すべて<small>${cj('')}</small></button>${sj.map(n=>`<button class="chip" data-s="${n}" aria-pressed="${S.s===n}">${n}<small>${cj(n)}</small></button>`).join('')}</div>`:'')+(scenes.length?`<b>場面</b><div class="chips"><button class="chip" data-c="" aria-pressed="${!S.c}">すべて<small>${cs('')}</small></button>${scenes.map(n=>`<button class="chip" data-c="${n}" aria-pressed="${S.c===n}">${n}<small>${cs(n)}</small></button>`).join('')}</div>`:'');
  L=all.filter(x=>hasS(x)&&hasC(x)&&hasG(x));
  if(S.s&&S.s!=='全教科'){const own=L.filter(x=>x.s.includes(S.s));L=[...own,...L.filter(x=>!x.s.includes(S.s))];
   if(!own.length&&L.length)msg=`<p class="say">${S.s}だけの道具はまだありません。どの教科でも使える道具を出しています。</p>`}
  if(tb.say)msg+=tb.say;
 }
 $('lc').textContent=`${L.length}件`;
 if(!L.length)h=`<div class="zero"><p>${q?`「${esc(q)}」に合う道具はまだありません。短いことばや、ひらがなでも探せます。`:'この組み合わせの道具はまだありません。'}</p><p style="margin-top:14px"><button class="go" data-reset>条件をけして全部見る</button></p></div>`;
 else if(!q&&!S.s&&!S.c&&!S.g&&!S.alt&&TAB(S.tab).group){const g=TAB(S.tab).scenes,done=new Set();
  h=g.map(c=>{const a=L.filter(x=>x.c.find(k=>g.includes(k))===c&&!done.has(x.id));a.forEach(x=>done.add(x.id));return a.length?`<h3 class="grp">${c}<small>${a.length}件</small></h3><div class="grid">${a.map(card).join('')}</div>`:''}).join('')}
 else h=`<div class="grid">${L.map(card).join('')}</div>`;
 $('say').innerHTML=msg;$('list').innerHTML=h;
};
const news=()=>{$('new').innerHTML=ITEMS.filter(isNew).sort((a,b)=>b.add.localeCompare(a.add)).slice(0,8).map(x=>`<li><button class="r" data-open="${x.id}"><time>${+x.add.slice(5,7)}/${+x.add.slice(8)}</time><b>${esc(x.n)}</b><span class="k">${K[x.k]}</span></button></li>`).join('')+'<li style="border:0;padding-top:16px"><button class="go ln" data-word="新しい道具">新しい道具をすべて見る</button></li>'};
$('ca').textContent=ITEMS.length;
$('chlink').href=$('chlink2').href=CH;
const reset=()=>{S.q='';$('q').value='';S.s=S.c=S.g='';S.only=S.alt=false};
const draw=()=>{board();list();shelf()};

const save1=x=>x.k==='dl'?`<a class="go" href="${esc(x.u)}" target="_blank" rel="noopener" data-cnt="${x.id}">このファイルを保存する</a>`:goB(x);
const guide=x=>{const g=x.gd;return`<div class="guide"><button class="zoom" data-zoom aria-pressed="false"><img src="${g.img}" alt="${esc(g.alt)}" width="${g.w}" height="${g.h}"></button>${g.steps?`<p class="m">画像を押すと大きくなります。中身は架空の例です。</p><dl class="io"><dt>入れるもの</dt><dd>${esc(g.in)}</dd><dt>できること</dt><dd>${esc(g.out)}</dd></dl><h4>使い方</h4><ol>${g.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:`<p class="m">使い方は、下の「動画を見る」で説明しています。</p>`}<div class="row">${save1(x)}${vidB(x)}${starB(x)}</div>${x.v?`<p class="m">動画：第${x.v.no}回 ${esc(x.v.t)}（<a href="${CH}" target="_blank" rel="noopener">ひげだるまチャンネル</a>）</p>`:''}</div>`};
const detail=x=>{const alt=[...(x.alt||[]).map(([t,id])=>`<button class="go ln" data-open="${id}">${esc(t)}</button>`),...(x.alt2||[]).map(([t,u])=>`<a class="go ln" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`)].join('');
 $('dt').textContent=x.n;
 const rest=`<p class="m">学年：${x.g?'中'+x.g.join('、中'):'中1〜中3'}　場面：${x.c.join('、')}　教科：${x.s.join('、')}</p>${alt?`<div><b>ほかの形</b><div class="row" style="margin-top:6px">${alt}</div></div>`:''}${x.u?`<button class="star" data-copy="${x.id}">名前とリンクをコピー</button>`:''}`;
 $('db').innerHTML=x.gd?`<div class="dbody"><p>${esc(x.d)}</p>${guide(x)}${rest}</div>`:`<div class="dgrid"><div class="pic" style="background:${col(x)}">${svg(x.i)}<span>${esc(lab(x))}</span></div><div class="dbody"><p>${esc(x.d)}</p><div class="row">${badge(x)}</div><dl><dt>学年</dt><dd>${x.g?'中'+x.g.join('、中'):'中1〜中3'}</dd><dt>場面</dt><dd>${x.c.join('、')}</dd><dt>教科</dt><dd>${x.s.join('、')}</dd>${x.sh&&CFG.shLabel?`<dt>${CFG.shLabel}</dt><dd>${esc(x.sh)}</dd>`:''}</dl><div class="row">${goB(x)}${starB(x)}</div>${x.v?`<div><b>使い方の動画</b><br><a href="${x.v.u}" target="_blank" rel="noopener">第${x.v.no}回 ${esc(x.v.t)}</a></div>`:''}${alt?`<div><b>ほかの形</b><div class="row" style="margin-top:6px">${alt}</div></div>`:''}${x.u?`<button class="star" data-copy="${x.id}">名前とリンクをコピー</button>`:''}</div></div>`;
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
 else if(d.open)detail(by(d.open));
 else if('zoom' in d){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.scrollLeft=0}
 else if(d.run)run(d.run);
 else if(d.cnt)count(d.cnt);
 else if(d.sub){reset();S.tab=CFG.subTab;S.s=d.sub;list();go('sagasu')}
 else if(d.scene){reset();S.tab=CFG.sceneTab(d.scene);S.c=d.scene;list();go('sagasu')}
 else if(d.tab){S.tab=d.tab;S.s=S.c=S.g='';list();$('tab-'+d.tab).focus({preventScroll:true});$('tab-'+d.tab).scrollIntoView({block:'nearest',inline:'center'})}
 else if('s' in d){S.s=d.s;list();document.querySelector(`[data-s="${d.s}"]`)?.focus({preventScroll:true})}
 else if('g' in d){S.g=d.g;list();document.querySelector(`[data-g="${d.g}"]`)?.focus({preventScroll:true})}
 else if('c' in d){S.c=d.c;list();document.querySelector(`[data-c="${d.c}"]`)?.focus({preventScroll:true})}
 else if(d.word){const off=S.q===d.word;S.alt=false;S.q=$('q').value=off?'':d.word;list();if(!off)go('sagasu')}
 else if(d.view){S.view=d.view;save('view',S.view);list()}
 else if('reset' in d){reset();list();go('sagasu')}
 else if(d.sc)$('scenes').scrollBy({left:d.sc*348,behavior:'smooth'});
 else if('fam' in d)copy([CFG.fam.title,'',...base('katei').map(x=>`・${x.n}：${x.d}`),'',...CFG.fam.notes.map(t=>'※ '+t)].join('\n'),'文をコピーしました');
 else if(d.copy){const x=by(d.copy);copy(`${x.n}\n${x.d}\n${x.u}`,'名前とリンクをコピーしました')}
});
if($('alts'))$('alts').onclick=()=>{reset();S.alt=true;list();go('sagasu')};
$('only').onchange=e=>{S.only=e.target.checked;list()};
$('clear').onclick=()=>{S.q=$('q').value='';list();$('q').focus()};
$('q').addEventListener('input',()=>{const was=S.q;S.q=$('q').value;S.alt=false;list();if(!was&&S.q)go('sagasu')});
$('find').onsubmit=e=>{e.preventDefault();$('q').blur();go('sagasu')};
addEventListener('keydown',e=>{if(e.key==='/'&&!$('dlg').open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('q').focus()}});
$('scenes').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();$('scenes').scrollBy({left:e.key==='ArrowRight'?348:-348,behavior:'smooth'})}});
const route=()=>{const h=location.hash.slice(1);if(h.startsWith('i-')&&h!==shown&&by(h.slice(2)))detail(by(h.slice(2)))};
addEventListener('hashchange',route);
const start=d=>{if(d&&d.S&&TAB(d.S.tab)){S={...S,...d.S};$('q').value=S.q}three();news();draw();route()};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(start):start(hot?.data??{});
}
