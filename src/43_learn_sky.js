// ===== The forecast: read a small weather map, pick where to wait, and the choice shapes the sky =====
// Forecast.make(day) invents a map, its spots are scored from wet air, lift, lid and wind shear, and apply() turns the
// chosen spot into WX (28_storms.js): how near and how ready the first storm is, hail, lifetime, chance and size of tornadoes.
Mods.html(`<style>
#fore{flex-direction:column;align-items:center;gap:13px;background:linear-gradient(#ffffff0a,#fff0 40%),var(--leather) 0 0/96px,#181c1e;padding-top:calc(78px + var(--st));overflow-y:auto;touch-action:pan-y}
@media (orientation:portrait) and (min-height:741px){#fore #fMap{aspect-ratio:1.08;max-height:46vh}#fore #fPan{gap:15px}}
#fore .top h2{white-space:nowrap}@media (max-width:359px){#fore .top h2{font-size:23px}}
#fMap{flex:none;width:min(calc(100% - 14px),470px);aspect-ratio:1.25;max-height:42vh}#fMap .bez{position:static;width:100%;height:100%}
#fMap button{position:absolute;z-index:2;width:46px;height:46px;margin:-23px 0 0 -23px;display:grid;place-items:center;font-weight:900;font-size:19px;color:var(--ink);line-height:1}
#fMap button i{font-style:normal;display:grid;place-items:center;width:31px;height:31px;padding-top:4px;border-radius:7px;background:linear-gradient(160deg,#ffffff70,#fff0 50%),#fffdf5;box-shadow:0 0 0 2.5px var(--ink),0 3px 7px 2px #0006}
#fMap button.on i{background-color:var(--yel)}@media (hover:hover){#fMap button:hover i{background-color:var(--yel)}}#fMap button.on i{transform:scale(1.18)}#fMap button.best i{box-shadow:0 0 0 2.5px var(--ink),0 0 0 6px var(--yel)}
#fPan{width:min(470px,100%);display:grid;gap:12px;align-content:start}
#fPan h3{margin:0;font-size:19px;font-weight:900;line-height:1.15}
.fchips{display:flex;flex-wrap:wrap;gap:8px}.fchips button{display:flex;align-items:center;gap:8px;min-height:44px;padding:3px 13px 0 11px;border-radius:9px;background:#2c3335;box-shadow:inset 0 0 0 1px #ffffff2e;font-weight:700;font-size:15.5px;line-height:1}
.fchips button[aria-pressed=true]{background:#fffdf5;color:var(--ink)}.fchips i{width:19px;height:19px;margin-top:-3px;border-radius:4px;flex:none;box-shadow:0 0 0 1px #0008}
#fTxt{font-size:16.5px;line-height:1.36;min-height:3.9em}#fTxt b{color:var(--yel)}
.fm{display:grid;grid-template-columns:auto 1fr auto;gap:5px 12px;align-items:center;font-weight:700;font-size:15.5px;line-height:1.25}.fm i{height:11px;border-radius:4px;background:#000;box-shadow:inset 0 0 0 1px #ffffff40;overflow:hidden}.fm u{display:block;height:100%;background:var(--m,#59e36a)}.fm em{font-style:normal;font-weight:700;text-align:right}
#fPan p.big{font-size:16.5px;line-height:1.36}#fPan .go{width:100%}#fNote{font-size:14.5px;color:#cfd4cd}
@media (orientation:portrait) and (max-height:640px){#fore{gap:9px;padding-top:calc(70px + var(--st))}#fMap{max-height:33vh;aspect-ratio:auto;height:33vh}#fPan{gap:8px}.fchips{gap:6px}.fchips button{font-size:14px;padding:3px 9px 0 8px;gap:6px}#fPan h3{font-size:17px}#fTxt,#fPan p.big{font-size:15px}.fm{font-size:14.5px;gap:2px 10px}#fPan .go{min-height:52px}#fNote{display:none}}
@media (orientation:landscape){#fore{flex-direction:row;justify-content:center;align-items:flex-start;gap:26px;padding-top:calc(74px + var(--st))}#fMap{width:auto;height:min(100%,560px);max-height:none;flex:0 1 auto;aspect-ratio:1.25;max-width:50vw}#fPan{flex:1 1 0;max-width:470px}}
@media (orientation:landscape) and (max-height:520px){#fPan{gap:8px}#fPan h3{font-size:17px}.fchips{gap:6px}.fchips button{font-size:14px;padding:3px 9px 0 8px;gap:6px}#fTxt,#fPan p.big{font-size:15px}#fNote{display:none}.fm{font-size:14.5px;gap:1px 10px}#fPan .go{min-height:50px}}
@media (orientation:landscape) and (min-height:521px){#fore{padding:112px 36px 40px;gap:40px}#fPan{gap:18px}#fPan h3{font-size:23px}#fTxt,#fPan p.big{font-size:18.5px}}
</style>
<section id="fore" class="scr">
  <div class="top"><h2 id="fH">Forecast</h2><button class="alt" id="fSkip">Skip</button></div>
  <div class="bez" id="fMap"><canvas id="fCv" aria-hidden="true"></canvas><div id="fPins"></div></div>
  <div id="fPan"></div>
</section>`);
const Forecast=(()=>{
// what an ordinary good spot has on each day: instability (J/kg), wind change with height (knots), dew point (F)
const BASE=[{cape:2200,shear:36,dew:62},{cape:3000,shear:43,dew:65},{cape:3600,shear:50,dew:67},{cape:4200,shear:57,dew:69}];
let M=null,sel=null,layer=null,chosen=null,pending=null,now=null,anim=0,last=null;
const dl=(m,v)=>m.x+m.lean*(v-.5)+.018*Math.sin(v*9+m.ph)+(m.bulge?m.bulge.a*Math.exp(-Math.pow((v-m.bulge.v)/.13,2)):0);
const fr=(m,u)=>m.front==null?-9:m.front+.05*(u-.4)+.012*Math.sin(u*8+m.ph);
const inLid=(m,u,v)=>m.lid?Math.hypot((u-m.lid.u)/m.lid.a,(v-m.lid.v)/m.lid.b)<1:false;
// the weather at a spot on the map, u west to east and v north to south
function at(m,u,v){
  const b=BASE[m.day],e=u-dl(m,v),north=fr(m,u)-v,cool=north>0;let dew=e<0?mix(b.dew-20,30,cl(-e/.2)):b.dew+3*Math.exp(-Math.pow((e-.14)/.2,2))-7*cl((e-.35)/.4)+2*(v-.5);if(cool&&e>0)dew-=9+20*cl(north/.2);
  const wet=sm(48,60,dew),lift=Math.max(e>-.02?Math.exp(-Math.pow((e-.085)/.095,2)):.2*Math.exp(-Math.pow(e/.05,2)),cool?0:.75*Math.exp(-Math.pow(north/.06,2))),lid=inLid(m,u,v)?1:0;
  const shear=m.jet==null?b.shear:b.shear*(.42+.68*Math.exp(-Math.pow((v-m.jet)/.2,2))+(!cool&&north>-.14?.06:0)),cape=b.cape*wet*(cool?.35:1)*(1+(dew-b.dew)*.03);
  return{u,v,dew,wet,lift,lid,shear,cape,cool,score:wet*(.22+.78*lift)*(lid?.25:1)*(cool?.3:1)*(m.jet==null?1:.25+.75*sm(.45,.95,shear/b.shear))}}
function make(day){
  for(let n=0;n<400;n++){
    const m={day,x:rnd(.3,.44),lean:rnd(-.1,.1),ph:rnd(6),front:day>1?rnd(.2,.32):null,lid:null,jet:null,bulge:null},V0=day>1?m.front:.0;
    if(day!==1&&Math.random()<.6||day>1)m.bulge={v:rnd(.45,.75),a:rnd(.05,.08)};
    const bv=day===3?V0+rnd(.08,.11):day===2?rnd(V0+.1,.78):rnd(.2,.8);if(day>1)m.jet=cl(bv+rnd(-.05,.05));if(m.bulge&&day!==3)m.bulge.v=bv;
    const near=(v,o=rnd(.072,.1))=>[dl(m,v)+o,v],kinds=[],c=[near(bv)];
    const free=()=>{for(let q=0;q<30;q++){const v=rnd(V0+.1,.88);if(Math.abs(v-bv)>.24)return v}return null};
    if(day===0)kinds.push('dry','far');else if(day===1)kinds.push('lid',pick(['dry','far']));else if(day===2)kinds.push(pick(['lid','calm']),pick(['cold','dry']));else kinds.push('calm','lid',pick(['cold','far']));
    let ok=true;for(const k of kinds){const v=free();if(v==null){ok=false;break}
      if(k==='dry')c.push([dl(m,v)-rnd(.13,.2),v]);else if(k==='far')c.push([dl(m,v)+rnd(.38,.46),day===3?rnd(.6,.85):v]);else if(k==='calm'){const w=cl(m.jet+(m.jet<.55?1:-1)*rnd(.36,.45),V0+.08,.9);c.push(near(w))}
      else if(k==='cold')c.push([dl(m,.12)+rnd(.14,.3),rnd(.08,Math.max(.09,V0-.09))]);else{c.push(near(v,rnd(.08,.13)));m.lid={u:c[c.length-1][0]+.06,v,a:rnd(.17,.21),b:rnd(.12,.15)}}}
    if(!ok)continue;const S=c.map(p=>at(m,p[0],p[1]));
    if(S.some(s=>s.u<.07||s.u>.93||s.v<.07||s.v>.92))continue;if(S.some((a,i)=>S.some((b,j)=>j>i&&Math.hypot((a.u-b.u)*1.25,a.v-b.v)<.21)))continue;
    if(S[0].score<.62||S.slice(1).some(s=>s.score>S[0].score*.72))continue;
    for(let i=S.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[S[i],S[j]]=[S[j],S[i]]}const hi=Math.max(...S.map(s=>s.score));S.forEach((s,i)=>{s.id='ABCD'[i];s.call=s.score===hi?'good':s.score>hi*.36?'fair':'poor'});m.S=S;m.best=S.find(s=>s.call==='good');return m}
  return null}
// ----- the map -----
function paint(){
  const c=$('fCv'),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,2),m=M;if(!w||!m)return;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.lineJoin='round';x.lineCap='round';
  const X=u=>u*w,Y=v=>v*h,on=k=>!layer||layer===k,al=k=>{x.globalAlpha=on(k)?1:.22},k=Math.min(1.25,w/330);
  // land coloured by moisture: tan where the air is dry, green where it is wet, gray-blue where it is cool
  const nx=60,ny=46,I=new ImageData(nx,ny),mixc=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=at(m,(i+.5)/nx,(j+.5)/ny);let r=mixc([214,184,140],[132,176,118],q.wet*(layer==='dry'||layer==='wet'||!layer?1:.45));if(q.cool&&q.u>dl(m,q.v))r=mixc(r,[166,190,204],.75);const n=(HS(i,j,4)-.5)*9;I.data.set([r[0]+n,r[1]+n,r[2]+n,255],(j*nx+i)*4)}
  paint.c??=document.createElement('canvas');paint.c.width=nx;paint.c.height=ny;paint.c.getContext('2d').putImageData(I,0,0);x.globalAlpha=1;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(paint.c,0,0,w,h);
  for(let i=0;i<150;i++){const a=HS(i,1,m.ph*99|0)*w,b=HS(i,2,m.ph*99|0)*h,r=5+HS(i,3)*22;x.save();x.translate(a,b);x.rotate(-.5+HS(i,4)*.5);x.scale(1,.34);const g=x.createLinearGradient(-r*.5,-r,r*.5,r);g.addColorStop(0,'rgba(255,250,230,.16)');g.addColorStop(.5,'#fff0');g.addColorStop(1,'rgba(84,66,38,.12)');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.restore()}
  x.beginPath();for(let a=w/9;a<w;a+=w/9){x.moveTo(a,0);x.lineTo(a,h)}for(let b=h/7;b<h;b+=h/7){x.moveTo(0,b);x.lineTo(w,b)}x.lineWidth=.6;x.strokeStyle='#5a4d3340';x.stroke();
  x.strokeStyle='#5f8ea6';x.lineWidth=1.3;for(const[a,b]of[[.3,.12],[.7,-.1]]){x.beginPath();for(let u=0;u<=1.01;u+=.04)x.lineTo(X(u),Y(a+b*u+.025*Math.sin(u*11+m.ph)+.012*Math.sin(u*23)));x.stroke()}
  const halo=(s,a,b,f,z=12,o='#fffdf0')=>{x.font=`800 ${z*k}px Overpass,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=3.6;x.strokeStyle=o;x.strokeText(s,a,b);x.fillStyle=f;x.fillText(s,a,b)};
  const arrow=(a,b,t,L,col,lw)=>{const c1=Math.cos(t),s1=Math.sin(t),e=[a+c1*L,b+s1*L];for(const[q,f]of[[lw+2.4,'#14191bcc'],[lw,col]]){x.lineWidth=q;x.strokeStyle=f;x.beginPath();x.moveTo(a,b);x.lineTo(...e);x.moveTo(e[0]-Math.cos(t-.55)*lw*3,e[1]-Math.sin(t-.55)*lw*3);x.lineTo(...e);x.lineTo(e[0]-Math.cos(t+.55)*lw*3,e[1]-Math.sin(t+.55)*lw*3);x.stroke()}};
  // the lid: stripes where the warm layer up high is strong
  if(m.lid){al('lid');x.save();x.beginPath();x.ellipse(X(m.lid.u),Y(m.lid.v),m.lid.a*w,m.lid.b*h,0,0,7);x.fillStyle='#d3452a2e';x.fill();x.lineWidth=2;x.setLineDash([7,4]);x.strokeStyle='#b0301a';x.stroke();x.setLineDash([]);x.clip();x.beginPath();for(let a=-h;a<w+h;a+=11*k){x.moveTo(a,0);x.lineTo(a+h,h)}x.lineWidth=2.2;x.strokeStyle='#c43a2070';x.stroke();x.restore();halo('Strong lid',X(cl(m.lid.u+.02,.16,.84)),Y(m.lid.v+m.lid.b*(m.lid.v>.72?-.66:.7)),'#8c2410',12.5)}
  if(m.front!=null){al('front');x.beginPath();const u0=dl(m,m.front);for(let u=u0;u<=1.01;u+=.03)x.lineTo(X(u),Y(fr(m,u)));x.lineWidth=3;x.strokeStyle='#c1301f';x.stroke();x.fillStyle='#c1301f';for(let u=u0+.09;u<.98;u+=.12){x.beginPath();x.arc(X(u),Y(fr(m,u)),6.5*k,Math.PI,0);x.fill()}halo('Cool air',X(.8),Y(Math.max(.07,m.front*.42)),'#34566b',12.5)}
  al('dryline');x.beginPath();const y0=m.front!=null?m.front:0;for(let v=y0;v<=1.02;v+=.02)x.lineTo(X(dl(m,v)),Y(v));x.lineWidth=3;x.strokeStyle='#8a4a1c';x.stroke();for(let v=y0+.05;v<1;v+=.085){const a=X(dl(m,v)),b=Y(v);x.beginPath();x.arc(a,b,6.3*k,-Math.PI/2,Math.PI/2);x.fillStyle='#efe1b9';x.fill();x.lineWidth=2.3;x.stroke()}
  // winds near the ground, and up high from the day the lesson starts
  x.globalAlpha=layer==='wet'||layer==='dry'||layer==='shear'||!layer?1:.22;const hot=m.S;
  for(const[u,v]of[[.1,.3],[.13,.66],[.6,.93],[.8,.64],[.64,.64],[.8,.9],[.6,.4],[.8,.4]]){if(hot.some(s=>Math.hypot((s.u-u)*1.25,s.v-v)<.12)||m.lid&&Math.hypot((u-m.lid.u)/m.lid.a,(v-m.lid.v)/m.lid.b)<.7)continue;const q=at(m,u,v);if(q.cool)continue;const dry=u<dl(m,v),str=m.jet==null?1:cl((q.shear/BASE[m.day].shear-.35)/.7);
    arrow(X(u),Y(v),dry?-.12:m.jet==null?-1.75:mix(-1.35,-2.2,str),(dry?24:21)*k,dry?'#f0a060':'#ffffff',2.6);if(m.jet!=null&&!dry){x.globalAlpha=on('shear')?1:.22;arrow(X(u)+3*k,Y(v)+5*k,mix(-1.2,-.42,str),(12+28*str)*k,'#59a8ff',3.2);x.globalAlpha=layer==='wet'||layer==='dry'||layer==='shear'||!layer?1:.22}}
  // dew points, the way a weather map shows them
  al(layer==='dry'?'dry':'wet');for(let i=0;i<9;i++){const u=.09+.39*(i%3)+(i/3|0)*.03,v=.2+.29*(i/3|0)+.05*((i*2)%3);if(hot.some(s=>Math.hypot((s.u-u)*1.25,s.v-v)<.1))continue;const q=at(m,u,v);x.beginPath();x.arc(X(u),Y(v)+9*k,2.3*k,0,7);x.fillStyle='#14191b';x.fill();halo(Math.round(q.dew)+'°',X(u),Y(v)-1,q.wet>.6?'#1c6a35':q.wet>.2?'#6a6a20':'#8c5320',12.5)}
  x.globalAlpha=1;
  // after the pick: towers go up where the air was best, and their tops stream off to the northeast
  if(anim>0){const b=m.best;for(let i=0;i<4;i++){const g=sm(i*.16,.55+i*.15,anim);if(g<=0)continue;const px=X(b.u)+[4,20,-8,26][i]*k,py=Y(b.v)+[-20,-36,6,-8][i]*k,r=[25,16,12,10][i]*k*g;const a=x.createRadialGradient(px+r*1.6,py-r*1.1,1,px+r*1.4,py-r,r*3);a.addColorStop(0,'#fffffff0');a.addColorStop(1,'#ffffff00');x.fillStyle=a;x.save();x.translate(px+r*1.3,py-r*.9);x.rotate(-.6);x.scale(1.5,.62);x.beginPath();x.arc(0,0,r*1.7,0,7);x.fillStyle='#ffffffb0';x.fill();x.restore();for(let q=0;q<7;q++){const t=q*.9;x.beginPath();x.arc(px+Math.cos(t)*r*.6,py+Math.sin(t)*r*.6,r*.55,0,7);x.fillStyle=q%2?'#ffffff':'#dfe6ea';x.fill()}}}
  const g=x.createRadialGradient(w/2,h/2,h*.5,w/2,h/2,w*.75);g.addColorStop(0,'#0000');g.addColorStop(1,'#1a120a50');x.fillStyle=g;x.fillRect(0,0,w,h)}
// ----- the clues -----
const CLUE={
  wet:['Wet air','#84b076','<b>Green is warm, wet air</b> from the Gulf. It is storm fuel. Higher numbers mean wetter air.',['moist','unstable']],
  dry:['Dry air','#d6b88c','<b>Tan is hot, dry desert air.</b> A storm that starts here has almost no fuel.',['dry']],
  dryline:['Dryline','#8a4a1c','<b>The bumpy line is the dryline.</b> Wet air gets lifted there, so storms like to start just on its wet, east side.',['dry']],
  lid:['The lid','#c4553a','<b>Red stripes: a strong lid.</b> Warm air up high holds the heat down. Under a lid this strong, storms may never start.',['cap']],
  front:['Warm front','#c1301f','<b>The red line is a warm front.</b> North of it the air is cool and calm. The corner where it meets the dryline is a favorite for storms.',['triple']],
  shear:['Wind shear','#59a8ff','<b>White is wind near the ground, blue is wind up high.</b> Long blue arrows that cross the white ones make storms turn.',['shear']]};
const clues=d=>d===0?['wet','dry','dryline']:d===1?['wet','dry','dryline','lid']:['wet','dryline','lid','front','shear'].filter(k=>k!=='lid'||M&&M.lid);
function panel(){
  const m=M,P=$('fPan'),g=Learn.mem(),fc=g.fc||[0,0];
  $('fPins').innerHTML=m.S.map(s=>`<button data-s="${s.id}" aria-pressed="${(chosen||sel)===s}" class="${(chosen||sel)===s?'on':''} ${chosen&&s===m.best?'best':''}" style="left:${s.u*100}%;top:${s.v*100}%" aria-label="Wait at ${s.id}"><i>${s.id}</i></button>`).join('');
  if(!chosen){P.innerHTML=`<h3>${sel?`You picked ${sel.id}. Tap another letter to switch.`:`Where will the best storm start? Pick ${m.S.map(s=>s.id).join(', ').replace(/, (\w)$/,' or $1')} on the map.`}</h3>${sel?`<button class="go" id="foreGo">Go with ${sel.id}</button>`:''}<div class="fchips">${clues(m.day).map(k=>`<button data-l="${k}" aria-pressed="${layer===k}"><i style="background:${CLUE[k][1]}"></i>${CLUE[k][0]}</button>`).join('')}</div><p id="fTxt">${layer?CLUE[layer][2]:m.day===0?'Tap a clue to see what it means.'+(sel?'':' Then choose your spot.'):m.day===1?'New clue today: the lid. Find a spot with fuel, a push upward, and no strong lid.':m.day===2?'New clues today: a warm front and wind shear. You want fuel, a push, and wind that changes with height.':'High risk, and it will be dark. Find where everything comes together.'}</p>${fc[0]?`<p id="fNote">Good forecasts so far: ${fc[1]} of ${fc[0]}</p>`:''}`;return}
  const s=chosen,b=BASE[m.day],q=(n,v,t)=>`<span>${n}</span><i><u style="width:${Math.round(cl(v,.06,1)*100)}%;--m:${v>.62?'#59e36a':v>.33?'#ffb300':'#ff5136'}"></u></i><em>${t}</em>`;
  const why=s.call==='good'?`Fuel, a push upward${m.lid?', no strong lid':''}${m.jet!=null?' and wind that turns storms':''}. Storms go up close to you, and soon.`:(s.wet<.4?'The air there is too dry. No fuel, no storm.':s.cool?'North of the front the air is too cool and calm.':s.lid?'The lid is too strong there. The heat stays trapped below it.':s.lift<.35?'Plenty of fuel, but nothing there pushes the air up.':'Fuel and a push, but the winds are too much alike up and down. Storms there are messy.')+` ${m.best.id} was the best spot. ${s.call==='fair'?'You are not far off, so drive over there.':'Now you have a longer drive, but there is still a storm to catch.'}`;
  P.innerHTML=`<h3>${s.call==='good'?'Good forecast!':s.call==='fair'?'Close!':'Tricky one!'}</h3><div class="fm">${q('Wet air',s.wet,Math.round(s.dew)+'° dew point')}${q('Push upward',s.lift,s.lift>.6?'strong':s.lift>.33?'some':'weak')}${m.lid||m.day>0?q('Lid',s.lid?.15:.9,s.lid?'too strong':'just right'):''}${m.jet!=null?q('Wind shear',cl((s.shear/b.shear-.3)/.75),Math.round(s.shear)+' knots'):''}</div><p class="big">${why}</p><button class="go" id="fGo">Start the chase</button>`}
function open(day){M=make(day);if(!M)return false;chosen=sel=null;layer=null;anim=0;G.on=false;G.mode='fore';$('hud').classList.remove('on');show('fore');$('fH').textContent=['Today’s forecast','Today’s forecast','Today’s forecast','Tonight’s forecast'][day];$('fSkip').style.visibility='';$('fore').scrollTop=0;panel();paint();return true}
// a tap only marks a spot: another letter switches, the same letter clears it. The answer shows once the player locks it in
function mark(id){if(chosen||!M)return;const s=M.S.find(q=>q.id===id);if(!s)return;sel=sel===s?null:s;Snd.tick2();panel();if(sel)$('foreGo').scrollIntoView({block:'nearest'})}
function choose(id){if(chosen||!M)return;const s=M.S.find(q=>q.id===id);if(!s)return;chosen=s;layer=null;anim=.01;const g=Learn.mem();g.fc=[(g.fc?.[0]||0)+1,(g.fc?.[1]||0)+(s.call==='good'?1:0)];g.skips=0;for(const k of clues(M.day))for(const q of CLUE[k][3])Learn.note(q,true);save();$('fSkip').style.visibility='hidden';s.call==='good'?Snd.win(4):Snd.tick2();panel();paint();$('fGo').scrollIntoView({block:'nearest'})}
function start(){if(G.mode!=='fore')return;const d=M.day;pending=chosen;if(!chosen){const g=Learn.mem();g.skips=(g.skips||0)+1;if(g.skips>2){g.skip=1;g.skips=0;setTimeout(()=>pop('Forecasts are off. Turn them on in the field guide.'),900)}}M=chosen&&M;begin(d)}
// ----- from a spot to a sky -----
function apply(s,day){ // s null: a plain, slightly random day
  const b=BASE[day],c=s?s.cape/b.cape:rnd(.85,1.15),w=s?s.shear/b.shear:rnd(.88,1.12),d=s?s.dew-b.dew:rnd(-2,2),call=s?s.call:null;
  // the storms are the ones that formed where the air was good, so even a poor spot meets a real storm, only later and farther off
  const c2=cl(c,.7,1.25),w2=cl(w,.7,1.2);
  Object.assign(WX,{hail:cl(.45+.55*c2,.7,1.15),tall:cl(.84+.16*c2,.92,1.08),life:cl(Math.pow(w2,.8)*(call==='good'?1.12:1),.8,1.25),wedge:cl(w2*w2*(1+cl(d,-4,4)*.06),.5,1.6),miss:call==='good'?.05:call==='poor'?.24:.16,near:call==='good'?[760,1150]:call==='poor'?[1300,1950]:null,ripe:call==='good'?[5,13]:call==='poor'?[14,26]:null,left:call==='good'?1:0});
  now={day,call,cape:Math.round((s?Math.max(s.cape,b.cape*.7):b.cape*c)/50)*50,shear:Math.round(b.shear*w2),dew:Math.round(b.dew+cl(d,-6,5))};last=call}
WX.roll=day=>{const p=pending;pending=null;apply(p,day)};
const wants=()=>{const g=Learn.mem();return!g.skip&&!!(g.chases||SAVE.hype||SAVE.career&&SAVE.career.show)}; // the very first chase starts right away
Mods.slow={...Mods.slow,fore:0};
Mods.add({pick:day=>wants()&&open(day),
  begin(){if(last==='good'){hype(300);setTimeout(()=>pop('Good forecast +300'),350);msg.q.unshift({txt:'You called it, honey. Storms are going up right where you said.',cls:'talk',d:3.8})}else if(last==='fair'||last==='poor')msg.q.unshift({txt:last==='fair'?'Close call. The good storm is a short drive away.':'The sky had other plans. Follow the arrows, there is a storm out there.',cls:'talk',d:3.8});last=null},
  tick(dt){if(G.mode==='fore'&&anim>0&&anim<1){anim=calm?1:Math.min(1,anim+dt*.75);paint()}},
  key(k,e){if(G.mode!=='fore')return false;const i='1234'.indexOf(k)>=0?+k-1:'abcd'.indexOf(k);if(!chosen&&i>=0&&k.length===1&&M.S[i])mark(M.S[i].id);else if(k==='Enter'&&sel&&!chosen&&!e.target.closest('button'))choose(sel.id);else if(k==='Escape')start();else if(k==='Enter'&&chosen&&!e.target.closest('button'))start();else return false;return true},
  init(){tap('fSkip',start);$('fPins').addEventListener('click',e=>{const b=e.target.closest('button');if(b)mark(b.dataset.s)});
    $('fPan').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='fGo')return start();if(b.id==='foreGo')return choose(sel.id);if(b.dataset.l){layer=layer===b.dataset.l?null:b.dataset.l;Snd.tick2();panel();paint()}});
    addEventListener('resize',()=>{if(G.mode==='fore')paint()});document.fonts&&document.fonts.ready.then(()=>{if(G.mode==='fore')paint()});
    setTimeout(()=>{window.dryline&&(dryline.Forecast=Forecast)},0)}});
return{make,at,open,choose,start,apply,clues,get map(){return M},get now(){return now},set pending(s){pending=s}}})();
