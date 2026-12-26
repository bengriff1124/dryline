// ===== The outlook: a real map of the Plains and the Midwest with the weather of the day on it. The player picks a real town =====
// Outlook.make(lvl) invents one day of weather in the way real days look: a low, a dryline or a cold front, a warm front, wet
// Gulf air, a lid. Each town is scored from wet air, lift, lid and wind shear, and apply() turns the chosen town into WX
// (28_storms.js): how near and how ready the first storm is, hail, lifetime, chance and size of tornadoes.
// Towns: data/places.json. Their roads: data/maps/<id>.js, fetched when a town is tapped. Gas and crew: Trip in 48_trip.js.
Mods.html(`<style>
#mapBox{touch-action:manipulation;flex:none}#mapBox canvas{display:block;width:100%;height:100%}#pins{position:absolute;inset:0;z-index:2}
#pins button{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;padding:0;display:grid;place-items:center;pointer-events:none}
#pins i{width:11px;height:11px;border-radius:50%;background:#fffdf5;box-shadow:0 0 0 2px var(--ink)}#pins .seen i{background:#9fd0ff}#pins .far i{background:#a9aba2;opacity:.75}#pins .home i{border-radius:2px;transform:rotate(45deg)}
#pins .on i{background:var(--yel);width:17px;height:17px;box-shadow:0 0 0 2.5px var(--ink),0 0 0 5px #fff}#pins .good i{box-shadow:0 0 0 2px var(--ink),0 0 0 5px var(--yel)}#pins button:focus-visible{outline:3px solid #fff}
#dayPan{flex:1 1 auto;width:min(484px,100%);min-height:0;overflow-y:auto;touch-action:pan-y;display:grid;gap:11px;align-content:start;padding:2px 2px 6px;scrollbar-width:none}
#dayPan h3{margin:0;font-size:20px;font-weight:900;line-height:1.15}#dayPan p{font-size:16px;line-height:1.34;margin:0}#dayPan p.sub{color:#cfd4cd;font-weight:700;font-size:15px}#dayPan .go{width:100%}#foreGo,#fGo{position:sticky;bottom:0;z-index:2}#mapOut{position:absolute;z-index:3;right:14px;bottom:14px;min-height:44px;padding:4px 13px 1px;border-radius:9px;background:#14191be8;color:#fffdf5;font-weight:800;font-size:14.5px}#dayPan .go[disabled]{filter:grayscale(1) brightness(.7)}
.fchips{display:flex;flex-wrap:wrap;gap:8px}.fchips button{display:flex;align-items:center;gap:8px;min-height:44px;padding:3px 13px 0 11px;border-radius:9px;background:#2c3335;box-shadow:inset 0 0 0 1px #ffffff2e;font-weight:700;font-size:15px;line-height:1}
.fchips button[aria-pressed=true]{background:#fffdf5;color:var(--ink)}.fchips i{width:17px;height:17px;margin-top:-3px;border-radius:4px;flex:none;box-shadow:0 0 0 1px #0008}
#riskR{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}#riskR button{min-height:52px;border-radius:9px;background:#2c3335;box-shadow:inset 0 0 0 1px #ffffff2e;font-weight:800;font-size:clamp(12.5px,3.6vw,14.5px);line-height:1.1;padding:6px 1px 3px;border-bottom:5px solid var(--k)}#riskR button[aria-pressed=true]{background:#fffdf5;color:var(--ink)}#riskR button[disabled]{opacity:.42}#riskR small{display:block;font-size:.88em;font-weight:700;margin-top:2px}
#dayPan .trip{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:4px 10px;background:#0c0f10d9;border-radius:11px;padding:9px 14px 7px;box-shadow:inset 0 0 0 1px #ffffff26}#dayPan .trip b{display:block;font-size:20px;font-weight:900;line-height:1.1}#dayPan .trip span{font-size:14px;line-height:1.2}#dayPan .trip b.no{color:#ff9a7a}
.fm{display:grid;grid-template-columns:auto 1fr auto;gap:5px 12px;align-items:center;font-weight:700;font-size:15.5px;line-height:1.25}.fm i{height:11px;border-radius:4px;background:#000;box-shadow:inset 0 0 0 1px #ffffff40;overflow:hidden}.fm u{display:block;height:100%;background:var(--m,#59e36a)}.fm em{font-style:normal;font-weight:700;text-align:right}
@media (orientation:portrait){#mapBox{width:min(calc(100% - 14px),600px);aspect-ratio:1;max-height:47vh}#dayPan{width:min(600px,100%)}}
@media (orientation:portrait) and (max-height:700px){#days{gap:12px;padding-top:calc(80px + var(--st))}#mapBox{height:auto;aspect-ratio:auto;height:36vh;max-height:36vh}#dayPan{gap:8px;scroll-padding-bottom:76px}#dayPan .wide{display:none}#dayPan h3{font-size:18px}#dayPan p{font-size:15px}}
@media (orientation:portrait) and (max-height:600px){#mapBox{height:34vh;max-height:34vh}#days{gap:9px}#dayPan{gap:7px}}
@media (orientation:landscape) and (max-height:430px){#dayPan{scroll-padding-bottom:62px}#dayPan .wide{display:none}}
@media (orientation:landscape) and (max-width:640px){#mapBox{flex-basis:44%}#days{gap:12px}#dayPan .trip{padding:7px 10px 5px}#dayPan .trip b{font-size:17px}#dayPan .trip span{font-size:13px}#dayPan .trip i{display:none}#dayPan h3{order:-3}#dayPan #riskR,#dayPan .trip{order:-2}#dayPan .who2{order:-1}#dayPan .go{font-size:18px}#dayPan #riskR{grid-template-columns:1fr 1fr}#dayPan #riskR small br{display:none}}
@media (orientation:landscape){#days #dayPan{width:auto}#mapBox{flex:0 0 52%}}@media (orientation:landscape) and (max-height:520px){#days{gap:20px}#dayPan{gap:8px}#dayPan h3{font-size:18px}#dayPan p{font-size:15px}.fchips{gap:6px}.fchips button{font-size:14px;padding:3px 9px 0 8px;gap:6px}#dayPan .go{min-height:50px}}
@media (orientation:landscape) and (min-height:521px){#days #dayPan{max-height:100%;scroll-padding-bottom:76px}#dayPan{gap:16px}#dayPan h3{font-size:24px}#dayPan p{font-size:18px}#mapBox{height:min(100%,640px);flex:0 0 min(56%,680px)}}
</style>`);
const HOME=PLACES[0]||{id:'home',n:'Salina',st:'KS',la:38.84,lo:-97.61,land:0,t:''};
const Outlook=(()=>{
// what an ordinary good spot has at each risk, slight to high: instability (J/kg), wind change with height (knots), dew point (F)
const BASE=[{cape:2200,shear:36,dew:62},{cape:3000,shear:43,dew:65},{cape:3600,shear:50,dew:67},{cape:4200,shear:57,dew:69}],KX=.77;
const TOWNS=PLACES.length?PLACES:[HOME];
let M=null,sel=null,layer=null,chosen=null,cur=null,now=null,anim=0,last=null,lvl=0,first=false,made='',going=false,zoom=null; // zoom: [lo, la] on small screens, after a tap where towns are close together
// ----- a day of weather. Lengths are degrees of latitude, 69 miles each -----
// where the low sits, how its line to the south leans, and the part of the year (day number) when such days are common.
// Real storm season moves north as summer comes, and this does too.
const KINDS=[
 {k:'dry',t:'Dryline day on the Southern Plains',la:[35.6,37.7],lo:[-103.5,-100],lean:[-.25,.05],d:118},
 {k:'dry',t:'Dryline day on the Central Plains',la:[39.1,42.4],lo:[-101.5,-98.4],lean:[-.35,.05],d:147},
 {k:'cold',t:'Cold front on the Northern Plains',la:[43.6,47.3],lo:[-100.6,-96.8],lean:[-.7,-.3],d:182},
 {k:'cold',t:'Cold front in the Midwest',la:[40.4,42.6],lo:[-94.8,-88.9],lean:[-1.3,-.6],d:112,w:.4},
 {k:'cold',t:'Cold front in the Midwest',la:[41.4,44],lo:[-96.4,-89.6],lean:[-1.2,-.6],d:172},
 {k:'slope',t:'East wind on the High Plains',la:[39.2,41.2],lo:[-104.9,-104.7],lean:[-.04,.04],d:165}];
const rr=a=>rnd(a[0],a[1]),bl=(m,la)=>m.lo+m.lean*(m.la-la)+.22*Math.sin(la*1.7+m.ph),wf=(m,lo)=>m.la+m.fs*(lo-m.lo)+.18*Math.sin(lo*1.1+m.ph);
const inLid=(m,la,lo)=>m.lid?Math.hypot((lo-m.lid.lo)*KX/m.lid.a,(la-m.lid.la)/m.lid.b)<1:false;
function at(m,la,lo){
  const b=BASE[m.lvl],e=(lo-bl(m,la))*KX*m.c,n=m.k==='slope'?-9:lo<m.lo?la-m.la:la-wf(m,lo),cool=n>0||m.k==='cold'&&e<0;
  let dew=b.dew+cl((m.la-la)*.7,-6,4)-4*cl((e-5)/5);if(e<0)dew=m.k==='dry'?mix(b.dew-20,30,cl(-e/3)):dew-(m.k==='cold'?15:13);if(m.k==='slope')dew-=5*(1-cl(e/4))+6*cl((la-m.la-3)/3);if(n>0)dew-=7+15*cl(n/2.6);
  const wet=sm(48,60,dew),along=m.k==='slope'?Math.exp(-Math.pow((la-m.la)/1.9,2)):n>.3?0:1,w=m.k==='slope'?[m.w,.8]:[.55,.6];
  const lift=Math.max((e>-.15?Math.exp(-Math.pow((e-w[0])/w[1],2)):.15*Math.exp(-e*e))*along,e>-.2&&n>-2&&n<.5?.8*Math.exp(-Math.pow((n+.15)/.42,2)):0),lid=inLid(m,la,lo)?1:0;
  const shear=b.shear*(.42+.68*Math.exp(-Math.pow((la-m.jet)/2.1,2))),cape=b.cape*wet*(cool?.35:1)*(1+(dew-b.dew)*.03);
  return{la,lo,dew,wet,lift,lid,shear,cape,cool,e,score:wet*(.2+.8*lift)*(lid?.25:1)*(cool?.3:1)*(.3+.7*sm(.45,.95,shear/b.shear))}}
// can: which towns the player can get to. At least one of them has to be a fair choice
function make(L,day=null,can=null){
  let keep=null;for(let q=0;q<500;q++){
    const d=day??95+rnd(118),W=KINDS.map(k=>q>220?1:(k.w||1)*Math.exp(-Math.pow((d-k.d)/22,2))+.012);let r=rnd(W.reduce((a,b)=>a+b,0)),i=0;while(i<W.length-1&&(r-=W[i])>0)i++;
    const K=KINDS[i],m={lvl:L,day:d,k:K.k,t:K.t,la:rr(K.la),lo:rr(K.lo),lean:rr(K.lean),fs:rnd(-.14,-.04),ph:rnd(6),w:rnd(.8,1.9),lid:null};m.c=1/Math.hypot(1,m.lean*KX);m.jet=m.la-(m.k==='slope'?rnd(-.6,.6):rnd(.6,1.7));
    if(m.k==='slope'||L>0||Math.random()<.5){const la=m.k==='slope'?m.la-rnd(-.5,.8):m.la-rnd(3,4.3);m.lid={la,lo:bl(m,la)+(m.k==='slope'?3.9:1.5)/KX/m.c,a:rnd(1.2,1.6),b:rnd(.9,1.3)}} // a strong lid is most common toward the south end
    const S=TOWNS.map(p=>({...at(m,p.la,p.lo),p})),hi=Math.max(...S.map(s=>s.score));if(hi<.62)continue;
    for(const s of S)s.call=s.score>=.8*hi?'good':s.score>=.42*hi?'fair':'poor';const good=S.filter(s=>s.call==='good');m.S=S;m.best=S.find(s=>s.score===hi);m.good=good;keep??=m;
    if(good.length>5)continue;if(can&&!S.some(s=>s.call!=='poor'&&can(s.p)))continue;if(first&&S.find(s=>s.p===TOWNS[0]).call!=='good')continue;return m}
  return keep}
const dateOf=d=>new Date(2025,0,Math.round(d)).toLocaleDateString('en-US',{month:'long',day:'numeric'});
// ----- the map -----
const view=()=>{const c=$('map'),w=c.clientWidth,h=c.clientHeight,s0=Math.min(w/15,h/15.3),sp=zoom?s0*2.1:s0,g=(v,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v)),lo0=zoom?g(zoom[0],-105.8+w/2/KX/sp,-86.2-w/2/KX/sp):-96,la0=zoom?g(zoom[1],32.9+h/2/sp,48.2-h/2/sp):40.55;return{w,h,sp,s0,lo0,la0,X:lo=>w/2+(lo-lo0)*KX*sp,Y:la=>h/2-(la-la0)*sp}};
const LBL=[['KS',-98.5,38.45],['OK',-96.1,35.45],['TX',-99.4,32.9],['NM',-104.4,35.3],['CO',-104.6,38.1],['NE',-99.7,41.55],['SD',-100.9,44.3],['ND',-100.6,47.4],['MN',-94.4,46.0],['IA',-94.0,42.1],['MO',-92.4,37.8],['IL',-89.2,39.1],['WI',-90.2,44.6],['WY',-105.6,43],['AR',-92.6,35],['IN',-86.4,40],['MT',-105.8,46.5]];
function paint(){
  const c=$('map'),{w,h,sp,X,Y,lo0:lc,la0:lt}=view(),d=Math.min(devicePixelRatio||1,2),m=M;if(!w||!m)return;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.lineJoin='round';x.lineCap='round';const on=k=>!layer||layer===k,al=k=>{x.globalAlpha=on(k)?1:.25},k=Math.max(.82,Math.min(1.3,sp/30));
  // land coloured by moisture: tan where the air is dry, green where it is wet, gray-blue where it is cool
  const nx=64,ny=64,I=new ImageData(nx,ny),mixc=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t),lo0=lc-w/2/KX/sp,la0=lt+h/2/sp;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const lo=lo0+(i+.5)/nx*w/KX/sp,q=at(m,la0-(j+.5)/ny*h/sp,lo);let r=mixc([216,188,146],[128,172,114],q.wet);if(q.cool)r=mixc(r,[170,192,206],.72);if(lo<-104.6)r=mixc(r,[150,132,112],cl((-104.6-lo)/1.6)*.7);const n=(HS(i,j,4)-.5)*7;I.data.set([r[0]+n,r[1]+n,r[2]+n,255],(j*nx+i)*4)}
  paint.c??=document.createElement('canvas');paint.c.width=nx;paint.c.height=ny;paint.c.getContext('2d').putImageData(I,0,0);x.globalAlpha=1;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(paint.c,0,0,w,h);
  const line=p=>{x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(X(p[i]),Y(p[i+1]))},map=window.USMAP;
  if(map){x.fillStyle='#7fa9c2';for(const p of map.lakes){line(p);x.fill()}x.strokeStyle='#5f8ea6';x.lineWidth=1;for(const p of map.rivers){line(p);x.stroke()}x.strokeStyle='#4b4030b0';x.lineWidth=1.3;for(const p of map.states){line(p);x.stroke()}}
  const halo=(s,a,b,f,z=12,o='#fffdf0',al='center')=>{x.font=`800 ${z}px Overpass,Arial,sans-serif`;x.textAlign=al;x.textBaseline='middle';x.lineWidth=3.4;x.strokeStyle=o;x.strokeText(s,a,b);x.fillStyle=f;x.fillText(s,a,b)};
  x.textAlign='center';x.textBaseline='middle';x.fillStyle='#4b403055';x.font=`900 ${Math.round(sp*.82)}px Overpass,Arial,sans-serif`;for(const[s,lo,la]of LBL)x.fillText(s,X(lo),Y(la));
  const arrow=(a,b,t,L,col,lw)=>{const c1=Math.cos(t),s1=Math.sin(t),e=[a+c1*L,b+s1*L];for(const[q,f]of[[lw+2.4,'#14191bcc'],[lw,col]]){x.lineWidth=q;x.strokeStyle=f;x.beginPath();x.moveTo(a,b);x.lineTo(...e);x.moveTo(e[0]-Math.cos(t-.55)*lw*3,e[1]-Math.sin(t-.55)*lw*3);x.lineTo(...e);x.lineTo(e[0]-Math.cos(t+.55)*lw*3,e[1]-Math.sin(t+.55)*lw*3);x.stroke()}};
  // the lid: stripes where the warm layer up high is strong
  if(m.lid){al('lid');const a=X(m.lid.lo),b=Y(m.lid.la);x.save();x.beginPath();x.ellipse(a,b,m.lid.a*sp,m.lid.b*sp,0,0,7);x.fillStyle='#d3452a2e';x.fill();x.lineWidth=1.8;x.setLineDash([6,4]);x.strokeStyle='#b0301a';x.stroke();x.setLineDash([]);x.clip();x.beginPath();for(let q=-h;q<w+h;q+=9*k){x.moveTo(q,0);x.lineTo(q+h,h)}x.lineWidth=1.8;x.strokeStyle='#c43a2060';x.stroke();x.restore()}
  // a line with bumps (warm front, dryline) or teeth (cold front) on the side it moves toward
  const pts=(f,a,b,n)=>[...Array(n+1)].map((_,i)=>f(a+(b-a)*i/n)),front=(P,col,kind,side)=>{x.beginPath();for(const p of P)x.lineTo(...p);x.lineWidth=5.2;x.strokeStyle='#fffdf0a0';x.stroke();x.lineWidth=2.8;x.strokeStyle=col;x.stroke();let run=9*k;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[e,f]=P[i];run+=Math.hypot(e-a,f-b);if(run<19*k)continue;run=0;const t=Math.atan2(f-b,e-a)+(side>0?0:Math.PI),r=5.2*k;x.beginPath();if(kind==='tri'){x.moveTo(e+Math.cos(t)*r,f+Math.sin(t)*r);x.lineTo(e+Math.cos(t+Math.PI/2)*r*1.5,f+Math.sin(t+Math.PI/2)*r*1.5);x.lineTo(e-Math.cos(t)*r,f-Math.sin(t)*r)}else x.arc(e,f,r,t,t+Math.PI);x.fillStyle=kind==='open'?'#efe1b9':col;x.fill();if(kind==='open'){x.lineWidth=2;x.strokeStyle=col;x.stroke()}}};
  const la1=m.k==='slope'?m.la+3:m.la,south=pts(la=>[X(bl(m,la)),Y(la)],la1,m.la-(m.k==='slope'?4:7.5),50);
  if(m.k==='slope'){al('slope');x.beginPath();for(const[a,b]of south){for(const q of[0,7])for(const s of[1]){x.moveTo(a-3-q,b-3);x.lineTo(a+3-q,b+1)}}x.lineWidth=2;x.strokeStyle='#6a5136';x.stroke();for(const q of[-1.1,0,1.1])arrow(X(m.lo+3.1),Y(m.la+q),Math.PI+.05,36*k,'#ffffff',2.6)}
  else{al(m.k==='dry'?'dryline':'cold');front(south,m.k==='dry'?'#8a4a1c':'#2456a8',m.k==='dry'?'open':'tri',-1);al('front');front(pts(lo=>[X(lo),Y(wf(m,lo))],m.lo,Math.min(-86,m.lo+9),50),'#c1301f','bump',-1);x.globalAlpha=1;halo('L',X(m.lo),Y(m.la)-1,'#c1301f',22*k)}
  // details for the clue that is being read: dew points for wet and dry air, winds low and high for shear
  x.globalAlpha=1;if(layer==='wet'||layer==='dry')for(let la=34;la<48;la+=2.2)for(let lo=-104;lo<-87;lo+=2.9){const q=at(m,la,lo);halo(Math.round(q.dew)+'°',X(lo),Y(la),q.wet>.6?'#1c6a35':q.wet>.2?'#6a6a20':'#8c5320',12)}
  if(layer==='shear')for(let la=34;la<48;la+=2.4)for(let lo=-103;lo<-87;lo+=3.4){const q=at(m,la,lo),s=cl((q.shear/BASE[m.lvl].shear-.42)/.68);arrow(X(lo),Y(la),q.cool?-3:q.e<0?-.3:mix(-1.35,-2.1,s),15*k,'#ffffff',2.2);arrow(X(lo)+2,Y(la)+3,mix(-1.2,-.42,s),(8+20*s)*k,'#59a8ff',2.8)}
  // names, as many as fit: the picked town and home first
  const used=[],fits=(a,b,t,z)=>{const g=t.length*z*.56,r=[a,b-z*.6,a+g,b+z*.6];if(r[0]<3||r[2]>w-3||r[1]<3||r[3]>h-3||used.some(u=>r[0]<u[2]&&r[2]>u[0]&&r[1]<u[3]&&r[3]>u[1]))return false;used.push(r);return true};
  for(const p of TOWNS)used.push([X(p.lo)-6,Y(p.la)-6,X(p.lo)+6,Y(p.la)+6]);const z=Math.max(10.5,Math.min(14,sp*.36)),cs=chosen||sel;
  for(const p of [...(cs?[cs.p]:[]),HOME,...(chosen?m.good.map(s=>s.p):[]),...TOWNS.filter((_,i)=>i%2),...TOWNS.filter((_,i)=>!(i%2))].filter((p,i,L)=>L.indexOf(p)===i)){const a=X(p.lo),b=Y(p.la)+1,big=cs&&cs.p===p,q=big?z+3:z,g=p.n.length*q*.56;for(const[l,t]of[[a+(big?15:9),b],[a-(big?15:9)-g,b],[a-g/2,b-15],[a-g/2,b+15]])if(fits(l,t,p.n,q)){halo(p.n,l,t,big?'#14191b':'#2c2a24',q,'#fffdf0d0','left');break}}
  // after the pick: towers go up where the air was best, and their tops stream off to the northeast
  if(anim>0)for(const b of m.good)for(let i=0;i<3;i++){const g=sm(i*.16,.55+i*.15,anim);if(g<=0)continue;const px=X(b.lo)+[2,12,-7][i]*k,py=Y(b.la)+[-12,-22,-3][i]*k,r=[14,9,8][i]*k*g;x.save();x.translate(px+r*1.3,py-r*.9);x.rotate(-.6);x.scale(1.5,.62);x.beginPath();x.arc(0,0,r*1.7,0,7);x.fillStyle='#ffffffb0';x.fill();x.restore();for(let q=0;q<7;q++){const t=q*.9;x.beginPath();x.arc(px+Math.cos(t)*r*.6,py+Math.sin(t)*r*.6,r*.55,0,7);x.fillStyle=q%2?'#ffffff':'#dfe6ea';x.fill()}}
  const cr=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.5,w/2,h/2,Math.max(w,h)*.75);cr.addColorStop(0,'#0000');cr.addColorStop(1,'#1a120a44');x.fillStyle=cr;x.fillRect(0,0,w,h);pins()}
