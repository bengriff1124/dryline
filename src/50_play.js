
// ===== Cameras =====
const K={yaw:Math.PI/2,x:0,y:3,z:0,fov:74,ox:0,oy:0,zoom:.3,fr:{x:0,y:0,w:1,h:1,cx:0,cy:0},t:0,sub:null};
const portrait=()=>H>W;
function resize(){W=innerWidth;H=innerHeight;if(!R)return;DPR=Math.min(devicePixelRatio||1,K.dpr||1.75);R.setPixelRatio(DPR);R.setSize(W,H,false);cam.aspect=W/H;Post.size();
  const f=K.fr,b=$('cbar').style;if(portrait()){f.w=Math.min(W-20,(H*.48)*1.6);f.h=f.w/1.6;f.x=(W-f.w)/2;f.y=Math.max(150,H*.34-f.h/2);b.left='50%';b.right='';b.transform='translateX(-50%)';b.top=(f.y+f.h+26)+'px';b.bottom='';b.width=''}
  else{f.h=Math.min(H-28,(W-290)/1.6);f.w=f.h*1.6;f.x=Math.max(16,(W-270-f.w)/2);f.y=(H-f.h)/2;b.left='';b.right='16px';b.transform='';b.top='';b.bottom='20px';b.width='230px'}
  f.cx=f.x+f.w/2;f.cy=f.y+f.h/2;Object.assign($('fr').style,{left:f.x+'px',top:f.y+'px',width:f.w+'px',height:f.h+'px'});if(G.mode==='pause'&&rig)render()}
const zoomFov=z=>{const a=portrait()?108:84,b=portrait()?13:6;return a*Math.pow(b/a,z)}, fovZoom=f=>{const a=portrait()?108:84,b=portrait()?13:6;return cl(Math.log(f/a)/Math.log(b/a))};
function subject(){ // what the lens should swing to
  let b=null;for(const s of storms){if(!s||s.g<.3)continue;const t=s.tor,D=Math.hypot((t||s).x-P0.x,(t||s).z-P0.z),v=D-(t&&t.d>.35?2600:s.st==='rot'?900:0)-(s.k===G.target?250:0);if(!b||v<b.v)b={v,s,D}}return b&&b.s}
function subjPoint(s,o){const t=s.tor;if(t&&t.d>.35)return o.set(mix(t.x,s.x,.5),hgt(t.x,t.z)+CLOUD*.5,mix(t.z,s.z,.5));const D=Math.hypot(s.x-P0.x,s.z-P0.z);return s.st==='rot'&&D<1300?o.set(s.x,300,s.z):o.set(s.x+120*s.g,620,s.z-90*s.g)}
function subjFill(s){const t=s.tor,D=Math.hypot(s.x-P0.x,s.z-P0.z);return t&&t.d>.35?[CLOUD,D]:s.st==='rot'&&D<1300?[640,D]:[1300,D]}
function openCam(){if(G.mode!=='drive'||P0.air>0)return;G.mode='cam';K.ox=K.oy=0;K.sub=subject();inp.boost=inp.drift=inp.l=inp.r=0;inp.ana=0;padDot(0);
  if(K.sub){const[h,D]=subjFill(K.sub),a=2*Math.atan(h/2/D),want=a/.6;K.zoom=fovZoom(cl(2*Math.atan(Math.tan(Math.min(want,2.4)/2)/(K.fr.h/H))*57.3,8,108))}else K.zoom=.2;$('zoom').value=K.zoom*100;
  $('cam').classList.add('on');$('hud').classList.remove('on');rig.visible=false;Snd.tick2()}
