// ===== Radar: a dark road map, baked super-resolution storm echoes, and live overlays. Heading is always up. =====
// The echoes come from data/data_radar.js (tools/art/radar_bake.py). Until they decode, a soft blob stands in.
const Echo=(()=>{
  const A=window.RADAR_ART,load=l=>(l||[]).map(u=>{const i=new Image();i.src=u;return i});
  const ref=load(A&&A.ref),vel=load(A&&A.vel),R=A?A.R:1900,blob={};
  const soft=v=>blob[v]||(blob[v]=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(79,53,2,79,53,34);
    (v?['#e8221e','#7a1618','#16803000']:['#d61f1c','#f4d83c','#0c5a1e00']).forEach((h,i)=>g.addColorStop(i/2,h));x.fillStyle=g;x.fillRect(0,0,128,128);return c})());
  const DBZ=[[0,'#46747f'],[.14,'#388e80'],[.15,'#42be54'],[.29,'#14842c'],[.44,'#085c1e'],[.45,'#faec48'],[.57,'#e8b218'],[.585,'#fa9614'],[.69,'#f06010'],[.70,'#e8241c'],[.82,'#9e0a18'],[.885,'#7a0022'],[.89,'#e248ce'],[1,'#ffd6ff']];
  const VEL=[[0,'#beffe6'],[.13,'#3cebdc'],[.26,'#14d64a'],[.39,'#0a842c'],[.5,'#62605c'],[.61,'#92161a'],[.74,'#e8221e'],[.87,'#ff8c3c'],[1,'#ffe8aa']];
  return{get:(st,v)=>{const i=(v?vel:ref)[st];return{c:i&&i.complete&&i.naturalWidth?i:soft(v?1:0),R}},DBZ,VEL}})();
function echoSprite(st,vel){return Echo.get(st,vel)}