function pins(){$('mapOut').hidden=!zoom;const{w,h,X,Y}=view(),seen=SAVE.towns||{},cs=chosen||sel,key=TOWNS.map(p=>[(X(p.lo)/w*100).toFixed(2),(Y(p.la)/h*100).toFixed(2),(cs&&cs.p===p?'on ':'')+(seen[p.id]?'seen ':'')+(p===HOME||p===Trip.base()?'home ':'')+(Trip.can(p)?'':'far ')+(chosen&&M.good.some(s=>s.p===p)?'good':'')]);
  const P=$('pins');if(P.children.length!==TOWNS.length)P.innerHTML=TOWNS.map(p=>`<button data-p="${p.id}" aria-label="${p.n}, ${STATES[p.st]}"><i></i></button>`).join('');key.forEach(([a,b,c],i)=>{const e=P.children[i];e.style.left=a+'%';e.style.top=b+'%';e.className=c.trim();e.hidden=a<1||a>99||b<1||b>99})}
// ----- the clues -----
const CLUE={
  wet:['Wet air','#84b076','<b>Green is warm, wet air</b> from the Gulf. It is storm fuel. Higher numbers mean wetter air.',['moist','unstable']],
  dry:['Dry air','#d6b88c','<b>Tan is hot, dry desert air.</b> A storm that starts here has almost no fuel.',['dry']],
  dryline:['Dryline','#8a4a1c','<b>The bumpy line is the dryline.</b> Wet air gets lifted there, so storms like to start just on its wet, east side.',['dry']],
  lid:['The lid','#c4553a','<b>Red stripes: a strong lid.</b> Warm air up high holds the heat down. Under a lid this strong, storms may never start.',['cap']],
  front:['Warm front','#c1301f','<b>The red line is a warm front.</b> North of it the air is cool and calm. The corner by the L, where the lines meet, is a favorite for storms.',['triple']],
  shear:['Wind shear','#59a8ff','<b>White is wind near the ground, blue is wind up high.</b> Long blue arrows that cross the white ones make storms turn.',['shear']],
  cold:['Cold front','#2456a8','<b>The blue line with teeth is a cold front.</b> Cool air pushes in from the northwest and shoves the warm, wet air up. Look just ahead of it, on the warm side.',['dry']],
  slope:['High ground','#6a5136','<b>The land climbs to the west here.</b> Wind from the east is pushed uphill, and that lifts the air. It is how many Colorado storms start.',['moist']]};