function closeCam(){G.mode='drive';$('cam').classList.remove('on');$('hud').classList.add('on');rig.visible=true}
const _cp=V(),_cq=new T.Quaternion();
// smooth hand-held wobble instead of random jumps; s picks an independent track
const wob=(t,s)=>Math.sin(t*2.1+s)*.45+Math.sin(t*5.3+s*2.3)*.3+Math.sin(t*13.1+s*4.1)*.17+Math.sin(t*29+s*7.7)*.08;
function setCam(dt){
  _cp.copy(cam.position);_cq.copy(cam.quaternion);
  const k=P0,fx=Math.sin(k.yaw),fz=-Math.cos(k.yaw),pt=portrait();
  if(G.mode==='cam'||G.mode==='air'){
    const ex=k.x,ez=k.z,ey=k.y+2.7;cam.position.set(ex,ey,ez);cam.fov=zoomFov(K.zoom);let a=k.yaw,p=.05;
    if(K.sub&&storms[K.sub.k]===K.sub){subjPoint(K.sub,_v);a=Math.atan2(_v.x-ex,-(_v.z-ez));p=Math.atan2(_v.y-ey,Math.hypot(_v.x-ex,_v.z-ez))}
    const th=Math.tan(cam.fov/114.6);a+=K.ox;p=cl(p+K.oy,-.5,1.25)-Math.atan((H/2-K.fr.cy)/(H/2)*th);const sh=calm?0:.0012+cl(1-(k.near||999)/260)*.005;cam.rotation.set(p+wob(K.t,1)*sh,-a+wob(K.t*.9,5)*sh,wob(K.t*.7,3)*sh*.8,'YXZ')}
  else if(G.mode==='title'||G.mode==='days'){const t=calm?0:Math.sin(K.t*.18)*.05;const a=k.yaw+t,sx=Math.sin(a),sz=-Math.cos(a);cam.fov=pt?72:46;cam.position.set(k.x-sx*9-sz*3.2,k.y+1.7,k.z-sz*9+sx*3.2);cam.position.y=Math.max(cam.position.y,hgt(cam.position.x,cam.position.z)+.9);cam.rotation.set(pt?.03:.1,-(k.yaw-(pt?.30:.17)+t*.5),0,'YXZ')}
  else if(G.mode==='crew'){const a=-.62+(calm?0:Math.sin(K.t*.3)*.3),rr=pt?10.5:8.6;cam.fov=pt?70:42;cam.position.set(k.x+Math.sin(a)*rr,k.y+2.3,k.z+Math.cos(a)*rr);const L=Math.atan2(k.x-cam.position.x+(pt?0:3.1),-(k.z-cam.position.z));cam.rotation.set(pt?-.3:-.2,-L,0,'YXZ')}
  else{ // chase view: low and close behind the rig, wider as it speeds up
    const sp=Math.abs(k.sp),v=cl(sp/85),air=k.air>0,big=crew().id==='skillet'||crew().id==='kingfisher';
    const ta=air?K.yaw+dt*.8:k.yaw+cl(Math.atan2(k.slip||0,Math.max(sp,8)),-.5,.5)*.45;K.yaw+=angd(K.yaw,ta)*(1-Math.exp(-dt*(air?3:5.2)));
    const bx=Math.sin(K.yaw),bz=-Math.cos(K.yaw),d=(pt?9.5:8.5)+(big?1:0)-v*.7+(k.boosting?.9:0)+(air?16:0),h=(pt?3.3:2.5)+(big?.65:0)-v*.25;
    K.d=mix(K.d||d,d,1-Math.exp(-dt*3.2));const X=k.x-bx*K.d,Z=k.z-bz*K.d,Y=Math.max((air?k.y*.6+hgt(X,Z)*.4:k.y)+h,hgt(X,Z)+1.3);
    K.y=mix(K.y,Y,1-Math.exp(-dt*9));if(Math.abs(K.y-Y)>6)K.y=Y;
    k.shake=Math.max(0,(k.shake||0)-dt*2.2);const q=K.t,s=calm?0:(k.shake||0)*.4+cl(1-(k.near||999)/320)*.17+(k.boosting?.045:0)+v*v*.022+(k.hail||0)*.05+(k.road&&!k.road.onAny?.05*cl(sp/25):0)+.006;
    cam.position.set(X+wob(q*2.2,1)*s,K.y+wob(q*2.7,4)*s*.8,Z+wob(q*2.2,7)*s);
    const f=(pt?70:52)+v*v*9+(k.boosting&&!calm?10:0);K.fov=mix(K.fov,f,1-Math.exp(-dt*(k.boosting?5:3)));cam.fov=K.fov;
    // look a little ahead of the rig, and with the land when it rises or falls
    const ax=k.x+bx*13,az=k.z+bz*13,ly=(air?k.y:mix(k.y,hgt(ax,az),.55))+(pt?2.25:2.7);
    cam.rotation.set(Math.atan2(ly-K.y,Math.hypot(ax-X,az-Z))+(air?.1:0)+wob(q*1.7,2)*s*.05,-Math.atan2(ax-X,-(az-Z))+wob(q*1.5,9)*s*.05,(calm?0:-k.steer*cl(sp/50)*.035)+wob(q*1.3,6)*s*.06,'YXZ')}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  // how the camera moved in this step, seen from where it was: drives the motion blur
  {const w=Post.view;w.dt=Math.max(dt,.001);_cq.invert();w.p.copy(cam.position).sub(_cp);if(w.p.lengthSq()>400)w.p.set(0,0,0);w.p.applyQuaternion(_cq);w.q.copy(_cq).multiply(cam.quaternion)}
}

