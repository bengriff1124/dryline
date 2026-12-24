// ===== Radar =====
const DBZ=[[5,'#0b3a2e'],[15,'#0f6b3a'],[25,'#1fa53c'],[33,'#5fd04a'],[40,'#f4e63a'],[47,'#f2b21f'],[53,'#ee7a1c'],[58,'#e0301e'],[63,'#a8122a'],[68,'#e94fd0']];
const echo={};
function echoSprite(st,vel){const key=st+vel;if(echo[key])return echo[key];const N=72,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),R0=1400;
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){const u=(a+.5)/N*2*R0-R0,v=(b+.5)/N*2*R0-R0,n=(HS(a,b,st)-.5)*9+(HS(a>>2,b>>2,st+5)-.5)*8;
    const p=u-430,q=v+330,e=Math.hypot((p*.86-q*.5)/660,(p*.5+q*.86)/400);let z=70*(1-Math.pow(e,1.35))+n*.7+4;
    if(st>0){const r=Math.hypot(u,v),t=Math.atan2(v,u);const hk=Math.abs(r-175-(t+3.1)*8);let k=t>-3.2&&t<2.9&&(t>-.2||t<-2)?58-hk*.36:0;if(t<-2||t>2.2)k=Math.max(k,57-hk*.34);const sx=Math.hypot(u+30,(v+230)*1.2);k=Math.max(k,56-sx*.16);if(st>1)k=Math.max(k,72-r*.55);z=Math.max(z,k*(st>1?1.04:.86)+n*.5)}
    if(vel){const r=Math.hypot(u,v);if(z<8)continue;const co=st>0?Math.exp(-r*r/(st>1?26000:42000)):0,s=u*.55-v*.83;const w=(s>0?1:-1)*co*1.4+.28*Math.sin((u*.6+v*.8)*.0022)+n*.012;const g=cl(Math.abs(w)*(st>1?1.1:.8)+.16);x.fillStyle=w>0?`rgb(${90+165*g|0},${34*g|0},${40*g|0})`:`rgb(${20*g|0},${80+165*g|0},${60+60*g|0})`;x.fillRect(a,b,1,1);continue}
    let col=null;for(const[t,h]of DBZ)if(z>=t)col=h;if(col){x.fillStyle=col;x.fillRect(a,b,1,1)}}
  return echo[key]={c,R:R0}}