const clues=()=>['wet',M.k==='dry'?'dryline':M.k==='cold'?'cold':'slope',M.k!=='slope'&&'front',M.lid&&'lid','shear'].filter(Boolean);
const riskOpen=i=>i===0||(SAVE.best[i-1]&&SAVE.best[i-1].s>0);
function panel(){
  const m=M,P=$('dayPan'),g=Learn.mem(),fc=g.fc||[0,0],s=chosen||sel,b=BASE[m.lvl],y=P.scrollTop;$('dayH').textContent=chosen?chosen.p.n:'Where to?';
  const chips=`<div class="fchips">${clues().map(k=>`<button data-l="${k}" aria-pressed="${layer===k}"><i style="background:${CLUE[k][1]}"></i>${CLUE[k][0]}</button>`).join('')}</div><p id="fTxt">${layer?CLUE[layer][2]:'Tap a clue to see what it means.'}</p>`;
  if(chosen){const q=(n,v,t)=>`<span>${n}</span><i><u style="width:${Math.round(cl(v,.06,1)*100)}%;--m:${v>.62?'#59e36a':v>.33?'#ffb300':'#ff5136'}"></u></i><em>${t}</em>`,on=s.call==='good'?null:Trip.onward(s.p,m.good),one=m.good.map(s=>s.p.n),best=one.slice(0,3).join(', ').replace(/, ([^,]+)$/,' and $1');
    const why=s.call==='good'?'Wet air, a push upward, and wind that turns storms. They go up close to you, and soon.':(s.wet<.4?'The air there is too dry. No fuel, no storm.':s.cool?'The air there is too cool and calm.':s.lid?'The lid is too strong there. The heat stays trapped below it.':s.lift<.35?'Plenty of fuel, but nothing there pushes the air up.':'Fuel and a push, but the winds are too much alike up and down.')+` The best sky was near ${best}. ${s.call==='fair'?'You are not far off.':'You have a longer drive, but there is still a storm to catch.'}`;
    P.innerHTML=`<h3>${s.call==='good'?'Good forecast!':s.call==='fair'?'Close!':'Tricky one!'}</h3><div class="fm">${q('Wet air',s.wet,Math.round(s.dew)+'° dew point')}${q('Push upward',s.lift,s.lift>.6?'strong':s.lift>.33?'some':'weak')}${m.lid?q('Lid',s.lid?.15:.9,s.lid?'too strong':'just right'):''}${q('Wind shear',cl((s.shear/b.shear-.3)/.75),Math.round(s.shear)+' knots')}</div><p>${why}</p><button class="go" id="fGo">${going?'Loading the roads':on?`Stay in ${s.p.n}`:'Start the chase'}</button>${on&&!going?`<button class="alt" id="fOn">Drive on to ${on.s.p.n}</button><p class="sub">${Trip.far(on.mi)} more, ${money(on.g)} more gas, and ${Trip.LATE} seconds less daylight.</p>`:''}`;P.scrollTop=0;return}
  const risks=Career.on?'':`<div id="riskR">${RISK.map((r,i)=>{const B=SAVE.best[i],o=riskOpen(i);return`<button data-r="${i}" style="--k:${r.col}" aria-pressed="${i===lvl}" ${o?'':'disabled'} aria-label="${r.risk}, ${B?B.s:0} of 3 stars">${r.risk.split(' ')[0]}<small>${o?`${B?B.s:0} of 3 stars`:'Locked'}</small></button>`}).join('')}</div>`;
  P.innerHTML=(s?`<h3>${s.p.n}, ${STATES[s.p.st]}</h3>${Trip.html(s.p)}<p>${s.p.t}</p><button class="go" id="foreGo" ${Trip.can(s.p)?'':'disabled'}>${going?'Loading the roads':'Go to '+s.p.n}</button>${Trip.baseHtml(s.p)}`
    :`<h3>Where will the best storm be? Tap a town.</h3>${risks}`)+`<p class="sub">${dateOf(m.day)}. ${RISK[m.lvl].risk}. ${m.t}.</p>`+chips+(fc[0]&&!s?`<p class="sub">Good forecasts so far: ${fc[1]} of ${fc[0]}. Towns visited: ${Object.keys(SAVE.towns||{}).length} of ${TOWNS.length}.</p>`:'');P.scrollTop=y}