// ===== Photos =====
function project(x,y,z){_v.set(x,y,z).project(cam);if(_v.z>1)return null;const f=K.fr;return[((_v.x+1)/2*W-f.cx)/(f.w/2),((1-_v.y)/2*H-f.cy)/(f.h/2)]}
function evalShot(){
  let b=null;const q3=(A,B,lo)=>{if(!A||!B)return null;const fill=Math.abs(A[1]-B[1])/2,x=(A[0]+B[0])/2,y=(A[1]+B[1])/2;if(Math.abs(x)>1||Math.abs(y)>1.25)return null;const fit=fill<lo?fill/lo:fill<1.15?1:Math.max(.5,1-(fill-1.15)*.7),cen=cl(1-Math.max(0,Math.abs(x)-.36)*1.1-Math.max(0,Math.abs(y)-.3)*.9);return{q:cl(fit*cen),fill,full:Math.abs(A[1])<1.03&&Math.abs(B[1])<1.06&&Math.abs(A[0])<1&&Math.abs(B[0])<1.1}};
  const add=o=>{if(o&&(!b||o.pts>b.pts))b=o};
  for(const s of storms){if(!s||s.g<.35)continue;const t=s.tor,D=Math.hypot((t||s).x-P0.x,(t||s).z-P0.z),px=1+1.5*cl((1000-D)/760);
    if(t&&t.d>.35){const r=q3(project(t.x,hgt(t.x,t.z)+CLOUD*(1-t.d),t.z),project(s.x,CLOUD,s.z),.62);if(r&&D<3400)add(Object.assign(r,{k:'tor',s,D,n:t.d<1?'Funnel cloud':t.o.n,pts:(t.d<1?300:400)*(.15+.85*r.q)*px*(r.full?1.15:1)}))}
    else if(s.st==='rot'&&D<1700){const r=q3(project(s.x,10,s.z),project(s.x,620,s.z),.6);if(r)add(Object.assign(r,{k:'wall',s,D,n:'Wall cloud',pts:250*(.15+.85*r.q)*Math.min(px,1.8)}))}
    if(D>650){const r=q3(project(s.x,0,s.z),project(s.x+300*s.g,1250*s.g+60,s.z-220*s.g),.58);if(r)add(Object.assign(r,{k:'wide',s,D,n:'Storm structure',pts:215*(.15+.85*r.q)*(.6+.5*s.g)}))}}
  const tags=[],o={k:'none',n:'No storm in the frame',pts:15,q:0,D:0};b=b||((P0.hail||0)>.15?{k:'hail',n:'Hail core',pts:210,q:.7,D:0}:o);b.tags=tags;
  if(b.k==='none'){return b}
  for(const l of bolts){if(l.t<=0)continue;const p=project(l.x,120,l.z);if(p&&Math.abs(p[0])<1&&Math.abs(p[1])<1.6){b.bolt=1;b.pts+=300;tags.push('Lightning +300');break}}
  let mk=null;for(const m of marks){const D=Math.hypot(m.x-P0.x,m.z-P0.z);if(D>520||D<12)continue;const p=project(m.x,hgt(m.x,m.z)+m.h*.5,m.z);if(p&&Math.abs(p[0])<.92&&Math.abs(p[1])<.95&&(!mk||D<mk.D))mk={D,m}}
  if(mk&&b.k!=='hail'){b.mark=mk.m.t;b.pts+=180;tags.push(mk.m.t[0].toUpperCase()+mk.m.t.slice(1)+' +180')}
  if((P0.hail||0)>.15&&b.k!=='hail'){b.hail=1;b.pts+=200;tags.push('In the hail +200')}
  return b}
