/* QRコードを端末の中だけで作る(外部との通信なし)。バイトモード・訂正レベルM・型番1〜10(213バイトまで)。
   qrMatrix(文字列) は 0/1 の2次元配列、入りきらなければ null */
const qrMatrix=text=>{
 const data=[...new TextEncoder().encode(text)];
 const SPEC=[[10,1,16],[16,1,28],[26,1,44],[18,2,32],[24,2,43],[16,4,27],[18,4,31],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44]];
 const ALIGN=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
 const cap=s=>s[1]*s[2]+(s[3]||0)*(s[4]||0);
 const v=SPEC.findIndex((s,i)=>4+(i<9?8:16)+data.length*8<=cap(s)*8)+1;
 if(!v)return null;
 const [ec,n1,d1,n2=0,d2=0]=SPEC[v-1],total=cap(SPEC[v-1]);
 const bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>>i&1)};
 put(4,4);put(data.length,v<10?8:16);data.forEach(b=>put(b,8));
 put(0,Math.min(4,total*8-bits.length));while(bits.length%8)bits.push(0);
 for(let i=0;bits.length<total*8;i++)put(i%2?17:236,8);
 const words=[];for(let i=0;i<bits.length;i+=8)words.push(parseInt(bits.slice(i,i+8).join(''),2));
 const mul=(a,b)=>{let r=0;for(let i=7;i>=0;i--){r=(r<<1)^((r>>>7)*285);r^=((b>>>i)&1)*a}return r};
 let gen=[1],root=1;
 for(let i=0;i<ec;i++){const next=[...gen,0];gen.forEach((c,j)=>next[j+1]^=mul(c,root));gen=next;root=mul(root,2)}
 const rs=block=>{const r=Array(ec).fill(0);for(const b of block){const f=b^r.shift();r.push(0);for(let j=0;j<ec;j++)r[j]^=mul(gen[j+1],f)}return r};
 const blocks=[];let p=0;for(let i=0;i<n1+n2;i++){const n=i<n1?d1:d2;blocks.push(words.slice(p,p+=n))}
 const ecs=blocks.map(rs),out=[];
 for(let i=0;i<Math.max(d1,d2);i++)blocks.forEach(b=>i<b.length&&out.push(b[i]));
 for(let i=0;i<ec;i++)ecs.forEach(e=>out.push(e[i]));
 const size=17+v*4,M=Array.from({length:size},()=>Array(size).fill(0)),F=M.map(r=>[...r]);
 const set=(x,y,d)=>{if(x<0||y<0||x>=size||y>=size)return;M[y][x]=d?1:0;F[y][x]=1};
 for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const [cx,cy] of [[3,3],[size-4,3],[3,size-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4)}
 const al=ALIGN[v-1],last=al.length-1;
 al.forEach((y,j)=>al.forEach((x,i)=>{if((i===0&&j===0)||(i===0&&j===last)||(i===last&&j===0))return;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(x+dx,y+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
 const bch=(x,poly,len)=>{let r=x;for(let i=0;i<len;i++)r=(r<<1)^((r>>>(len-1))*poly);return (x<<len)|r};
 const format=mask=>{const f=bch(mask,0x537,10)^0x5412,b=i=>f>>>i&1; /* 訂正レベルMの番号は0 */
  for(let i=0;i<6;i++)set(8,i,b(i));set(8,7,b(6));set(8,8,b(7));set(7,8,b(8));for(let i=9;i<15;i++)set(14-i,8,b(i));
  for(let i=0;i<8;i++)set(size-1-i,8,b(i));for(let i=8;i<15;i++)set(8,size-15+i,b(i));set(8,size-8,1)};
 format(0);
 if(v>=7){const f=bch(v,0x1F25,12);for(let i=0;i<18;i++){const a=size-11+i%3,c=i/3|0;set(a,c,f>>>i&1);set(c,a,f>>>i&1)}}
 let k=0;
 for(let right=size-1;right>=1;right-=2){if(right===6)right=5;
  for(let n=0;n<size;n++)for(let j=0;j<2;j++){const x=right-j,y=(right+1)&2?n:size-1-n;
   if(!F[y][x]){M[y][x]=k<out.length*8?out[k>>>3]>>>(7-(k&7))&1:0;k++}}}
 const MASK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
 const flip=m=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&!MASK[m](x,y))M[y][x]^=1};
 const score=()=>{let s=0,dark=0;const cols=M[0].map((_,x)=>M.map(r=>r[x]));
  for(const line of [...M,...cols]){const t=line.join('');for(const run of t.match(/0+|1+/g))if(run.length>4)s+=run.length-2;s+=40*(t.match(/(?=10111010000|00001011101)/g)||[]).length}
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){dark+=M[y][x];if(x&&y&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x]&&M[y][x]===M[y-1][x-1])s+=3}
  return s+10*Math.floor(Math.abs(dark*20-size*size*10)/(size*size))};
 let best=0,low=1/0;for(let m=0;m<8;m++){flip(m);format(m);const s=score();if(s<low){low=s;best=m}flip(m)}
 flip(best);format(best);return M};
/* 余白4マスつきのSVG */
const qrSvg=text=>{const m=qrMatrix(text);if(!m)return'';const n=m.length+8;
 return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="QRコード" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#000" d="${m.map((r,y)=>r.map((c,x)=>c?`M${x+4} ${y+4}h1v1h-1z`:'').join('')).join('')}"/></svg>`};
