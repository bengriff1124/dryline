// ===== Learn: what is in the picture, the field guide, radar lessons and Dot's questions =====
// The words and drawings are in 43_learn_data.js, the weather map in 43_outlook.js. Learn.note(key) marks an entry as found.
Mods.html(`<style>
/* on the print: a dot on the thing itself, a line, and a small tappable sign */
#lbl{position:absolute;inset:0;z-index:2}#lbl svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
#lbl button{position:absolute;font:800 13px/1 Overpass,Arial,sans-serif;color:var(--ink);background:#fffdf5;border-radius:5px;padding:6px 7px 3px;white-space:nowrap;box-shadow:0 0 0 1.5px var(--ink),0 2px 4px #0007}
#lbl button::before{content:"";position:absolute;inset:-11px -4px}#lbl button[aria-pressed=true]{background:var(--yel)}
.lesson{background:#0c1113e6;color:#f6f3e8;border-radius:10px;padding:11px 14px 9px;box-shadow:inset 0 0 0 1px #ffffff30;font-size:15.5px;line-height:1.3}
.lesson b{display:block;color:var(--yel);font-weight:900;font-size:15.5px;padding-bottom:1px}.lesson b i{font-style:normal;color:#9fe0b8;font-weight:700;font-size:13.5px;margin-left:8px}
#phX .hold{display:block;color:#b9c4c0;font-size:13.5px;padding-top:4px}
@media (orientation:landscape){.pol:has(.lesson){grid-template-rows:auto auto auto}.pol:has(.lesson) .print{grid-row:1/4}.pol:has(.lesson) ul{align-self:end}}
@media (orientation:landscape) and (max-height:520px){.pol:has(.lesson){gap:9px 22px}.pol:has(.lesson) li{font-size:13px;padding:6px 9px 4px}.pol:has(.lesson) ul{gap:6px}.lesson{font-size:14.5px;padding:8px 12px 6px}.pol:has(.lesson) .say{font-size:15px;grid-template-columns:44px 1fr;padding:5px 14px 5px 6px}.pol:has(.lesson) .say .face{width:44px;height:44px}}
@media (orientation:portrait) and (max-height:760px){.pol:has(.lesson){gap:10px}.pol:has(.lesson) li{font-size:13px;padding:6px 9px 4px}.pol:has(.lesson) ul{gap:6px}}
@media (orientation:portrait) and (max-height:640px){.pol:has(.lesson) .say{display:none}}
@media (max-width:359px){.pol .ln b{font-size:23px}.pol .stars svg{width:24px;height:24px}}
/* a quiet note while driving */
#gToast{position:fixed;left:50%;top:calc(242px + var(--st));transform:translate(-50%,-8px);max-width:calc(100% - 24px);background:#0c1113e0;color:#f6f3e8;border-radius:9px;padding:8px 13px 5px;font-weight:700;font-size:15px;line-height:1.2;box-shadow:inset 0 0 0 1px #ffc20e90;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:3;white-space:nowrap}
#gToast.on{opacity:1;transform:translate(-50%,0)}#gToast b{color:var(--yel)}
@media (orientation:landscape){#gToast{top:calc(64px + var(--st));left:calc(50% - 20px)}}
/* field guide */
#guide,#quiz{flex-direction:column;align-items:center;gap:12px;background:linear-gradient(#ffffff0a,#fff0 300px),var(--leather) 0 0/96px,#181c1e;z-index:5}
#guide>*,#quiz>*{width:min(920px,100%);flex:none}
#guide .bar2 small{display:block;font-size:15px;font-weight:700;color:#cfd4cd;line-height:1.2}
.gtabs{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x}
.gtabs button{flex:none;font-weight:800;font-size:16px;color:#cfd4cd;border-bottom:3px solid #0000;padding:10px 10px 7px;min-height:44px}.gtabs button[aria-selected=true]{color:#ffc61a;border-color:#ffc61a}.gtabs small{font-size:13px;font-weight:700;opacity:.8;margin-left:5px}
#guide #gBody{flex:1 1 0;min-height:0;overflow-y:auto;touch-action:pan-y;scrollbar-width:none;padding:2px 2px 14px}
.gcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:12px}
.gcard{display:block;text-align:left;background:linear-gradient(160deg,#fffefa,#ece7d8);color:var(--ink);border-radius:4px;padding:7px 7px 6px;box-shadow:0 1px 0 #fff inset,0 5px 10px #0007;font-weight:800;font-size:15px;line-height:1.15}
.gcard span{display:block;padding:7px 2px 0}.gcard small{display:block;font-weight:600;font-size:13px;line-height:1.2;color:#4c5654;padding-top:1px}
.gpic{display:block;aspect-ratio:16/10;overflow:hidden;border-radius:2px;background:#33403f}.gpic svg,.gpic img{width:100%;height:100%;object-fit:cover;display:block}
.gcard.shut{background:#3a4244;color:#e2e6e2;box-shadow:0 5px 10px #0006}.gcard.shut .gpic{filter:grayscale(1) brightness(.5)}.gcard.shut small{color:#c3cac6}
.gpage{background:linear-gradient(160deg,#fffefa,#f0ecdf);color:var(--ink);border-radius:5px;padding:14px;box-shadow:0 8px 18px #0008;display:grid;gap:12px}
.gpage h3{font-size:25px;font-weight:900;line-height:1.05;padding-top:4px}.gpage h4{margin:0;font-size:15px;font-weight:900;color:#006a4b}.gpage p{font-size:16.5px;line-height:1.38}
.gpage .art2{display:grid;gap:10px;align-content:start}.gpage figure{margin:0}.gpage figcaption{font-size:13.5px;font-weight:700;padding-top:4px;color:#4c5654}
.gpage .real{background:#d3231a;color:#fff;border-radius:7px;padding:10px 13px 7px;font-weight:700}.gpage .real h4{color:#fff}
.gpage .deep{border-top:2px dotted #a9a58f;padding-top:10px}.gpage .deep p{font-size:15px}
.gnav{display:flex;gap:10px}.gnav .alt{flex:1}
.gset{display:grid;gap:10px;margin-top:16px}.gset .alt{width:100%;font-size:16px}.gset p{font-size:14.5px;line-height:1.35;color:#cfd4cd}
@media (min-width:700px){.gpage{grid-template-columns:1fr 1.1fr;padding:18px;gap:16px 22px}.gpage .txt{display:grid;gap:12px;align-content:start}.gset{grid-template-columns:1fr 1fr}.gset p{grid-column:1/3}}
@media (max-width:699px){.gpage .txt{display:grid;gap:12px}}
@media (orientation:landscape) and (max-height:520px){#guide{gap:6px;padding-top:calc(10px + var(--st));padding-bottom:0}#guide .bar2 .alt{min-height:44px}#guide .bar2 h2{font-size:23px}#guide .bar2 small{display:inline;margin-left:10px}}
/* Dot's question */
#quiz{justify-content:safe center;overflow-y:auto;gap:14px}#quiz>*{width:min(480px,100%)}
#qSay{display:grid;grid-template-columns:72px 1fr;gap:14px;align-items:center;padding:12px 18px 12px 12px;font-weight:700;font-size:18px;line-height:1.25}#qSay .face{width:72px;height:72px}
#qAns{display:grid;gap:11px}#qAns button{min-height:54px;text-align:left;justify-content:flex-start;font-size:17px;padding:10px 20px 7px}
#qAns .yes{--c:#1f9d57;--c1:#2fbf6d;--c2:#0e7a40;--line:#fff;color:#fff}#qAns .no{opacity:.55}
@media (orientation:landscape) and (max-height:520px){#quiz>*{width:min(620px,100%)}#qAns{gap:8px}#qAns button{min-height:46px}#quiz{gap:10px}#qSay{grid-template-columns:52px 1fr;padding:8px 16px 8px 9px;font-size:17px}#qSay .face{width:52px;height:52px}}
/* places where the guide and the question are offered */
#title footer{grid-template-columns:repeat(2,minmax(0,170px));justify-content:center;gap:12px 10px}#title footer>*{grid-column:1/3}
#title #bCareer:not([hidden])+.go{grid-column:1;width:100%;padding:9px 10px 5px}#title #bCareer:not([hidden])+.go::before,#title #bCareer:not([hidden])+.go::after{display:none}
#title #bGuide{width:100%;min-height:50px;padding:9px 8px 5px}#title #bCareer:not([hidden])~#bGuide{grid-column:2}
@media (orientation:landscape){#title footer{grid-template-columns:1fr 170px 170px;gap:10px 10px}#title #bCareer,#title #bCareer[hidden]+.go{grid-column:2/4;grid-row:1;width:100%}#title #bCareer:not([hidden])+.go{grid-column:2;grid-row:2}#title #bCareer:not([hidden])~#bGuide,#title #bGuide{grid-column:3;grid-row:2}#title #rank{grid-column:1;grid-row:1}#title small{grid-column:1;grid-row:2}}
@media (orientation:landscape) and (min-height:521px){#title footer{grid-template-columns:1fr 210px 210px}#title #bCareer:not([hidden])+.go,#title #bGuide{min-height:58px;font-size:19px}}
@media (orientation:landscape) and (max-height:520px){#endSafe{font-size:13.5px;line-height:1.28;padding:8px 13px 5px}#end.on #bCrew,#end.on #bQuiz{min-height:46px;font-size:15.5px}#end.on #reel figure{flex-basis:min(310px,88%)}#end.on #reel{padding-top:4px;padding-bottom:20px}#pause .menu{grid-template-columns:1fr 1fr;width:min(520px,62vw)}#pause .menu .go{grid-column:1/3}#hub .acts{grid-template-columns:repeat(4,1fr);gap:8px;width:min(640px,100%)}#hub .acts .go{grid-column:1/5;min-height:50px}#hub .acts .alt{font-size:15px;padding:7px 8px 3px;min-height:46px}}
@media (orientation:portrait) and (max-height:930px) and (max-width:599px){#pause .menu{gap:10px;grid-template-columns:1fr 1fr}#pause .menu .go{grid-column:1/-1}#pause .menu>*{min-height:46px;min-width:0;font-size:15px;line-height:1.1;padding-left:6px;padding-right:6px}}
@media (orientation:portrait) and (max-height:640px){#pause .keys{display:none}}
#endSafe{width:min(496px,calc(100% - 36px));background:#d3231aeb;border-radius:9px;padding:11px 15px 8px;font-size:15px;line-height:1.35;font-weight:600}#endSafe b{display:block;font-weight:900;font-size:16px}
@media (orientation:landscape){#end.on #bQuiz{grid-column:2;grid-row:6}#end.on #reel{grid-row:1/5}#end.on #endSafe{grid-column:1;grid-row:5/7;align-self:center;width:min(440px,calc(100% - 30px))}}
#hubQuiz{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;text-align:left;min-height:62px;padding:13px 19px 10px;font-size:15.5px;line-height:1.25;--c:var(--blue);--c1:#2f6bb4;--c2:#123a6e}#hubQuiz strong{display:block;font-size:18px;font-weight:900}#hubQuiz b{font-size:18px;font-weight:900}
/* radar lessons */
#rSeg{display:flex;gap:9px;align-items:center}#rLearn{flex:none;width:52px;min-height:52px;padding:4px 0 0;font-size:23px;font-weight:900;border-radius:50%}
#rLearn[aria-pressed=true]{--c:var(--yel);--c1:#ffd445;--c2:#f0ae00}
#rTeach{width:100%;display:grid;gap:9px}#rTeach .lesson{min-height:112px}#rTeach p{padding-bottom:4px}#rTeach .alt{min-height:44px;font-size:16px;padding:7px 16px 3px}
#rTeach div:last-child{display:flex;gap:9px}#rTeach div:last-child .alt{flex:1}
@media (max-width:359px){#rSeg .seg button{min-width:98px;padding:4px 8px}}
@media (orientation:portrait) and (max-height:640px){#radar{gap:10px;padding-top:12px;padding-bottom:12px}#radar h2{font-size:20px}#radar #bigBox{width:min(372px,calc(100% - 14px),36vh)}#radar #cells button{min-height:46px}#radar #bRX{min-height:52px}#radar.les h2{display:none}#rTeach .lesson{font-size:14.5px;padding:8px 12px 6px;min-height:0}}
@media (orientation:landscape) and (max-height:520px){#rTeach .lesson{font-size:14.5px;padding:8px 12px 6px;min-height:0}}
</style>
<div id="gToast" role="status"></div>
<section id="guide" class="scr">
  <div class="bar2"><h2>Field guide<small id="gCount"></small></h2><button class="alt" id="gBack">Back</button></div>
  <div class="gtabs" id="gdTabs" role="tablist"></div>
  <div id="gBody"></div>
</section>
<section id="quiz" class="scr">
  <h2 class="qh" id="qH" style="font-size:25px;font-weight:900;text-align:center">Weather check</h2>
  <div class="sign" id="qSay"><span id="qF"></span><p id="qQ"></p></div>
  <div id="qAns"></div>
  <button class="go" id="qGo" hidden>Done</button><button class="alt" id="qSkip">Not now</button>
</section>`);
const Learn=(()=>{
const D=()=>LEARN_DATA, by=k=>D().by[k];
const mem=()=>{const g=SAVE.guide&&typeof SAVE.guide==='object'?SAVE.guide:(SAVE.guide={});for(const k of['f','said'])if(!g[k]||typeof g[k]!=='object')g[k]={};return g};
// ----- best photos live apart from the main save, so a full disk can never harm the career -----
let pics={};try{const p=JSON.parse(localStorage.getItem('dryline.guide')||'{}');for(const k in p)if(p[k]&&typeof p[k].d==='string'&&p[k].d.startsWith('data:image/jpeg'))pics[k]=p[k]}catch(e){}
const PICMAX=420000; // characters kept in the browser; the rest last until the page closes
function keepPics(){const l=Object.entries(pics).sort((a,b)=>b[1].q-a[1].q),o={};let n=0;for(const[k,p]of l)if(n+p.d.length<PICMAX){o[k]=p;n+=p.d.length}
  try{localStorage.setItem('dryline.guide',JSON.stringify(o))}catch(e){try{localStorage.removeItem('dryline.guide')}catch(e){}}}
let shotCv=null;
function keepShot(k,cv,q){const p=pics[k];if(p&&p.q>=q)return false;shotCv??=Object.assign(document.createElement('canvas'),{width:208,height:130});shotCv.getContext('2d').drawImage(cv,0,0,208,130);const d=shotCv.toDataURL('image/jpeg',.62);if(!d.startsWith('data:image/jpeg'))return false;pics[k]={d,q:Math.round(q)};return true}
// ----- marking an entry -----
const toasts=[];let toastT=0,lastToast=-99;
function note(k,quiet){const e=by(k);if(!e)return false;const g=mem();if(g.f[k]||e.open)return false;g.f[k]=1;save();if(!quiet)toasts.push(e.n);return true}
const has=k=>!!(by(k)&&(by(k).open||mem().f[k]));
const count=()=>{const l=D().E.filter(e=>!e.open);return[l.filter(e=>mem().f[e.k]).length,l.length]};
// ----- where the parts of a storm are, in metres, from the shape in 24_stormfx.js -----
const TKEY=['thin','cone','stove','trunk','wedge'];
function anchors(s,eye){
  const g=cl(s.g),sh=mix(.15,1,Math.pow(g,1.15)),sv=mix(.24,1,Math.pow(g,.8))*(s.tall||1),W=(x,y,z)=>[s.x+x*sh,y>340?340+(y-340)*sv:y,s.z+z*sh];
  const dx=eye.x-s.x,dz=eye.z-s.z,R=Math.hypot(dx,dz)||1,ex=dx/R,ez=dz/R,o=[],add=(k,p,pr,n)=>o.push({k,p,pr,n,s}),turning=s.st==='rot'||s.st==='tor';
  const t=s.tor;
  if(t&&t.d>.3){const a=t.d>=1,end=a&&s.dur-s.t<14,gy=hgt(t.x,t.z),y0=gy+CLOUD*(1-t.d),h=.42;add(!a?'funnel':end?'ropeout':TKEY[t.type],[mix(t.x,s.x,h),mix(y0,CLOUD,h),mix(t.z,s.z,h)],10,!a?'Funnel cloud':end?'Roping out':t.o.n);
    if(t.str>.25&&R<1500)add('debris',[t.x,gy+9+t.o.f[0]*.3,t.z],6)}
  if(g<.8||s.st==='die')return o;
  const south=ez*.9-ex*.3; // how far the eye is on the open, rain-free side
  if(turning&&R<2100)add('wall',[W(ex*160-10,286,ez*160+5)][0],t&&t.d>.3?4:9);
  {const bx=ex*.75-.1,bz=ez*.75+.55,m=Math.hypot(bx,bz)||1;if(R>380&&R<2600&&south>-.35)add('base',W(bx/m*440,352,bz/m*440),5)}
  if(R<1700&&R>300&&-.67*ex+.75*ez>.2)add('slot',W(-238,392,266),5);
  if(R>320&&R<1700&&turning&&(ez>.1||ex>.5))add('tail',W(375,328,-128),5);
  add('rain',W(355,165,-292),4);
  if(R>780&&R<2700&&!(ex>.35&&ez<-.2))add('striations',W(ex*600+25,505,ez*600-18),4);
  if(R>1150)add('tower',W(ex*430+70,790,ez*430-52),3);
  if(R>420&&(ez>-.2||ex<-.3))add('flank',W(-345,470,745),4);
  // the anvil is wide: use the stretch of it that is nearest to the eye and in the picture
  for(const[a,b]of[[1500,0],[800,700],[800,-700],[1900,500],[-500,0]])add('anvil',W(a*.8+b*.6,1165,-a*.6+b*.8),4);
  for(const[a,b]of[[1100,0],[900,600],[900,-600],[1500,300]]){const p=W(a*.8+b*.6,1105,-a*.6+b*.8),h=Math.hypot(p[0]-eye.x,p[2]-eye.z);if((p[1]-eye.y)/h>.42)add('mammatus',p,5)}
  return o}
// is there rain or the storm's own tower between the eye and p?
function hidden(p,eye,own){
  const dx=p[0]-eye.x,dz=p[2]-eye.z,L=Math.hypot(dx,dz)||1,test=(x,z,r,y0,y1,back)=>{const t=((x-eye.x)*dx+(z-eye.z)*dz)/L;if(t<0||t>L-back)return false;if(Math.abs((x-eye.x)*dz-(z-eye.z)*dx)/L>r)return false;const y=mix(eye.y,p[1],t/L);return y>y0&&y<y1};
  for(const s of storms){if(!s||s.g<.55)continue;const g=cl(s.g),sh=mix(.15,1,Math.pow(g,1.15));
    if(!(own&&own.s===s&&own.k==='rain')&&test(s.x+360*sh,s.z-295*sh,235*sh,-50,345,120))return true;
    if(test(s.x+30,s.z-20,470*sh,372,1150,470*sh+60)||test(s.x+500*sh,s.z-385*sh,450*sh,410,1080,560*sh))return true}
  return Math.hypot(eye.x-p[0],eye.z-p[2])>3300}
function bowSpot(f){ // the middle of the part of the rainbow that is in the picture, same rule as rainbowIn
  if(U.uNight.value>.5)return null;const S0=U.uSun.value,ax=V(-S0.x,-S0.y,-S0.z),a=V(0,1,0).cross(ax).normalize(),b=ax.clone().cross(a),e=cam.position,l=[];
  for(let i=0;i<=60;i++){const t=i/60*Math.PI,d=ax.clone().multiplyScalar(.743).addScaledVector(a,Math.cos(t)*.669).addScaledVector(b,Math.sin(t)*.669);if(d.y<.03)continue;const h=Math.hypot(d.x,d.z),q=spot(f,e.x+d.x*600,e.y+d.y*600,e.z+d.z*600);if(!seen(q,.9))continue;let lit=0;
    for(const s of storms){if(!s||s.g<.75)continue;for(let r=250;r<2600&&!lit;r+=70){const y=d.y/h*r;if(y>350)break;const gx=e.x+d.x/h*r-s.x-430+.42*(340-y),gz=e.z+d.z/h*r-s.z+330-.2*(340-y);if(gx*gx+gz*gz<122500)lit=1}}if(lit)l.push(q)}
  return l.length>2?l[l.length>>1]:null}
// everything that can be pointed at in frame f now: [{k,n,x,y,pr}], x and y from -1 to 1
function inFrame(f=K.fr){
  const eye=cam.position,o=[],put=(k,q,pr,n)=>{if(q&&Math.abs(q[0])<.93&&Math.abs(q[1])<.9&&!o.some(l=>l.k===k&&k!=='cone'&&pr<9))o.push({k,n:n||by(k).n,x:q[0],y:q[1],pr})};
  const l=storms.filter(s=>s&&s.g>.3).sort((a,b)=>Math.hypot(a.x-eye.x,a.z-eye.z)-Math.hypot(b.x-eye.x,b.z-eye.z));
  for(const s of l)for(const a of anchors(s,eye)){const q=spot(f,...a.p);if(!q||hidden(a.p,eye,a))continue;put(a.k,q,a.pr,a.n)}
  let bolt=0;for(const b of bolts)if(b.t>0){bolt=1;put('cg',spot(f,b.x,hgt(b.x,b.z)+130,b.z),9)}
  const F=U.uFl.value;if(!bolt&&F.w>.25)put('flash',spot(f,F.x,F.y,F.z),7);
  put('bow',bowSpot(f),9);return o}
// ----- a photo or clip is delivered -----
let labels=null,built=false;
const TNAME=TOR.reduce((o,t,i)=>(o[t.n]=TKEY[i],o),{});
function onDeliver(o){
  labels=null;built=false;document.getElementById('lbl')?.remove();if(!o.n||!o.e||!o.e.main||SAVE.guide&&mem().off)return;
  const e=o.e,g=mem(),it=k=>e.items.some(i=>i.key===k),pr={},want=(k,p)=>{if(k)pr[k]=Math.max(pr[k]||0,p)};let L=o.clip?[]:inFrame();
  if(e.tors.length>1)want('twin',13);if(it('touch'))want('touch',12);if(it('drop')||e.main.n==='Funnel cloud')want('funnel',11);if(it('rope'))want('ropeout',11);if(it('bow'))want('bow',12);if(it('torbolt')||it('bolt'))want('cg',10);if(e.hail)want('hail',10);
  if(e.main.k==='tor')want(TNAME[e.main.n],9);if(e.main.k==='wall')want('wall',9);for(const l of L)want(l.k,l.pr);
  const near=Object.keys(pr).filter(k=>by(k)).sort((a,b)=>(pr[b]-(g.said[b]||0)*4)-(pr[a]-(g.said[a]||0)*4)),k=near[0],n=g.said[k]||0;
  // the signs: the most telling parts first, new ones a little earlier
  L.sort((a,b)=>(b.pr+(has(b.k)?0:2.5))-(a.pr+(has(a.k)?0:2.5)));L=L.filter((l,i)=>L.findIndex(q=>q.k===l.k)===i||l.pr>9).slice(0,innerWidth<360?3:innerWidth<700?4:5);labels=L;
  const fresh=[];let kept=false;for(const q of new Set([...L.map(l=>l.k),...near.filter(q=>pr[q]>8.5)])){if(note(q,true))fresh.push(q);if(o.still)kept=keepShot(q,o.still,o.pts*(L.some(l=>l.k===q)?1:.7))||kept}
  if(o.still&&kept)setTimeout(keepPics,60);
  if(k&&n<3&&(n===0||fresh.length)){g.said[k]=n+1;save();const E=by(k),t=E.t[n%E.t.length];o.lesson=k;o.extra=(o.extra||'')+`<div class="lesson"><b>${E.n}${fresh.length?`<i>${fresh.length>1?fresh.length+' new pages':'New page'} in your field guide</i>`:''}</b>${t}</div>`;o.extraMs=(o.extraMs||0)+(n?1800:3400)}
  else if(fresh.length)toasts.push(by(fresh[0]).n)}
// put the signs on the print once it is on the screen and its size is known
function placeLabels(){
  built=true;const box=document.querySelector('#air .gloss');if(!box||!labels||!labels.length)return;const w=box.clientWidth,h=box.clientHeight;if(!w){built=false;return}
  const el=document.createElement('div');el.id='lbl';box.append(el);const taken=[],pts=labels.map(l=>[(l.x+1)/2*w,(l.y+1)/2*h]);let svg='';
  labels.forEach((l,i)=>{const b=document.createElement('button');b.textContent=l.n;b.dataset.k=l.k;el.append(b);const bw=b.offsetWidth,bh=b.offsetHeight,[x,y]=pts[i];let best=null;
    for(const r of[24,40,60,84])for(let a=0;a<12;a++){const t=a*Math.PI/6+(x<w/2?Math.PI:0),cx=cl(x+Math.cos(t)*(r+bw*.5),bw/2+4,w-bw/2-4),cy=cl(y+Math.sin(t)*r,bh/2+4,h-bh/2-4),c=[cx-bw/2-5,cy-bh/2-6,cx+bw/2+5,cy+bh/2+6];let v=Math.hypot(cx-x,cy-y)*.6+(Math.abs(cx-x)<bw*.5?14:0);
      for(const q of taken){const ox=Math.min(c[2],q[2])-Math.max(c[0],q[0]),oy=Math.min(c[3],q[3])-Math.max(c[1],q[1]);if(ox>0&&oy>0)v+=400+ox*oy}
      for(const q of pts)if(q[0]>c[0]-4&&q[0]<c[2]+4&&q[1]>c[1]-4&&q[1]<c[3]+4)v+=160;if(!best||v<best.v)best={v,cx,cy,c}}
    taken.push(best.c);b.style.left=best.cx-bw/2+'px';b.style.top=best.cy-bh/2+'px';svg+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${best.cx.toFixed(1)} ${best.cy.toFixed(1)}" stroke="#121614" stroke-width="4"/><path d="M${x.toFixed(1)} ${y.toFixed(1)}L${best.cx.toFixed(1)} ${best.cy.toFixed(1)}" stroke="#fffdf5" stroke-width="1.8"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#ffc20e" stroke="#121614" stroke-width="1.8"/>`});
  el.insertAdjacentHTML('afterbegin',`<svg>${svg}</svg>`);
  el.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();showLabel(b)});el.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail===0)showLabel(b)})}