const starN=p=>p<170?1:p<310?2:p<500?3:p<830?4:5;
function snap(){
  if(G.mode!=='cam')return;const e=evalShot();render();const f=K.fr,c=$('ph'),x=c.getContext('2d'),v=R.domElement,sx=v.width/W,sy=v.height/H;x.drawImage(v,f.x*sx,f.y*sy,f.w*sx,f.h*sy,0,0,c.width,c.height);
  Snd.shut();$('fl').className='';void $('fl').offsetWidth;if(!calm)$('fl').className='on';
  let n=starN(e.pts),pts=e.pts*crew().lens,line,tags=[e.n,...e.tags];
  if(e.k==='none'){n=0;pts=0;line=lineOf('none');G.streak=0;Snd.bad();tags=['No storm']}
  else{let again=0;if(e.s){const key=e.k,h=e.s.shots[key]||(e.s.shots[key]={n:0,D:1e9});let m=h.n;if(e.D<h.D*.72)m=Math.max(0,m-1);pts*=[1,.7,.45,.3][Math.min(m,3)];again=m>1;h.n++;h.D=Math.min(h.D,e.D);
      const t=e.s.tor;if(e.k==='tor'&&t&&t.first>0&&t.down){t.first=0;pts*=1.5;tags.push('First on scene x1.5')}}
    if(crew().lens>1)tags.push('Long lens +25%');
    if(n>=3){G.streak=G.streakT>0?G.streak+1:1;G.streakT=70;if(G.streak>1){const m=1+.25*Math.min(G.streak-1,4);pts*=m;tags.push('Streak x'+m)}}else G.streak=0;
    const a=G.ask&&G.ask.k,ok=a==='tor'?e.k==='tor'&&e.full&&e.s.tor.d>=1:a==='wide'?e.k==='wide'&&e.q>.5:a==='bolt'?e.bolt:a==='mark'?e.k==='tor'&&e.mark:a==='close'?e.k==='tor'&&e.D<402:a==='hail'?(P0.hail||0)>.15:a==='wall'?e.k==='wall'||e.k==='tor'&&e.s.tor.d<1:false;
    if(ok){pts+=G.ask.b;tags.push('Dot’s request +'+G.ask.b);newAsk()}
    line=again?lineOf('again'):lineOf('s'+n);Snd.win(n);P0.b=Math.min(1,P0.b+.35)}
  pts=Math.round(pts/5)*5;hype(pts);if(n){const cp=document.createElement('canvas');cp.width=480;cp.height=300;cp.getContext('2d').drawImage(c,0,0,480,300);G.shots.push({c:cp,n,pts,t:e.n})}
  $('phS').innerHTML=stars(n);$('phH').textContent='+'+pts+' hype';$('phT').innerHTML=tags.map(t=>`<li>${t}</li>`).join('');$('phF').innerHTML=DOT;$('phL').textContent=line;
  $('air').classList.add('on');G.mode='air';K.air=performance.now()}
function endAir(now){if(G.mode!=='air'||now!==true&&performance.now()-K.air<450)return;$('air').classList.remove('on');G.mode='cam';closeCam();msg.t=0}

// ===== Frame =====
function render(){
  const e=cam.position,k=P0,sn=Math.sin(k.yaw),cs=-Math.cos(k.yaw),wet=K.rain||0,L=RIGS[crew().id].ax[0]+1;
  U.uEye.value.copy(e);sky.position.copy(e);U.uCar.value.set(k.x,k.z,sn,cs);U.uWet.value=wet;
  // lamps of the rig, for the road, props, rain and dust
  const gp=k.gp||0,brake=inp.drift&&G.mode==='drive'?1:.4;U.uLmp.value.set(k.x+sn*(L-.1),k.y+.95+gp*L,k.z+cs*(L-.1));U.uLmD.value.set(sn*Math.cos(gp),Math.sin(gp)-.012,cs*Math.cos(gp)).normalize();
  U.uTail.value.set(k.x-sn*(L+.35),rig&&rig.visible?k.y+.95:-99,k.z-cs*(L+.35),rig&&rig.visible?brake*(.12+.75*U.uNight.value):0);
  // dust drawn in around each tornado, and what sunlit dust looks like from here
  for(let i=0;i<3;i++){const t=storms[i]&&storms[i].tor,w=U.uTw.value[i];if(t&&t.str>.01)w.set(t.x,t.z,t.str*.6,(t.o.f[0]+9)*2.2+55);else w.z=0}
  const F=U.uSun.value,look=cl(-(F.x*Math.sin(-cam.rotation.y)*-1+F.z*-Math.cos(cam.rotation.y))*.5+.5),u=U.uSkyUp.value,c=U.uSunC.value,d=U.uDust.value;
  {const g=.16+.3*look*look,m=(d.r+d.g+d.b)*.13+.03,f=(d,u,c)=>(d*.6+m)*(u*1.1+c*g);U.uDustL.value.setRGB(f(d.r,u.r,c.r),f(d.g,u.g,c.g),f(d.b,u.b,c.b))}
  weather();drawStorms();if(G.on)drawRoute();else chev.count=0;poseRig();Post.render()}