// ----- choosing -----
function open(){Snd.init();const g=Learn.mem();first=!g.chases&&!SAVE.hype&&!(SAVE.career&&SAVE.career.show);
  const s=(Career.on?Career.s:null),key=s?'c'+s.show+'.'+(s.sky??''):'';
  if(s){if(made!==key||!M){lvl=Math.min(s.tier,Math.random()<.5?3:Math.random()*4|0);M=make(lvl,100+s.show*5%115,p=>Trip.can(p))}}
  else{if(!riskOpen(lvl))lvl=0;const top=[3,2,1,0].find(riskOpen);if(open.top!==top){open.top=top;lvl=top}M=make(lvl)}
  made=key;chosen=sel=null;layer=null;anim=0;going=false;zoom=null;G.on=false;G.mode='days';$('hud').classList.remove('on');show('days');$('bBack2').style.visibility='';if(first)sel=M.S.find(q=>q.p===TOWNS[0]);if(sel)fetchMap(sel.p);$('dayPan').scrollTop=0;panel();paint()}
function risk(i){if(chosen||going||!riskOpen(i))return;lvl=i;first=false;M=make(lvl);sel=null;layer=null;Snd.tick2();panel();paint()}
function mark(id){if(chosen||going||!M)return;const s=M.S.find(q=>q.p.id===id);if(!s)return;Trip.calm();sel=sel===s?null:s;Snd.tick2();if(sel)fetchMap(sel.p);panel();paint();$('dayPan').scrollTop=0}
// the roads of a town: a small file. If it does not come, the chase runs on an invented map
const files={};
function fetchMap(p){if(!PLACES.length||(window.DRY_MAPS||{})[p.id])return null;return files[p.id]??=new Promise(r=>{const e=document.createElement('script'),end=()=>{clearTimeout(t);r()},t=setTimeout(end,7000);e.src='maps/'+p.id+'.js';e.onload=end;e.onerror=()=>{delete files[p.id];e.remove();end()};document.head.appendChild(e)})}
function choose(){if(chosen||going||!sel||!Trip.can(sel.p))return;const s=sel,w=fetchMap(s.p),go=()=>{going=false;if(G.mode!=='days'||sel!==s)return;chosen=s;zoom=null;
    layer=null;anim=.01;const g=Learn.mem();g.fc=[(g.fc?.[0]||0)+1,(g.fc?.[1]||0)+(s.call==='good'?1:0)];for(const k of clues())for(const q of CLUE[k][3])Learn.note(q,true);save();if(g.skip||first){start();return}
    $('bBack2').style.visibility='hidden';s.call==='good'?Snd.win(4):Snd.tick2();panel();paint()};
  if(w){going=true;panel();w.then(go)}else go()}