function showLabel(b){const E=by(b.dataset.k);K.airFor=1e9;for(const q of document.querySelectorAll('#lbl button'))q.setAttribute('aria-pressed',q===b);$('phX').innerHTML=`<div class="lesson"><b>${b.textContent}</b>${E.t[0]}<span class="hold">Tap anywhere else to drive on.</span></div>`;Snd.tick2()}
// ----- things you witness from the driver's seat, and one short line from Dot the first time -----
let look=0,sayT=20;const FIRST={
  spawn:['wall',s=>`See the low cloud under ${s.id}? Watch if it turns.`],down:['touch',s=>'Look for swirling dust at the bottom. That means it is on the ground.'],lift:['ropeout',s=>`${s.id} ran out of warm air. That is how most of them end.`]};
function onStorm(kind,s){const q=FIRST[kind],g=mem();if(!q||sayT>0||g.said['v'+kind]>1||G.mode!=='drive'||Math.hypot(s.x-P0.x,s.z-P0.z)>2600)return;g.said['v'+kind]=(g.said['v'+kind]||0)+1;sayT=30;msg.q.push({txt:q[1](s),cls:'talk',d:4})}
function step(d){
  if(G.mode!=='drive')return;sayT-=d;look-=d;if(look>0)return;look=.4;
  if((P0.core||0)>.5)note('rain');if((P0.hail||0)>.2)note('hail');
  let bolt=0;for(const b of bolts)if(b.t>0){bolt=1;if(Math.hypot(b.x-P0.x,b.z-P0.z)<1500)note('thunder')}
  const F=U.uFl.value;if(!bolt&&F.w>.2&&Math.abs(angd(P0.yaw,Math.atan2(F.x-P0.x,-(F.z-P0.z))))<.7&&Math.hypot(F.x-P0.x,F.z-P0.z)<1800)note('flash')}