let hudT=0,rT=0,qT=0,pT=0;
const NAV={s:'M24 44V10M11 22 24 8l13 14',l:'M36 44V25q0-9-9-9H11M21 4 9 16l12 12',r:'M12 44V25q0-9 9-9h16M27 4l12 12-12 12',u:'M37 44V19q0-11-12-11T13 19v17M2 26l11 12 11-12'};
function hud(dt){
  $('spdN').textContent=Math.round(Math.abs(P0.sp)*2.237);$('bBoost').style.setProperty('--b',P0.b.toFixed(3));$('vig').style.opacity=P0.boosting&&!calm?.7:0;
  hudT-=dt;if(hudT<0){hudT=.12;$('hyp').textContent=G.hype.toLocaleString('en-US');$('hypL').textContent=G.streak>1&&G.streakT>0?'hype, streak '+G.streak:'hype';const g=DAYS[G.day].goal;$('goal').firstElementChild.style.width=cl(G.hype/g[2])*100+'%';
    const l=Math.max(0,G.len-G.t);$('clk').textContent=(l/60|0)+':'+String(l%60|0).padStart(2,'0')+' of light';const u=$('rig').querySelector('u');u.style.width=cl(P0.hp)*100+'%';u.style.background=P0.hp<.35?'#ff5a45':P0.hp<.65?'#ffcf1a':'#7fd05a';
    const s=storms[G.target],tn=route.turn;if(s){const o=s.tor||s,D=Math.hypot(o.x-P0.x,o.z-P0.z);if(tn){$('navA').setAttribute('d',NAV[tn.k]);$('navA').parentNode.style.transform='';$('navD').textContent=tn.k==='u'?'Turn back':mi(tn.d);$('navT').textContent=s.id+', '+mi(D)}
      else{$('navA').setAttribute('d',NAV.s);$('navA').parentNode.style.transform=`rotate(${angd(P0.yaw,Math.atan2(o.x-P0.x,-(o.z-P0.z)))*57.3}deg)`;$('navD').textContent=mi(D);$('navT').textContent=s.id+(s.st==='tor'?' tornado':s.st==='rot'?' rotating':' storm')}}
    let hot=false;for(const q of storms){if(!q)continue;const t=q.tor,D=Math.hypot((t||q).x-P0.x,(t||q).z-P0.z);if(t&&t.d>.5&&D<1000||q.st==='rot'&&D<620)hot=true}$('bCam').classList.toggle('hot',hot)}
  rT-=dt;if(rT<0){rT=.1;drawRadar($('mini'),crew().id==='kingfisher'?2700:2000,false)}
}
function step(dt){ // dt is real time
  K.t+=dt;const slow={cam:.13,air:.03,radar:.05,pause:0,end:.15}[G.mode]??1;const d=dt*slow;U.uT.value+=G.on?d:dt;
  for(const b of bolts)if(b.t>0){b.t-=d+(G.on?0:0);if(!G.on)b.t-=dt;b.m.material.opacity=cl(b.t/b.life*1.6)*(calm?1:.65+.35*Math.sin(b.t*70));if(b.t<=0)b.m.visible=false}
  U.uFl.value.w*=Math.exp(-(G.on?d:dt)*5);
  if(G.on&&d>0){
    G.t+=d;G.streakT-=d;for(let n=Math.max(1,Math.ceil(d/.022)),i=0;i<n;i++)stepCar(d/n);if(P0.tow){P0.tow=0;toRoad()}
    for(const s of[...storms])if(s)stepStorm(s,d,P0.x,P0.z);stepTraffic(d);stepParts(d);
    if(Math.hypot(P0.x-built.x,P0.z-built.z)>150)populate(P0.x,P0.z);spinners(d);
    pT-=d;if(pT<0){pT=.25;plan()}stepMsg(G.mode==='drive'?dt:d);
    if(G.len-G.t<60&&!G.late){G.late=1;say(lineOf('late'),'warn')}
    if(G.t>=G.len&&G.mode==='drive'&&P0.air<=0)finish()
  }else if(!G.on){spinners(dt);stepParts(dt);K.zap=(K.zap??2)-dt;if(K.zap<0){K.zap=rnd(3,7);const s=storms[0];if(s)strike(s.x+rnd(120,620),s.z-rnd(60,420),true)}}
  let core=0;if(G.on)core=P0.core||0;K.rain=mix(K.rain||0,cl(core*1.15),1-Math.exp(-dt*3));
  setCam(dt);
  if(G.mode==='drive')hud(dt);
  if(G.mode==='cam'){qT-=dt;if(qT<0){qT=.09;const e=evalShot(),n=starN(e.pts);$('q').style.width=(e.k==='none'?4:cl(e.pts/900)*100)+'%';$('qT').textContent=e.k==='none'?'No storm':['Weak','Weak','Okay','Good','Great','Wow'][n];$('subj').textContent=e.n+(e.D?', '+mi(e.D):'');$('hint').textContent=e.k==='none'?'Drag to find the storm':e.fill<.5?'Zoom in a little':e.fill>1.3?'Zoom out a little':e.q<.8?'Center it':'Hold it there'}}
  if(G.mode==='air'&&performance.now()-K.air>3600)endAir()
  if(G.mode==='radar'){rT-=dt;if(rT<0){rT=.12;drawRadar($('big'),crew().id==='kingfisher'?4600:3500,true);cells()}}
  let roar=0,sir=0;if(G.on)for(const s of storms){const t=s&&s.tor;if(!t||t.str<.1)continue;const D=Math.hypot(t.x-P0.x,t.z-P0.z);roar=Math.max(roar,Math.pow(cl(1-D/1100),2)*t.str);sir=Math.max(sir,cl(1-D/1900)*t.str)}
  Snd.tick({sp:P0.sp,boost:P0.boosting,roar,rain:K.rain,siren:sir,menu:!G.on||G.mode==='pause'||G.mode==='end'});
}

