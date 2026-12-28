/* apple-touch-icon.png と、共有したときに出る og.png を作る。使い方: node tools-src/icons.js */
const {chromium}=require(process.env.HOME+'/node_modules/playwright'),fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const svg=fs.readFileSync('favicon.svg','utf8');
const OG=`<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:F;font-weight:400;src:url(fonts/regular-core.woff2)}@font-face{font-family:F;font-weight:700;src:url(fonts/bold-core.woff2)}
body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:76px 90px;font-family:F;color:#1c211f;background:#fff;display:flex;flex-direction:column;justify-content:space-between;border-bottom:22px solid #00523f}
.n{display:flex;align-items:center;gap:18px;font-size:42px;font-weight:700}.n svg{width:52px;height:52px}
h1{font-size:96px;margin:0;line-height:1.35}p{margin:0;font-size:36px;color:#56615d}.u{font-size:32px;color:#00523f}</style>
<div class="n">${svg}あきこま</div><div><h1>先生に、空きコマを。</h1><p>中学校の授業と校務に使える、無料の道具箱</p></div><p class="u">higedaruma-kobo.com</p>`;
(async()=>{const b=await chromium.launch({channel:'chrome'}),tmp='_og.html';
 try{let p=await b.newPage({viewport:{width:180,height:180}});await p.setContent('<style>body{margin:0}svg{width:180px;height:180px;display:block}</style>'+svg);await p.screenshot({path:'apple-touch-icon.png'});
  fs.writeFileSync(tmp,OG);p=await b.newPage({viewport:{width:1200,height:630}});await p.goto('file://'+process.cwd()+'/'+tmp);await p.evaluate(()=>document.fonts.ready.then(()=>0));await p.screenshot({path:'og.png'})}
 finally{fs.rmSync(tmp,{force:true});await b.close()}})();