function tick(dt){
  if(G.mode==='air'){if(!built)placeLabels()}
  if(toastT>0&&(toastT-=dt)<=0)$('gToast').classList.remove('on');
  if(toasts.length&&G.mode==='drive'&&toastT<=0&&K.t-lastToast>20&&msg.cur==='ask'&&!$('hud').classList.contains('asking')){lastToast=K.t;const n=toasts.shift(),more=toasts.length;toasts.length=0;$('gToast').innerHTML=`Field guide: <b>${n}</b>${more?` and ${more} more`:''}`;$('gToast').classList.add('on');toastT=3.4}
  if(G.mode!=='drive'&&toastT>0){toastT=0;$('gToast').classList.remove('on')}}
// ----- the field guide -----
let from='title',tab=0,page=null,isOpen=false;
function open(src='title',k){from=src;isOpen=true;page=k&&by(k)?by(k):null;if(page)tab=page.g;show('guide');draw()}
function close(){isOpen=false;if(from==='pause')show('pause');else if(from==='hub')goHub();else if(from==='end')show('end');else title()}
const back=()=>{if(page){page=null;draw()}else close()};
const pic=e=>pics[e.k]?`<img src="${pics[e.k].d}" alt="">`:e.a();
function draw(){
  const c=count(),L=D().E.filter(e=>e.g===tab);$('gCount').textContent=`${c[0]} of ${c[1]} pages found`;
  $('gdTabs').innerHTML=LEARN_GROUPS.map((n,i)=>{const l=D().E.filter(e=>e.g===i);return`<button role="tab" data-g="${i}" aria-selected="${i===tab}">${n}<small>${l.filter(e=>has(e.k)).length}/${l.length}</small></button>`}).join('');
  const B=$('gBody');
  if(page){const e=page,i=L.indexOf(e),ok=has(e.k),p=pics[e.k];
    B.innerHTML=`<div class="gpage"><div class="art2"><h3>${e.n}</h3><figure><span class="gpic">${e.a()}</span></figure>${p?`<figure><span class="gpic"><img src="${p.d}" alt=""></span><figcaption>Your best photo of it</figcaption></figure>`:ok&&!e.open?'<figcaption>No photo of it yet. Your best one goes here.</figcaption>':''}</div><div class="txt">${ok?`<div><h4>How it works</h4><p>${e.how}</p></div><div><h4>How to spot it</h4><p>${e.spot}</p></div><div class="real"><h4>In real life</h4><p>${e.real}</p></div><div class="deep"><h4>Go deeper</h4><p>${e.deep}</p></div>`:`<div><h4>Not found yet</h4><p>${e.hint}</p></div><div class="real"><h4>In real life</h4><p>${e.real}</p></div>`}</div></div><div class="gnav" style="margin-top:12px"><button class="alt" data-n="${(i+L.length-1)%L.length}">Previous</button><button class="alt" data-all="1">All pages</button><button class="alt" data-n="${(i+1)%L.length}">Next</button></div>`}
  else B.innerHTML=`<div class="gcards">${L.map(e=>{const ok=has(e.k);return`<button class="gcard ${ok?'':'shut'}" data-k="${e.k}"><span class="gpic" style="padding:0">${ok?pic(e):e.a()}</span><span>${e.n}</span><small>${ok?e.open?'Always open':pics[e.k]?'Your photo':'Found':e.hint}</small></button>`}).join('')}</div>
    <div class="gset"><button class="alt" id="gsF">Weather report before you leave: ${mem().skip?'off':'on'}</button><button class="alt" id="gsL">Notes on photos: ${mem().off?'off':'on'}</button><p>In this game storms are much smaller, closer and faster than real ones, and nearly every one makes a tornado. Real chase days are mostly driving and waiting.</p></div>`;
  B.scrollTop=0;const t=$('gdTabs').children[tab],w=$('gdTabs');w.scrollLeft=t.offsetLeft-w.offsetLeft-w.clientWidth/2+t.offsetWidth/2}