// ===== Screens =====
const show=id=>{for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id)};
function poster(q){ // the scene behind the menus; q puts the storm behind the parked rig
  const d=Math.min(DAYS.length-1,0);place(d);P0.sp=0;const s=newStorm(0,P0.x+760,P0.z-150,'tor',30);s.dur=1e9;touch(s,1,1e9);Object.assign(s.tor,{d:1,str:1,x:P0.x+715,z:P0.z-150,down:true});if(q){s.x=P0.x+430;s.z=P0.z-600;s.tor.x=s.x-30;s.tor.z=s.z+20}s.t=40;s.g=1;setRig()}
function title(){G.on=false;G.mode='title';show('title');$('hud').classList.remove('on');$('cam').classList.remove('on');$('rank').textContent=SAVE.hype?`${rankOf(SAVE.hype)}, ${SAVE.hype.toLocaleString('en-US')} career hype`:'Pick a chaser, race to the storm, get the shot';$('bStart').textContent='Start chasing'}
function crewCard(){const c=crew();$('crewCard').innerHTML=`<div class="who">${c.pic}<div><h3>${c.name}</h3><p>Drives the ${c.rig}. “${c.hi}”</p></div></div><div class="stats">${['Speed','Handling','Armor','Camera'].map((n,i)=>`<span>${n}</span><i><u style="width:${c.st[i]*100}%"></u></i>`).join('')}</div><p style="margin-top:10px;font-weight:700">${c.perk}</p>`}
function goCrew(){Snd.init();poster(1);G.on=false;G.mode='crew';show('crew');$('hud').classList.remove('on');crewCard()}
function turn(n){G.crew=(G.crew+n+CREW.length)%CREW.length;setRig();crewCard();Snd.tick2();save()}
const open_=i=>i===0||(SAVE.best[i-1]&&SAVE.best[i-1].s>0);
function goDays(){G.mode='days';show('days');$('dayList').innerHTML=DAYS.map((d,i)=>{const o=open_(i),b=SAVE.best[i];return`<button class="sign day" data-d="${i}" ${o?'':'disabled'}><em style="background:${o?d.col:'#9aa39f'}">${d.n}/5</em><span><strong>${d.name}</strong>${o?d.risk+(b?', best '+b.h.toLocaleString('en-US'):''):'Earn a star on the day before'}</span><span class="stars">${stars(b?b.s:0,3)}</span></button>`}).join('')}
function begin(day){
  Snd.init();G.runs=(G.runs||0)+1;place(day);setRig();Object.assign(G,{on:true,mode:'drive',t:0,hype:0,streak:0,streakT:0,ask:null,askN:0,shots:[],target:0,userTarget:false,late:0});msg={t:0,q:[]};
  const n=DAYS[day].storms;const a=newStorm(0,P0.x+rnd(1050,1250),P0.z-rnd(420,620),'rot',0);a.dur=17;if(n>1){newStorm(1,P0.x+rnd(1700,2200),P0.z+rnd(900,1300),'build')}if(n>2)newStorm(2,P0.x-rnd(200,900),P0.z-rnd(1700,2100),'rot');
  K.yaw=P0.yaw;K.fov=74;K.rain=0;newAsk();$('pop').className='';say(lineOf('start'),'talk',3.2);if(!SAVE.tips){SAVE.tips=1;msg.q.push({txt:'The rig drives itself down the road. Slide your left thumb to turn.',cls:'talk',d:4.6},{txt:'Follow the yellow arrows. When the camera button pulses, tap it.',cls:'talk',d:4.6},{txt:'Tap the radar any time to pick a different storm.',cls:'talk',d:4})}P0.vx=Math.sin(P0.yaw)*12;P0.vz=-Math.cos(P0.yaw)*12;show('');$('air').classList.remove('on');$('cam').classList.remove('on');$('hud').classList.add('on');rig.visible=true;P0.road=null;plan();save()}