// the extra fuel tank: leave the first town for a better sky. It is not a good forecast any more, only a good drive
function driveOn(){if(!chosen||going||chosen.call==='good')return;const a=chosen,o=Trip.onward(a.p,M.good);if(!o)return;const w=fetchMap(o.s.p),go=()=>{going=false;if(G.mode!=='days'||chosen!==a)return;SAVE.towns={...(SAVE.towns||{}),[a.p.id]:1};chosen={...o.s,call:'late'};hop={from:a.p,more:o.g};start()};if(w){going=true;panel();w.then(go)}else go()}
let hop=null;
function start(){if(going)return;if(G.mode!=='days'||!chosen)return;cur={p:chosen.p,lvl:M.lvl,doy:M.day,s:chosen,call:chosen.call,...hop};hop=null;made='';SAVE.towns={...(SAVE.towns||{}),[chosen.p.id]:1};begin(chosen.p.land)}
let rollS=null;const take=()=>{const c=cur;cur=null;rollS=c&&c.s;last=c?c.call:null;return c}; // begin() asks once: which town, at what risk
// ----- from a town to a sky -----
function apply(s,L=riskNow()){ // s null: a plain, slightly random day
  const b=BASE[L],c=s?s.cape/b.cape:rnd(.85,1.15),w=s?s.shear/b.shear:rnd(.88,1.12),d=s?s.dew-b.dew:rnd(-2,2),call=s?s.call:null;
  // the storms are the ones that formed where the air was good, so even a poor spot meets a real storm, only later and farther off
  const c2=cl(c,.7,1.25),w2=cl(w,.7,1.2);
  Object.assign(WX,{hail:cl(.45+.55*c2,.7,1.15),tall:cl(.84+.16*c2,.92,1.08),life:cl(Math.pow(w2,.8)*(call==='good'?1.12:1),.8,1.25),wedge:cl(w2*w2*(1+cl(d,-4,4)*.06),.5,1.6),miss:call==='good'?.05:call==='poor'?.24:.16,near:call==='good'?[760,1150]:call==='poor'?[1300,1950]:null,ripe:call==='good'?[5,13]:call==='poor'?[14,26]:null,left:call==='good'?1:0});
  now={lvl:L,call,cape:Math.round((s?Math.max(s.cape,b.cape*.7):b.cape*c)/50)*50,shear:Math.round(b.shear*w2),dew:Math.round(b.dew+cl(d,-6,5))}}