// ----- Dot's question -----
let qz=null,qFrom='end';
const qKey=()=>Career.on?'c'+Career.s.show:'s'+(mem().chases||0), qReady=()=>mem().qd!==qKey();
function quiz(src){qFrom=src;const g=mem(),asked=g.asked||(g.asked=[]),l=D().Q.map((q,i)=>i),old=l.filter(i=>!asked.includes(i)),known=old.filter(i=>has(D().Q[i].k)),pool=known.length?known:old.length?old:l;if(!old.length)g.asked=[];
  const i=pick(pool),q=D().Q[i],o=q.a.map((t,n)=>({t,ok:n===0}));for(let n=o.length-1;n>0;n--){const j=Math.random()*(n+1)|0;[o[n],o[j]]=[o[j],o[n]]}qz={q,o,i,done:false};
  $('qF').innerHTML=DOT;$('qQ').textContent=q.q;$('qH').textContent='Weather check';$('qAns').innerHTML=o.map((a,n)=>`<button class="alt" data-a="${n}">${a.t}</button>`).join('');$('qGo').hidden=true;$('qSkip').hidden=false;$('quiz').scrollTop=0;show('quiz')}
function answer(n){if(!qz||qz.done||!qz.o[n])return;qz.done=true;const g=mem(),ok=qz.o[n].ok;(g.asked||(g.asked=[])).push(qz.i);g.qd=qKey();g.right=(g.right||0)+(ok?1:0);g.tried=(g.tried||0)+1;
  [...$('qAns').children].forEach((b,i)=>b.classList.add(qz.o[i].ok?'yes':'no'));let bonus='';if(ok){if(Career.on){Career.s.cash+=50;Career.s.earned+=50;bonus=' Here’s $50.'}else{SAVE.hype+=250;bonus=' That’s 250 career hype.'}}
  note(qz.q.k,true);save();$('qH').textContent=ok?'That’s right':'Good try';$('qQ').textContent=(ok?'':'Not quite, honey. ')+qz.q.w+bonus;$('qGo').hidden=false;$('qSkip').hidden=true;ok?Snd.win(4):Snd.tick2();$('qGo').scrollIntoView({block:'nearest'})}