function finish(){
  G.mode='end';const g=DAYS[G.day].goal,n=g.filter(v=>G.hype>=v).length,b=SAVE.best[G.day],r0=rankOf(SAVE.hype);SAVE.hype+=G.hype;if(!b||G.hype>b.h)SAVE.best[G.day]={h:G.hype,s:Math.max(n,b?b.s:0)};save();const r1=rankOf(SAVE.hype);
  $('hud').classList.remove('on');$('endH').textContent=r1!==r0?'New rank: '+r1:['Tough day out there','Dot liked that','Dot loved that','Dot can’t stop talking about it'][n];$('endN').textContent=G.hype.toLocaleString('en-US');$('endS').innerHTML=stars(n,3);$('endF').innerHTML=DOT;
  $('endL').textContent=!G.shots.length?'No photos? Tap the yellow camera when it pulses, honey. That’s the job.':n===0?`${(g[0]-G.hype).toLocaleString('en-US')} more hype earns a star. Get closer and fill the frame.`:n<3?`Great show. ${g[n].toLocaleString('en-US')} hype gets you the next star.`:'Best show we have ever done. I mean that.';
  const L=[...G.shots].sort((a,b)=>b.pts-a.pts).slice(0,10);$('reel').style.display=L.length?'':'none';$('rP').style.display=$('rN').style.display=L.length>1?'':'none';$('reel').replaceChildren(...L.map(s=>{const f=document.createElement('figure'),c=document.createElement('figcaption');c.innerHTML=`<span>${s.t}</span><span>+${s.pts.toLocaleString('en-US')}</span>`;f.append(s.c,c);return f}));$('reel').scrollLeft=0;
  const nx=G.day+1<DAYS.length&&open_(G.day+1);$('bAgain').textContent=nx&&n?'Next day':'Chase again';G.next=nx&&n?G.day+1:G.day;show('end');Snd.win(n+2)}
let cellKey='';
function cells(){const l=storms.filter(Boolean).map(s=>({s,D:Math.hypot(s.x-P0.x,s.z-P0.z)})).sort((a,b)=>a.D-b.D),k=l.map(o=>o.s.id+stText(o.s)+mi(o.D)).join()+G.target;if(k===cellKey)return;cellKey=k;$('cells').innerHTML=l.map(({s,D})=>`<button class="sign" data-k="${s.k}" aria-pressed="${G.target===s.k}"><em>${s.id[0]}</em><span>${s.id}: ${stText(s)}</span><span>${mi(D)}</span></button>`).join('')}
function openRadar(){if(G.mode!=='drive')return;G.mode='radar';cellKey='';show('radar');cells();rT=0;Snd.tick2()}
function closeRadar(){if(G.mode!=='radar')return;G.mode='drive';show('');plan()}
function park(on){if(on){if(G.mode!=='drive')return;G.mode='pause';$('bSnd').textContent='Sound: '+(G.snd?'on':'off');$('bMus').textContent='Music: '+(G.mus?'on':'off');show('pause')}else if(G.mode==='pause'){G.mode='drive';show('');Snd.init()}}