WX.roll=()=>{const s=rollS;rollS=null;apply(s)};
Mods.slow={...Mods.slow,days:0};
const order=()=>TOWNS.map((p,i)=>[i,p.lo]).sort((a,b)=>a[1]-b[1]).map(q=>TOWNS[q[0]]);
Mods.add({
  begin(){if(last==='late'){G.t=Trip.LATE;msg.q.unshift({txt:'You got here late, but look at that sky. Go!',cls:'talk',d:3.8})}else if(last==='good'){hype(300);setTimeout(()=>pop('Good forecast +300'),350);msg.q.unshift({txt:'You called it, honey. Storms are going up right where you said.',cls:'talk',d:3.8})}else if(last==='fair'||last==='poor')msg.q.unshift({txt:last==='fair'?'Close call. The good storm is a short drive away.':'The sky had other plans. Follow the arrows, there is a storm out there.',cls:'talk',d:3.8});last=null},
  tick(dt){if(G.mode==='days'&&anim>0&&anim<1){anim=calm?1:Math.min(1,anim+dt*.75);paint()}},
  key(k,e){if(G.mode!=='days')return false;if(k==='ArrowLeft'||k==='ArrowRight'){if(chosen)return true;const L=order(),i=sel?L.indexOf(sel.p):L.indexOf(HOME),p=L[(i+(sel?k==='ArrowLeft'?-1:1:0)+L.length)%L.length];mark(p.id);return true}
    if(k==='Enter'&&!e.target.closest('button')){chosen?start():choose();return true}return false},
  init(){$('mapBox').addEventListener('click',e=>{if(e.target.id==='mapOut'){zoom=null;Snd.tick2();paint();return}if(e.detail===0){const b=e.target.closest('button');if(b)mark(b.dataset.p);return}const r=$('map').getBoundingClientRect(),{X,Y,sp,lo0,la0}=view(),a=e.clientX-r.left,b=e.clientY-r.top;const N=TOWNS.map(p=>[Math.hypot(X(p.lo)-a,Y(p.la)-b),p]).sort((u,v)=>u[0]-v[0]);
      if(!zoom&&!chosen&&sp<25&&N[0][0]<40&&N[1][0]<34){zoom=[lo0+(a-r.width/2)/KX/sp,la0-(b-r.height/2)/sp];Snd.tick2();paint();return}if(N[0][0]<40)mark(N[0][1].id)});
    $('dayPan').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.id==='fGo')return start();if(b.id==='fOn')return driveOn();if(b.id==='baseGo'){if(Trip.rent(sel.p))Snd.win(4);else Snd.tick2();const y=$('dayPan').scrollTop;panel();paint();$('dayPan').scrollTop=y;return}if(b.id==='foreGo')return choose();if(b.dataset.r)return risk(+b.dataset.r);if(b.dataset.w){Trip.flip(b.dataset.w);Snd.tick2();panel();pins();return}if(b.dataset.l){layer=layer===b.dataset.l?null:b.dataset.l;Snd.tick2();panel();paint()}});
    setTimeout(()=>{window.dryline&&(dryline.Outlook=dryline.Forecast=Outlook)},0)}});
return{driveOn,TOWNS,BASE,KINDS,make,at,open,paint,panel,mark,choose,start,take,apply,clues,fetchMap,risk,riskOpen,go(id,L=0,doy=null){const p=TOWNS.find(q=>q.id===id),w=fetchMap(p),f=()=>{cur={p,lvl:L,s:null,call:null,doy};begin(p.land)};if(!w)f();return Promise.resolve(w).then(()=>{if(w)f()})},
  get map(){return M},set map(m){M=m;chosen=sel=null},get sel(){return sel},get chosen(){return chosen},get now(){return now}}})();