function quizDone(){qz=null;if(qFrom==='hub')goHub();else{show('end');$('bQuiz').hidden=!qReady()}}
// ----- radar lessons -----
let les=null,hits=[];
const seatOf=s=>{const t=s.tor||s,l=Math.hypot(s.vx,s.vz)||1,ux=s.vx/l,uz=s.vz/l;let x=t.x-uz*560+ux*60,z=t.z+ux*560+uz*60;try{const r=roadAt(x,z,P0.yaw);if(r&&Math.abs(r.d)<200)r.ax==='x'?z-=r.d:x-=r.d}catch(e){}return[x,z]}; // right of its path, and on a road
const lesStorm=()=>{const o=storms[G.target],ok=s=>s&&s.g>.5;let b=ok(o)&&o.st!=='build'&&o.st!=='die'?o:null;if(!b)for(const s of storms)if(ok(s)&&(s.st==='rot'||s.st==='tor')&&(!b||Math.hypot(s.x-P0.x,s.z-P0.z)<Math.hypot(b.x-P0.x,b.z-P0.z)))b=s;return b||(o&&o.g>.1?o:storms.find(s=>s&&s.g>.1))};
function lessons(){const s=lesStorm();if(!s)return[];const k=mix(.4,1,cl(s.g)),at=(x,z)=>[s.x+x*k,s.z+z*k],turning=s.st==='rot'||s.st==='tor',l=[];
  if(G.vel){if(turning)l.push(['couplet',at(20,20)])}else{l.push(['refl',at(430,-330)]);if(turning)l.push(['hook',at(-225,95)],['notch',at(255,5)]);if(s.tor&&s.tor.str>.3)l.push(['ball',at(0,0)])}
  l.push(['seat',seatOf(s)]);return l}