// ===== Controls =====
const tap=(id,f)=>$(id).addEventListener('click',f);
const padDot=v=>{$('pad').lastElementChild.style.transform=`translateX(${v*52}px)`};
if(!noGL){
  tap('bStart',goCrew);tap('bBack1',()=>{poster();title()});tap('bBack2',goCrew);tap('bPrev',()=>turn(-1));tap('bNext',()=>turn(1));tap('bPick',()=>{save();goDays()});
  $('dayList').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)begin(+b.dataset.d)});
  tap('bRadar',openRadar);tap('bRX',closeRadar);tap('mRef',()=>vel(false));tap('mVel',()=>vel(true));const vel=v=>{G.vel=v;$('mRef').setAttribute('aria-pressed',!v);$('mVel').setAttribute('aria-pressed',v);rT=0};
  $('cells').addEventListener('click',e=>{const b=e.target.closest('button');if(b){G.target=+b.dataset.k;G.userTarget=true;G.tcy=storms[G.target].cy;Snd.tick2();plan();rT=0}});
  tap('bPause',()=>park(true));tap('bRes',()=>park(false));tap('bSnd',()=>{G.snd=!G.snd;save();$('bSnd').textContent='Sound: '+(G.snd?'on':'off')});tap('bMus',()=>{G.mus=!G.mus;save();$('bMus').textContent='Music: '+(G.mus?'on':'off')});tap('bQuit',goCrew);
  tap('bAgain',()=>begin(G.next));tap('bCrew',goCrew);const rl=n=>$('reel').scrollBy({left:n*$('reel').clientWidth*.6,behavior:calm?'auto':'smooth'});tap('rP',()=>rl(-1));tap('rN',()=>rl(1));
  $('air').addEventListener('pointerdown',endAir);tap('bCamX',closeCam);
  $('shut').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();snap()});$('shut').addEventListener('keydown',e=>{if(e.key==='Enter')snap()});
  $('bCam').addEventListener('pointerdown',e=>{e.preventDefault();openCam()});
  const hold=(id,k)=>{const b=$(id),up=()=>{inp[k]=0;b.classList.remove('dn')};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);inp[k]=1;b.classList.add('dn')});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,up)};hold('bDrift','drift');hold('bBoost','boost');
  const pad=$('pad');let pid=null;const pm=e=>{const r=pad.getBoundingClientRect(),v=cl((e.clientX-r.left-r.width/2)/(r.width*.3),-1,1);inp.ana=Math.abs(v)<.1?0:v;padDot(v);pad.setAttribute('aria-valuenow',v.toFixed(1))};
  pad.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;pad.setPointerCapture(pid);pm(e)});pad.addEventListener('pointermove',e=>{if(e.pointerId===pid)pm(e)});for(const n of['pointerup','pointercancel'])pad.addEventListener(n,e=>{if(e.pointerId===pid){pid=null;inp.ana=0;padDot(0)}});
  // viewfinder: drag to aim, pinch or slide to zoom
  const pts=new Map(),cv=$('cam');let pd=0;cv.addEventListener('pointerdown',e=>{if(e.target.closest('button,input'))return;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);pd=0});
  cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;if(pts.size===1){const s=cam.fov/57.3/H;K.ox=cl(K.ox-(e.clientX-p[0])*s,-3.1,3.1);K.oy=cl(K.oy+(e.clientY-p[1])*s,-.8,.8)}p[0]=e.clientX;p[1]=e.clientY;if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)setZoom(K.zoom+(d-pd)*.0032);pd=d}});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{pts.delete(e.pointerId);pd=0});const setZoom=z=>{K.zoom=cl(z);$('zoom').value=K.zoom*100};$('zoom').addEventListener('input',e=>{K.zoom=e.target.value/100});cv.addEventListener('wheel',e=>{e.preventDefault();setZoom(K.zoom-e.deltaY*.0007)},{passive:false});
  const KEY={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',' ':'drift',ArrowDown:'drift',s:'drift',Shift:'boost',ArrowUp:'boost',w:'boost'};
  addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key,m=G.mode;if(m==='drive'){if(KEY[k]){inp[KEY[k]]=1;e.preventDefault()}else if(e.repeat)return;else if(k==='c')openCam();else if(k==='r')openRadar();else if(k==='p'||k==='Escape')park(true)}
    else if(m==='cam'){const s=cam.fov/57.3*.05;if(k==='ArrowLeft')K.ox-=s;else if(k==='ArrowRight')K.ox+=s;else if(k==='ArrowUp')K.oy+=s;else if(k==='ArrowDown')K.oy-=s;else if(k==='+'||k==='=')setZoom(K.zoom+.05);else if(k==='-')setZoom(K.zoom-.05);else if((k===' '||k==='c')&&!e.repeat){e.preventDefault();snap()}else if(k==='Escape')closeCam()}
    else if(m==='air'&&!e.repeat)endAir();else if(m==='radar'&&(k==='r'||k==='Escape'))closeRadar();else if(m==='pause'&&(k==='p'||k==='Escape'))park(false);else if(m==='crew'){if(k==='ArrowLeft')turn(-1);if(k==='ArrowRight')turn(1)}});
  addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(KEY[k])inp[KEY[k]]=0});
  addEventListener('blur',()=>{for(const k in inp)inp[k]=0});addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('visibilitychange',()=>{if(document.hidden){park(true);Snd.pause()}else if(G.on&&G.mode!=='pause'||!G.on&&K.t>1)Snd.init()});
  addEventListener('resize',resize);
  $('dotF').innerHTML=DOT;

  // ===== Go =====
  resize();poster();title();
  let last=0,slowF=0,fastF=0;K.dpr=1.75;
  const frame=t=>{if(!window.dryStop){const dt=Math.min(.05,(t-last)/1000||.016),raw=t-last;last=t;step(dt);if(G.mode!=='pause')render();
      // drop the resolution a notch if the phone is struggling
      if(raw>24&&raw<200)slowF++;else if(raw<20)slowF=Math.max(0,slowF-1);if(slowF>45&&(Q.tier>0||K.dpr>1.05)){slowF=-60;if(K.dpr>1.3)K.dpr*=.82;else if(Q.tier>0)setTier(Q.tier-1);else K.dpr*=.88;resize()}}requestAnimationFrame(frame)};
  window.dryline={G,P0,K,U,storms,inp,step,render,begin,openCam,snap,endAir,evalShot,finish,title,goCrew,goDays,route,touch,openRadar,closeRadar,cars,turn,resize,setTier,Q,Post,Env,scene,cam,R,strike,place,populate,poster,setRig,roadAt,rx,rz,hgt,cross,SLOT,LOOK,T,marks:()=>marks,get rig(){return rig}};
  requestAnimationFrame(frame);
}
</script>
</body>
</html>