function drawRadar(cv,range,big){
  const css=cv.clientWidth||(big?340:112),dp=Math.min(devicePixelRatio||1,2),want=Math.round(css*Math.max(dp,1.5));if(cv.width!==want)cv.width=cv.height=want;
  const x=cv.getContext('2d'),N=cv.width,c=N/2,u=N/css,cy=big?c:c*1.16,k=c/range,px=u/k; // u: one CSS pixel; px: the same in metres
  const FONT='B612,Overpass,Arial,sans-serif';
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle='#12191c';x.fillRect(0,0,N,N);
  x.save();x.translate(c,cy);x.rotate(-P0.yaw);x.scale(k,k);x.translate(-P0.x,-P0.z);x.lineJoin='round';
  // map: section roads, highways and dashed county lines
  const I0=Math.round(P0.z/S),J0=Math.round(P0.x/S),far=range*(big?1.42:1.6),n=Math.ceil(far/S);
  // one path for each class of road, stretch by stretch: gaps and dead ends show as they are
  const wk=I0+','+J0+','+n+','+(G.day|0),W0=drawRadar.w??={};let ways=W0[big]&&W0[big].k===wk&&W0[big].v;if(!ways){ways=[,[],[],[],[]];W0[big]={k:wk,v:ways};for(let ax=0;ax<2;ax++)for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const k=(ax?J0:I0)+a,q=(ax?I0:J0)+b,c_=Roads.segCls(ax,k,q);if(c_)ways[c_].push(ax,k,q)}}
  const draw=l=>{for(let q=0;q<l.length;q+=3){const ax=l[q],k_=l[q+1],m=l[q+2],A=ax?cross(m,k_):cross(k_,m),B=ax?cross(m+1,k_):cross(k_,m+1);x.moveTo(A.x,A.z);for(const u of[.35,.65]){const t=ax?mix(A.z,B.z,u):mix(A.x,B.x,u);ax?x.lineTo(rx(k_,t),t):x.lineTo(t,rz(k_,t))}x.lineTo(B.x,B.z)}};
  // water under the roads
  x.fillStyle='#1d3d52';x.strokeStyle='#24506a';Roads.near(Roads.lakePts,P0.x,P0.z,far+400,(o,X,Z)=>{x.beginPath();for(let q=0;q<o.p.length;q+=2)x.lineTo(X+o.p[q]-o.x,Z+o.p[q+1]-o.z);x.closePath();x.fill()});
  x.beginPath();Roads.near(Roads.creekPts,P0.x,P0.z,far,(o,X,Z)=>{x.moveTo(X,Z);x.lineTo(X+o.x1-o.x,Z+o.z1-o.z)});x.lineWidth=(big?1.5:1.1)*px;x.stroke();
  x.fillStyle='#4a5358';Roads.near(Roads.map.towns,P0.x,P0.z,far,(o,X,Z)=>x.fillRect(X,Z,Roads.TW,Roads.TH+30));
  x.beginPath();draw(ways[1]);x.lineWidth=.7*px;x.strokeStyle='#33393a';x.stroke();x.beginPath();draw(ways[2]);x.lineWidth=.8*px;x.strokeStyle='#435056';x.stroke();
  x.beginPath();Roads.near(Roads.railPts,P0.x,P0.z,far,(o,X,Z)=>{const a=o.x1-o.x,b=o.z1-o.z,l=Math.hypot(a,b)||1,w=1.7*px;x.moveTo(X,Z);x.lineTo(X+a,Z+b);if((o.id>>1)%(big?2:3)===0){x.moveTo(X-b/l*w,Z+a/l*w);x.lineTo(X+b/l*w,Z-a/l*w)}});x.lineWidth=.8*px;x.strokeStyle='#8b8378';x.stroke();
  x.beginPath();const cl6=S*6;for(let q=Math.floor((P0.x-far)/cl6);q*cl6<P0.x+far;q++){x.moveTo(q*cl6+S/2,P0.z-far);x.lineTo(q*cl6+S/2,P0.z+far)}for(let q=Math.floor((P0.z-far)/cl6);q*cl6<P0.z+far;q++){x.moveTo(P0.x-far,q*cl6+S/2);x.lineTo(P0.x+far,q*cl6+S/2)}
  x.setLineDash([7*px,3*px,2*px,3*px]);x.lineWidth=1.1*px;x.strokeStyle='#7d8a8c';x.stroke();x.setLineDash([]);
  // echoes
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  for(const s of storms){if(!s)continue;const t=s.st==='tor',e=echoSprite(t&&s.tor.str>.3?2:t||s.st==='rot'?1:0,G.vel?1:0),r=e.R*mix(.4,1,cl(s.g));x.globalAlpha=.94*cl(s.g*1.5);x.drawImage(e.c,s.x-r,s.z-r,r*2,r*2)}
  x.globalAlpha=1;
  // highways stay readable on top of the rain
  x.beginPath();draw(ways[3]);x.lineWidth=(big?1.1:.9)*px;x.strokeStyle='#8f9a98';x.stroke();
  x.beginPath();draw(ways[4]);x.lineWidth=(big?3.2:2.8)*px;x.strokeStyle='#0b1012b0';x.stroke();x.lineWidth=(big?1.5:1.3)*px;x.strokeStyle='#d9d3c2';x.stroke();
  // range rings, one per mile
  x.lineWidth=.9*px;x.strokeStyle='#c8dcd838';const rm=ringM();for(let m=1;m*rm<range*1.3;m++){x.beginPath();x.arc(P0.x,P0.z,m*rm,0,7);x.stroke()}
  // warnings, in the colors of the weather service: red for a tornado warning, yellow for a severe storm (here: one that has begun to turn), narrow behind the storm and wide ahead of it
  for(const s of storms){if(!s)continue;const t=s.tor&&s.tor.d>.5;if(!t&&s.st!=='rot')continue;const ca=s.vx,sa=s.vz;x.beginPath();for(const[d,o]of[[-330,-250],[-330,270],[700,560],[1720,620],[1720,-520]])x.lineTo(s.x+ca*d+sa*o,s.z+sa*d-ca*o);x.closePath();
    x.lineWidth=(big?4:3.4)*px;x.strokeStyle='#080b0cc0';x.stroke();x.lineWidth=(big?2.2:1.8)*px;x.strokeStyle=t?'#ff3a2e':'#ffd21f';x.stroke()}
  // where each storm is heading, ticked in steps
  for(const s of storms){if(!s||s.g<.4||!big&&s.k!==G.target)continue;const o=s.tor||s,L=(big?1000:700)*s.v/8.5,ca=s.vx,sa=s.vz;x.beginPath();x.moveTo(o.x+ca*120,o.z+sa*120);x.lineTo(o.x+ca*L,o.z+sa*L);for(let q=1;q<3;q++){const d=L*q/3+40;x.moveTo(o.x+ca*d+sa*70,o.z+sa*d-ca*70);x.lineTo(o.x+ca*d-sa*70,o.z+sa*d+ca*70)}
    const h=L+20;x.moveTo(o.x+ca*(h-110)+sa*75,o.z+sa*(h-110)-ca*75);x.lineTo(o.x+ca*h,o.z+sa*h);x.lineTo(o.x+ca*(h-110)-sa*75,o.z+sa*(h-110)+ca*75);x.lineWidth=(big?3.6:3)*px;x.strokeStyle='#080b0ca0';x.stroke();x.lineWidth=(big?1.7:1.4)*px;x.strokeStyle='#fff';x.stroke()}
  // the way there
  if(route.pts.length>1){x.beginPath();x.moveTo(P0.x,P0.z);for(const p of route.pts)x.lineTo(p[0],p[1]);x.lineCap='round';x.lineWidth=(big?6:5)*px;x.strokeStyle='#0a0d0ed0';x.stroke();x.lineWidth=(big?3.4:3)*px;x.strokeStyle='#ffc61a';x.stroke();x.lineCap='butt'}
  for(const s of shops){if(Math.hypot(s.x-P0.x,s.z-P0.z)>range*1.4)continue;x.save();x.translate(s.x,s.z);x.rotate(Math.PI/4+P0.yaw);x.fillStyle='#ffc61a';const w=(big?7.5:5.5)*px;x.fillRect(-w/2,-w/2,w,w);x.strokeStyle='#0a0d0e';x.lineWidth=1.2*px;x.strokeRect(-w/2,-w/2,w,w);x.restore()}
  x.restore();
  const sn=Math.sin(-P0.yaw),co=Math.cos(-P0.yaw),pt=(X,Z)=>{const dx=(X-P0.x)*k,dz=(Z-P0.z)*k;return[c+dx*co-dz*sn,cy+dx*sn+dz*co]};
  // sweep
  if(!calm&&x.createConicGradient){const g=x.createConicGradient((U.uT.value*1.6)%6.283-Math.PI/2,c,cy);g.addColorStop(0,'#d8fff000');g.addColorStop(.91,'#d8fff000');g.addColorStop(.992,'#d8fff01c');g.addColorStop(.996,'#e8fff64a');g.addColorStop(1,'#d8fff000');x.fillStyle=g;x.fillRect(0,0,N,N)}
  x.textAlign='center';x.textBaseline='middle';
  const plate=(s,a,b,bg,fg,f=13)=>{x.font='700 '+f*u+'px '+FONT;const w=x.measureText(s).width+9*u,h=(f+6)*u;x.beginPath();x.roundRect?x.roundRect(a-w/2,b-h/2,w,h,3.5*u):x.rect(a-w/2,b-h/2,w,h);x.fillStyle=bg;x.fill();x.fillStyle=fg;x.fillText(s,a,b+.5*u)};
  if(big){ // highway numbers and ring distances
    let q=0;const put=storms.filter(Boolean).map(s=>pt((s.tor||s).x,(s.tor||s).z));for(let i=-n;i<=n&&q<7;i++)for(const ax of[0,1]){const id=(ax?J0:I0)+i;const t=(((id*37)%5)-2)*range*.22,at=(ax?P0.z:P0.x)+t,N_=Roads.cls(ax,id,at)>3&&Roads.name(ax,id,at);if(!N_||!N_.r)continue;const[a,b]=ax?pt(rx(id,at),at):pt(at,rz(id,at));if(a<24*u||b<24*u||a>N-24*u||b>N-62*u||Math.hypot(a-c,b-cy)<34*u||put.some(o=>Math.hypot(o[0]-a,o[1]-b)<44*u))continue;put.push([a,b]);plate(N_.r,a,b,'#e9e5d8','#14191b',11);q++}
    x.font='600 '+12*u+'px '+FONT;x.lineWidth=3*u;x.strokeStyle='#0c1113';Roads.near(Roads.map.towns,P0.x,P0.z,range*1.1,(o,X,Z)=>{const[a,b]=pt(X+140,Z+110);if(a<40*u||a>N-40*u||b<16*u||b>N-60*u)return;x.strokeText(o.n,a,b+13*u);x.fillStyle='#e6efe9';x.fillText(o.n,a,b+13*u)});
    x.font='400 '+12.5*u+'px '+FONT;x.lineWidth=3*u;x.strokeStyle='#0c1113';for(let m=1;m*rm<range*.98;m++){const s=ringT(m),a=c+m*rm*k*.7071,b=cy+m*rm*k*.7071;x.strokeText(s,a,b);x.fillStyle='#d3dedb';x.fillText(s,a,b)}}
  const tri=(a,b,w)=>{x.beginPath();x.moveTo(a-w,b-w*.85);x.lineTo(a+w,b-w*.85);x.lineTo(a,b+w);x.closePath();x.lineWidth=4*u;x.strokeStyle='#0a0d0e';x.stroke();x.lineWidth=2*u;x.strokeStyle='#fff';x.stroke();x.fillStyle='#e3251b';x.fill()};
  // storm markers and tags; storms outside the picture sit on its edge
  for(const s of storms){if(!s)continue;const o=s.tor||s;let[a,b]=pt(o.x,o.z);const m=(big?18:11)*u,off=a<m||b<m||a>N-m||b>N-m,A0=a,B0=b;a=cl(a,m,N-m);b=cl(b,m,N-m);const tr=s.st==='tor'&&s.tor.d>.5,me=G.target===s.k,w=(big?8.5:6.5)*u;
    if(off){const h=Math.atan2(B0-b,A0-a);x.save();x.translate(a,b);x.rotate(h);x.beginPath();x.moveTo(w*1.25,0);x.lineTo(-w*.7,-w);x.lineTo(-w*.7,w);x.closePath();x.fillStyle=tr?'#e3251b':me?'#ffc61a':'#e9e5d8';x.fill();x.lineWidth=1.6*u;x.strokeStyle='#0a0d0e';x.stroke();x.restore()}
    else if(tr&&!big)tri(a,b,w)
    else if((big||me)&&!tr){x.beginPath();x.arc(a,b,w*.8,0,7);x.lineWidth=4*u;x.strokeStyle='#0a0d0e';x.stroke();x.lineWidth=2*u;x.strokeStyle='#fff';x.stroke()}
    if(me&&!off){const q=(big?19:12)*u,g=q*.6;x.beginPath();for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){x.moveTo(a+i*q,b+j*g);x.lineTo(a+i*q,b+j*q);x.lineTo(a+i*g,b+j*q)}x.lineWidth=3.6*u;x.strokeStyle='#0a0d0e';x.stroke();x.lineWidth=2*u;x.strokeStyle='#ffc61a';x.stroke()}
    if(big){const X=cl(a+(tr?10*u:0),30*u,N-30*u),Y=b+(b>N-74*u||b<cy&&b>cy-52*u&&Math.abs(a-c)<46*u?-32:30)*u;plate(s.id,X,Y,me?'#ffc61a':'#0a0d0ee0',me?'#14191b':'#fff');if(tr)tri(X-27*u,Y,7*u)}}
  if(big&&Roads.real){x.font='400 '+11*u+'px '+FONT;x.textAlign='right';x.lineWidth=3*u;x.strokeStyle='#0c1113';x.strokeText('© OpenStreetMap contributors',N-7*u,N-46*u);x.fillStyle='#d3dedb';x.fillText('© OpenStreetMap contributors',N-7*u,N-46*u);x.textAlign='center'}
  Mods.run('radar',x,pt,big,u,N);
  // the rig
  x.beginPath();const w=u*(big?1.1:.95);x.moveTo(c,cy-9*w);x.lineTo(c+7*w,cy+8*w);x.lineTo(c,cy+4.5*w);x.lineTo(c-7*w,cy+8*w);x.closePath();x.lineWidth=3.4*u;x.strokeStyle='#0a0d0e';x.stroke();x.fillStyle='#fff';x.fill();
  if(big){ // colour scale
    const w=Math.min(N-32*u,218*u),h=9*u,X=(N-w)/2,Y=N-30*u,g=x.createLinearGradient(X,0,X+w,0);for(const[p,h]of G.vel?Echo.VEL:Echo.DBZ)g.addColorStop(p,h);x.fillStyle='#0a0d0ed8';x.beginPath();x.roundRect?x.roundRect(X-10*u,Y-8*u,w+20*u,h+26*u,5*u):x.rect(X-10*u,Y-8*u,w+20*u,h+26*u);x.fill();x.fillStyle=g;x.fillRect(X,Y,w,h);
    x.font='400 '+12.5*u+'px '+FONT;x.fillStyle='#e4ebe8';const L=G.vel?[['Toward radar',.19],['Away',.90]]:[['20',.15],['35',.44],['50',.70],['65 dBZ',.90]];for(const[s,p]of L)x.fillText(s,X+w*p,Y+h+9.5*u)}
}
// speed and distance in the player's units. The world is half scale, so that the plains feel big: a mile on screen is 804.7 m, a kilometer 500 m
const KM=()=>SAVE.units==='km',spdN=v=>Math.round(v*(KM()?3.6:2.237)),spdU=()=>KM()?'km/h':'mph',spd=v=>spdN(v)+' '+spdU();
const mi=d=>{const u=KM()?' km':' mi',m=d/(KM()?500:804.7);return m<.95?(Math.round(m*10)/10||.1)+u:m.toFixed(1)+u};
const ringM=()=>KM()?1000:804.7,ringT=m=>KM()?m*2+' km':m+' mi'; // the rings on the radar
// the stage of its life a storm is in, in the words the field guide uses
const stText=s=>{const t=s.tor;return s.st==='tor'?(t.d<1&&!t.down?'Funnel dropping':s.dur-s.t<14?'Roping out':t.str<.5?'Touching down':t.o.n):s.st==='rot'?(s.g<.8?'Turning':'Wall cloud'):s.st==='die'?'Fading':s.g<.45?'Young tower':'Growing tower'};