function drawLesson(x,pt,big,u,N){
  if(!big)return;const a=-P0.yaw,X=N-25*u,Y=27*u; // which way north is: the map turns with the rig
  x.save();x.translate(X,Y);x.fillStyle='#0a0d0ecc';x.beginPath();x.arc(0,0,17*u,0,7);x.fill();x.rotate(a);x.beginPath();x.moveTo(0,-15*u);x.lineTo(5*u,-5*u);x.lineTo(-5*u,-5*u);x.closePath();x.fillStyle='#ffc61a';x.fill();x.rotate(-a);x.fillStyle='#fff';x.font='700 '+13*u+'px B612,Overpass,Arial,sans-serif';x.fillText('N',-Math.sin(a)*3*u,Math.cos(a)*3*u+.5*u);x.restore();
  hits=[];if(!les)return;const l=lessons();if(!l.some(q=>q[0]===les.k)){les.k=l.length?l[0][0]:null;teach()}
  // each number stands a little way off, with a line to the exact place
  const o=lesStorm(),c0=pt(o.x,o.z),spots=l.map(q=>pt(q[1][0],q[1][1])),pins=[];x.textAlign='center';x.textBaseline='middle';
  l.forEach((q,i)=>{const[a,b]=spots[i],on=q[0]===les.k,r=(on?14:11)*u,far=Math.hypot(a-c0[0],b-c0[1])>14*u,t0=far?Math.atan2(b-c0[1],a-c0[0]):2.4;let p=[a,b];
    if(q[0]!=='seat'){let best=1e9;for(let n=0;n<16;n++){const t=t0+n*Math.PI/8,X=a+Math.cos(t)*38*u,Y=b+Math.sin(t)*38*u;let v=Math.min(n,16-n)*4;if(X<18*u||Y<18*u||X>N-18*u||Y>N-60*u)v+=300;for(const s of[...pins,...spots.filter(s=>s[0]!==a),[N/2,N/2]]){const d=Math.hypot(s[0]-X,s[1]-Y)/u;if(d<30)v+=(30-d)*3}if(v<best){best=v;p=[X,Y]}}}
    p=[cl(p[0],16*u,N-16*u),cl(p[1],16*u,N-54*u)];pins.push(p);hits.push([q[0],p[0]/u,p[1]/u]);
    if(q[0]!=='seat'){x.beginPath();x.moveTo(a,b);x.lineTo(p[0],p[1]);x.lineWidth=4*u;x.strokeStyle='#0a0d0e';x.stroke();x.lineWidth=1.8*u;x.strokeStyle=on?'#ffc61a':'#fffdf5';x.stroke();x.beginPath();x.arc(a,b,(on?4.5:3.2)*u,0,7);x.lineWidth=2.4*u;x.strokeStyle='#0a0d0e';x.stroke();x.fillStyle=on?'#ffc61a':'#fffdf5';x.fill()}
    x.save();x.translate(p[0],p[1]);x.beginPath();if(q[0]==='seat'){for(let n=0;n<10;n++){const t=n*Math.PI/5-Math.PI/2,w=r*(n%2?.68:1.4);x.lineTo(Math.cos(t)*w,Math.sin(t)*w)}x.closePath()}else x.arc(0,0,r,0,7);
    x.lineWidth=(on?5:3.4)*u;x.strokeStyle='#0a0d0e';x.stroke();x.fillStyle=on?'#ffc61a':'#fffdf5';x.fill();x.fillStyle='#121614';x.font='700 '+(on?15:12.5)*u+'px B612,Overpass,Arial,sans-serif';x.fillText(i+1,0,.8*u);x.restore()})}