function drawRadar(cv,range,big){
  const x=cv.getContext('2d'),N=cv.width,c=N/2,k=c/range*(big?1:.98);x.setTransform(1,0,0,1,0,0);x.fillStyle='#050d0b';x.fillRect(0,0,N,N);x.save();x.translate(c,big?c:c*1.12);x.rotate(-P0.yaw);x.scale(k,k);x.translate(-P0.x,-P0.z);
  x.imageSmoothingEnabled=false;for(const s of storms){if(!s)continue;const e=echoSprite(s.st==='tor'&&s.tor.d>.6?2:s.st==='rot'||s.st==='tor'?1:0,G.vel?1:0),r=e.R*mix(.35,1,cl(s.g));x.globalAlpha=.95*cl(s.g*1.5);x.drawImage(e.c,s.x-r,s.z-r,r*2,r*2)}x.globalAlpha=1;
  const px=1/k,I0=Math.round(P0.z/S),J0=Math.round(P0.x/S),n=Math.ceil(range*1.5/S);
  for(let q=-n;q<=n;q++)for(const ax of[0,1]){const id=(ax?J0:I0)+q;x.beginPath();for(let t=-range*1.5;t<=range*1.5;t+=105){if(ax)x.lineTo(rx(id,P0.z+t),P0.z+t);else x.lineTo(P0.x+t,rz(id,P0.x+t))}x.lineWidth=(isHi(id)?2.6:1.1)*px*(big?1.3:1);x.strokeStyle=isHi(id)?'#e8e6dacc':'#c9c6b466';x.stroke()}
  for(const s of storms){if(!s||!s.tor||s.tor.d<.5)continue;x.beginPath();const a=Math.atan2(SV.z,SV.x);for(const[d,o]of[[-260,-.9],[-260,.9],[1500,.36],[1500,-.36]])x.lineTo(s.x+Math.cos(a)*d-Math.sin(a)*Math.abs(d>0?1500:320)*o,s.z+Math.sin(a)*d+Math.cos(a)*Math.abs(d>0?1500:320)*o);x.closePath();x.lineWidth=3.4*px;x.strokeStyle='#ff3b2f';x.stroke()}
  if(route.pts.length>1){x.beginPath();x.moveTo(P0.x,P0.z);for(const p of route.pts)x.lineTo(p[0],p[1]);x.lineWidth=5*px;x.strokeStyle='#ffcf1a';x.stroke()}
  for(const s of shops){if(Math.hypot(s.x-P0.x,s.z-P0.z)>range*1.4)continue;x.save();x.translate(s.x,s.z);x.rotate(Math.PI/4+P0.yaw);x.fillStyle='#ffcf1a';const w=(big?14:9)*px;x.fillRect(-w/2,-w/2,w,w);x.strokeStyle='#121a18';x.lineWidth=2*px;x.strokeRect(-w/2,-w/2,w,w);x.restore()}
  const pt=(X,Z)=>{const dx=(X-P0.x)*k,dz=(Z-P0.z)*k,s=Math.sin(-P0.yaw),o=Math.cos(-P0.yaw);return[c+dx*o-dz*s,(big?c:c*1.12)+dx*s+dz*o]};x.restore();
  x.textAlign='center';x.textBaseline='middle';for(const s of storms){if(!s)continue;const o=s.tor||s;let[a,b]=pt(o.x,o.z);const m=big?26:22;const off=a<m||b<m||a>N-m||b>N-m;a=cl(a,m,N-m);b=cl(b,m,N-m);const tr=s.st==='tor'&&s.tor.d>.5,me=G.target===s.k;
    if(tr){x.beginPath();const w=big?15:13;x.moveTo(a-w,b-w);x.lineTo(a+w,b-w);x.lineTo(a,b+w*1.05);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=4;x.strokeStyle='#d42a1e';x.stroke()}
    else if(off||big||me){x.beginPath();x.arc(a,b,big?11:9,0,7);x.lineWidth=4;x.strokeStyle='#fff';x.stroke()}
    if(me){x.beginPath();x.arc(a,b,big?26:22,0,7);x.lineWidth=4;x.strokeStyle='#ffcf1a';x.stroke()}
    if(big){x.font='900 26px Overpass,Arial';x.lineWidth=6;x.strokeStyle='#050d0b';x.strokeText(s.id,a,b+42);x.fillStyle='#fff';x.fillText(s.id,a,b+42)}}
  const y=big?c:c*1.12;x.beginPath();x.moveTo(c,y-15);x.lineTo(c+11,y+12);x.lineTo(c,y+6);x.lineTo(c-11,y+12);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=3;x.strokeStyle='#050d0b';x.stroke();
  if(!calm){const a=(U.uT.value*1.6)%6.283,g=x.createConicGradient?x.createConicGradient(a-Math.PI/2,c,y):null;if(g){g.addColorStop(0,'#9cffc000');g.addColorStop(.86,'#9cffc000');g.addColorStop(1,'#9cffc038');x.fillStyle=g;x.fillRect(0,0,N,N)}}
}
const mi=d=>{const m=d/804.7;return m<.95?(Math.round(m*10)/10||.1)+' mi':m.toFixed(1)+' mi'}; // half-scale miles so the plains feel big
const stText=s=>s.st==='tor'?(s.tor.d<1?'Funnel dropping':s.tor.o.n):s.st==='rot'?'Rotating':s.st==='die'?'Falling apart':'Building';