// while a lesson is open the radar moves in on the storm it is about
const range=()=>{const s=les&&lesStorm();return s?cl(Math.hypot(s.x-P0.x,s.z-P0.z)+620,1250,3500):0};
function teach(){const l=les?lessons():[];$('rLearn').setAttribute('aria-pressed',!!les);$('radar').classList.toggle('les',!!les);$('rTeach').hidden=!les;$('cells').hidden=!!les;if(!les)return;const i=Math.max(0,l.findIndex(q=>q[0]===les.k)),q=l[i];if(!q){$('rTeach').innerHTML='<div class="lesson">Nothing to point at yet. Come back when a storm has grown.</div>';return}
  les.k=q[0];note(q[0],true);const e=by(q[0]);$('rTeach').innerHTML=`<div class="lesson"><b>${i+1}. ${e.n}</b><p>${e.t[0]}</p></div><div><button class="alt" data-r="${(i+1)%l.length}">${i+1<l.length?'Next':'From the start'}</button><button class="alt" data-r="x">Storm list</button></div>`}
const toggleLesson=()=>{les=les?null:{k:null};teach();Snd.tick2()};
// ----- wiring -----
Mods.add({deliver:onDeliver,storm:onStorm,step,tick,radar:drawLesson,
  init(){
    const T0=$('title').querySelector('footer');$('bStart').insertAdjacentHTML('afterend','<button class="alt" id="bGuide">Field guide</button>');
    $('bQuit').insertAdjacentHTML('beforebegin','<button class="alt" id="bGuideP">Field guide</button>');
    $('hubCrew').insertAdjacentHTML('afterend','<button class="alt" id="hubGuide">Field guide</button>');
    $('hubPay').insertAdjacentHTML('afterend','<button class="sign" id="hubQuiz" hidden><span><strong>Weather check</strong>One quick question from Dot</span><b>$50</b></button>');
    $('bCrew').insertAdjacentHTML('afterend','<button class="alt" id="bQuiz">Weather check: one question</button><p id="endSafe"><b>In a real tornado warning</b>Go inside. Get to the lowest floor, in a small room in the middle, away from windows, and cover your head. Never hide under a bridge. Do not chase.</p>');
    const seg=$('mRef').parentNode;seg.insertAdjacentHTML('beforebegin','<div id="rSeg"></div>');$('rSeg').append(seg);$('rSeg').insertAdjacentHTML('beforeend','<button class="alt" id="rLearn" aria-label="What am I seeing?" aria-pressed="false">?</button>');$('cells').insertAdjacentHTML('afterend','<div id="rTeach" hidden></div>');
    tap('bGuide',()=>{Snd.init();open('title')});tap('bGuideP',()=>open('pause'));tap('hubGuide',()=>open('hub'));tap('gBack',back);
    $('gdTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=+b.dataset.g;page=null;draw();Snd.tick2()}});
    $('gBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Snd.tick2();if(b.dataset.k){page=by(b.dataset.k);draw()}else if(b.dataset.n!==undefined){page=D().E.filter(q=>q.g===tab)[+b.dataset.n];draw()}else if(b.dataset.all){page=null;draw()}else if(b.id==='gsF'){mem().skip=mem().skip?0:1;save();const y=$('gBody').scrollTop;draw();$('gBody').scrollTop=y}else if(b.id==='gsL'){mem().off=mem().off?0:1;save();const y=$('gBody').scrollTop;draw();$('gBody').scrollTop=y}});
    tap('bQuiz',()=>quiz('end'));tap('hubQuiz',()=>quiz('hub'));tap('qGo',quizDone);tap('qSkip',quizDone);$('qAns').addEventListener('click',e=>{const b=e.target.closest('button');if(b)answer(+b.dataset.a)});
    tap('rLearn',toggleLesson);$('rTeach').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.r==='x'){toggleLesson();return}const l=lessons();les.k=l.length?l[+b.dataset.r%l.length][0]:null;teach();Snd.tick2()});
    for(const id of['mRef','mVel'])tap(id,()=>{if(les){les.k=null;teach()}});tap('bRadar',()=>{if(les)teach()});
    $('big').addEventListener('pointerdown',e=>{if(!les)return;const r=$('big').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null;for(const h of hits){const d=Math.hypot(h[1]-x,h[2]-y);if(d<30&&(!b||d<b.d))b={d,k:h[0]}}if(b){les.k=b.k;teach();Snd.tick2()}});
    setTimeout(()=>{window.dryline&&Object.assign(dryline,{Learn,LEARN_DATA,WX})},0)},
  begin(){labels=null;document.getElementById('lbl')?.remove();sayT=16;toasts.length=0;const g=mem();g.chases=(g.chases||0)+1},
  finish(){toasts.length=0},
  ended(){$('bQuiz').hidden=Career.on||!qReady()},
  hub(s){$('hubQuiz').hidden=!s.show||!qReady()},
  key(k,e){if(isOpen&&$('guide').classList.contains('on')){if(k==='Escape')back();else if(page&&(k==='ArrowLeft'||k==='ArrowRight')){const L=D().E.filter(q=>q.g===tab),i=L.indexOf(page);page=L[(i+(k==='ArrowRight'?1:L.length-1))%L.length];draw()}else return k==='p';return true}
    if($('quiz').classList.contains('on')){if(!qz)return false;if('123'.includes(k)&&!qz.done)answer(+k-1);else if(k==='Escape'||k==='Enter'&&qz.done&&!e.target.closest('button'))quizDone();else return false;return true}
    if(G.mode==='radar'&&k==='l'){toggleLesson();return true}return false}});
return{range,note,has,count,open,close,inFrame,anchors,hidden,quiz,answer,quizDone,lessons,toggleLesson,mem,pics,get isOpen(){return isOpen},get labels(){return labels},get quizNow(){return qz}}})();
