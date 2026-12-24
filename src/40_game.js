// ===== Game state =====
const G={mode:'title',on:false,day:0,crew:0,t:0,len:300,hype:0,streak:0,streakT:0,ask:null,askN:0,shots:[],target:null,userTarget:false,snd:true,mus:true,slow:1,vel:false};
let SAVE={hype:0,best:{},crew:0,snd:true,mus:true};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem('dryline.v1')||'{}'))}catch(e){}
Object.assign(G,{crew:SAVE.crew|0,snd:SAVE.snd!==false,mus:SAVE.mus!==false});
const save=()=>{Object.assign(SAVE,{crew:G.crew,snd:G.snd,mus:G.mus});try{localStorage.setItem('dryline.v1',JSON.stringify(SAVE))}catch(e){}};
const P0={x:0,z:0,y:0,yaw:Math.PI/2,sp:0,vx:0,vz:0,steer:0,b:.7,hp:1,roll:0,pitch:0,tw:0,air:0,drift:0,shopT:0,close:0,road:null};
const inp={l:0,r:0,ana:0,drift:0,boost:0};
let rig=null,cars=[];
const crew=()=>CREW[G.crew];

// ===== Sound, all synthesised =====
const Snd=(()=>{let A,M,N,eng,o1,o2,lp,wind,windF,roar,rain,mg,sir,sirG,on=false,mt=0,beat=0;
  const g=(v,to)=>{const n=A.createGain();n.gain.value=v;n.connect(to);return n};
  const loop=(type,f,q,to)=>{const s=A.createBufferSource();s.buffer=N;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);const n=g(0,to);b.connect(n);s.start();return[n,b]};
  const init=()=>{if(A)return;try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    const c=A.createDynamicsCompressor();c.connect(A.destination);M=g(.7,c);N=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=N.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=b*.6+w*.4;d[i]=b*1.6}
    lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;eng=g(0,M);lp.connect(eng);o1=A.createOscillator();o2=A.createOscillator();o1.type='sawtooth';o2.type='square';o1.connect(lp);const h=g(.5,lp);o2.connect(h);o1.start();o2.start();
    [wind,windF]=loop('bandpass',700,.6,M);[roar]=loop('lowpass',130,.8,M);[rain]=loop('highpass',2600,.3,M);mg=g(.0,M);
    sir=A.createOscillator();sir.type='triangle';sirG=g(0,M);const sl=A.createBiquadFilter();sl.type='lowpass';sl.frequency.value=900;sir.connect(sl);sl.connect(sirG);sir.start();on=true};
  const note=(f,t,d,v,type='triangle',to=M,f2)=>{if(!on)return;const o=A.createOscillator(),n=g(0,to);o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(0,t);n.gain.linearRampToValueAtTime(v,t+.008);n.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(n);o.start(t);o.stop(t+d+.02)};
  const hit=(t,d,v,type,f,to=M,f2)=>{if(!on)return;const s=A.createBufferSource();s.buffer=N;s.loop=true;const b=A.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);const n=g(0,to);n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(n);s.start(t,Math.random());s.stop(t+d+.02)};
  const now=()=>A.currentTime;const set=(p,v,k=.08)=>p.setTargetAtTime(v,A.currentTime,k);
  // a small driving loop: minor pulse bass, hats and a plucked line
  const BAR=[45,45,41,43],ARP=[0,7,12,15,12,7,10,7];
  const music=()=>{if(!on||!G.mus||!G.snd||A.state!=='running')return;const st=60/126/4;if(mt<now()-.3)mt=now()+.05;while(mt<now()+.25){const s=beat%16,r=BAR[(beat>>4)%4],f=m=>440*Math.pow(2,(m-69)/12);
      if(s%4===0)note(130,mt,.16,.5,'sine',mg,42);if(s%8===4)hit(mt,.13,.24,'highpass',1500,mg);if(s%2)hit(mt,.035,.09,'highpass',7000,mg);
      if(s%4!==0)note(f(r-12),mt,.16,.2,'sawtooth',mg);if((beat>>6)%2&&s%2===0)note(f(r+12+ARP[(s/2+(beat>>4))%8]),mt,.22,.075,'square',mg);beat++;mt+=st}};
  return{init(){init();if(A&&A.state!=='running')A.resume()},pause(){A&&A.suspend()},
    tick(d){if(!on)return;set(M.gain,G.snd?.7:0);if(!G.snd)return;const drive=G.on&&!d.menu;const sp=Math.abs(d.sp);const gr=sp<14?sp/14:((sp-14)%15)/15;const rp=drive?48+gr*62+sp*.35+(d.boost?26:0):40;
      set(o1.frequency,rp,.05);set(o2.frequency,rp*.502,.05);set(lp.frequency,260+gr*500+(d.boost?900:0));set(eng.gain,drive?.085+.03*gr:0);
      set(wind.gain,drive?cl(sp/75)*.13:.03,.2);set(windF.frequency,380+sp*11);set(roar.gain,d.roar*1.5,.3);set(rain.gain,d.rain*.13,.3);set(mg.gain,G.mus?(drive?.34:.24):0,.3);
      set(sirG.gain,d.siren*.05,.6);set(sir.frequency,420+150*(.5+.5*Math.sin(now()*.75)),.1);music()},
    thunder(D){if(!on)return;const t=now()+cl(D/1600,0,2.2),v=cl(1-D/3600,.1,1);if(D<500)hit(t,.18,v*.6,'highpass',900);hit(t,2.6,v*.95,'lowpass',240,M,60)},
    shut(){if(!on)return;const t=now();hit(t,.05,.6,'highpass',2500);hit(t+.09,.06,.5,'highpass',1800)},
    win(n){if(!on)return;const t=now()+.12;[0,4,7,12,16].slice(0,n).forEach((k,i)=>note(523*Math.pow(2,k/12),t+i*.085,.32,.2))},
    bad(){if(!on)return;note(200,now(),.3,.2,'square',M,110)},crash(v=1){if(!on)return;hit(now(),.35,.8*v,'lowpass',900,M,120);note(90,now(),.2,.5*v,'square',M,40)},
    ice(){if(on)hit(now(),.035,rnd(.1,.35),'bandpass',rnd(1800,4200))},tick2(){if(on)note(880,now(),.06,.12)},alert(){if(!on)return;const t=now();for(let i=0;i<3;i++){note(853,t+i*.22,.14,.13,'square');note(960,t+i*.22,.14,.13,'square')}},near(){if(on)hit(now(),.3,.4,'bandpass',500,M,1600)}}})();

// ===== Host messages, asks and hype =====
let msg={t:0,q:[]};
const lineOf=(k,s)=>{const l=pick(LINES[k]);return typeof l==='function'?l(s):l};
function say(txt,cls='talk',d=3.6){if(msg.q.length<2)msg.q.push({txt,cls,d})}
function stepMsg(dt){msg.t-=dt;if(msg.t<=0){const n=msg.q.shift(),e=$('dot');if(n){e.className=n.cls;$('dotT').textContent=n.txt;$('dotB').textContent='';msg.t=n.d;msg.cur=n}else if(msg.cur!=='ask'){msg.cur='ask';e.className='';showAsk()}}}
const showAsk=()=>{$('dotT').textContent=G.ask?G.ask.t:'';$('dotB').textContent=G.ask?'+'+G.ask.b:''};
function newAsk(){const have=k=>storms.some(s=>s&&s.st===k);let l=ASKS.filter(a=>a!==G.ask);if(!have('rot'))l=l.filter(a=>a.k!=='wall');G.ask=G.askN===0?ASKS[0]:pick(l);G.askN++;msg.cur=null}
function hype(n){G.hype+=Math.round(n)}
function pop(t){const e=$('pop');e.textContent=t;e.className='';void e.offsetWidth;e.className='on'}
function ev(k,s){
  if(k==='down'){const D=Math.hypot(s.x-P0.x,s.z-P0.z);if(D<3200){say(lineOf('down',s),'warn',4.2);Snd.alert();if(!G.userTarget)G.target=s.k}}
  else if(k==='spawn')say(lineOf('spawn',s));else if(k==='lift'){if(G.target===s.k)G.userTarget=false;say(lineOf('lift',s))}
}

// ===== Driving =====
function place(day){
  const d=DAYS[day];G.day=day;AMP=d.amp;U.uAmp.value=AMP;const z0=day*3780+(G.runs|0)*2520,x0=day*2520+140;P0.x=x0;P0.z=rz(z0/S,x0)+4;P0.yaw=roadAt(P0.x,P0.z,Math.PI/2).a;Object.assign(P0,{sp:0,vx:0,vz:0,steer:0,b:.7,hp:1,roll:0,pitch:0,air:0,drift:0,shopT:0,tw:0});P0.y=hgt(P0.x,P0.z);
  applyLook(day);
  storms.length=0;for(let k=0;k<3;k++)storms[k]=null;gone.clear();populate(P0.x,P0.z);cars.forEach(c=>scene.remove(c.m));cars=[];
}
function setRig(){if(rig)scene.remove(rig);rig=makeRig(crew().id)}
function stepCar(dt){
  const c=crew(),k=P0;
  if(k.air>0)return toss(dt);
  let st=G.mode==='cam'?0:cl(inp.r-inp.l+inp.ana,-1,1);k.steer+=(st-k.steer)*(1-Math.exp(-dt*(Math.abs(st)>Math.abs(k.steer)?9:13)));if(Math.abs(k.steer)<.01)k.steer=0;
  const r=k.road=roadAt(k.x,k.z,k.yaw),on=r.onAny,fx=Math.sin(k.yaw),fz=-Math.cos(k.yaw);
  let f=k.vx*fx+k.vz*fz,l=k.vx*-fz+k.vz*fx; // forward and rightward speed
  const boosting=inp.boost&&k.b>.02&&G.mode==='drive';if(boosting){k.b=Math.max(0,k.b-dt*.27)}k.boosting=boosting;
  const drifting=inp.drift&&Math.abs(st)>.25&&f>12;k.drift+=((drifting?1:0)-k.drift)*(1-Math.exp(-dt*(drifting?8:3.5)));
  let vm=c.v*(boosting?1.32:1)*(on?(r.gravel?mix(.9,1,c.off>.8?1:0):1):c.off);if(G.mode==='cam')vm*=.7;
  if(inp.drift&&!drifting){f-=(f>0?34:9)*dt;if(f<-9)f=-9}
  else{const a=f<vm?c.ac*(boosting?1.9:1)*(1-Math.pow(cl(f/vm),2.2))+1.2:-(f-vm)*(on?.8:1.9);f+=a*dt;if(drifting)f-=f*.16*dt}
  // steering: quick at town speed, calmer flat out
  const tr=c.turn*(1+.62*k.drift)*cl(Math.abs(f)/9)*(f<0?-1:1)*mix(1.12,.8,cl(f/80));
  k.yaw+=k.steer*tr*dt;
  // lane help: hands off the wheel and the rig follows the road
  if(Math.abs(st)<.12&&k.drift<.4&&f>4&&Math.abs(r.d)<r.hw+7&&Math.abs(r.e)<.75){const want=r.a+cl((r.hw*.48-r.lat)*.03,-.22,.22);k.yaw+=angd(k.yaw,want)*(1-Math.exp(-dt*3.6));if(Math.abs(r.e)<.3)l*=Math.exp(-dt*3)}
  const nfx=Math.sin(k.yaw),nfz=-Math.cos(k.yaw),wx=fx*f-fz*l,wz=fz*f+fx*l;f=wx*nfx+wz*nfz;l=wx*-nfz+wz*nfx;
  const gr=c.grip*mix(1,.3,k.drift)*(on?1:.75);const l2=l*Math.exp(-gr*dt);f+=Math.abs(l-l2)*.35*Math.sign(f);l=l2;
  k.vx=nfx*f-nfz*l;k.vz=nfz*f+nfx*l;
  // tornado inflow
  k.near=1e9;for(const s of storms){const t=s&&s.tor;if(!t||t.str<.05)continue;const dx=t.x-k.x,dz=t.z-k.z,D=Math.hypot(dx,dz),w=(t.o.f[0]+9)*mix(.45,1,t.str);k.near=Math.min(k.near,D-w);const rr=w*2.2+70;
    if(D<rr){const p=Math.pow(1-D/rr,1.5)*t.str*(1-c.arm*.6);k.vx+=(dx/D*20-dz/D*16)*p*dt;k.vz+=(dz/D*20+dx/D*16)*p*dt;k.b=Math.min(1,k.b+dt*.12);if(D<w*1.6+16)hurt(dt*.05*(1-c.arm))}
    if(D<w*(c.arm>.6?.62:.95)+3&&t.str>.5){k.air=2.6;k.tor=t;k.ta=Math.atan2(k.z-t.z,k.x-t.x);k.tr=D;say(lineOf('toss'),'warn');Snd.crash(1);hurt(.35*(1-c.arm*.5));inp.boost=0;return}}
  k.x+=k.vx*dt;k.z+=k.vz*dt;k.sp=f;k.slip=l;
  // things you can hit
  for(const o of solids){const dx=k.x-o.x,dz=k.z-o.z,q=o.r+1.3;if(dx*dx+dz*dz<q*q){
    if(o.t==='bale'){gone.add(o.id);o.r=-9;for(let i=0;i<14;i++)puff(o.x,hgt(o.x,o.z)+1.2,o.z,k.vx*.6+rnd(-7,7),rnd(3,9),k.vz*.6+rnd(-7,7),.5,2,rnd(.5,1.1),'#d2ad5c',.9);k.vx*=.86;k.vz*=.86;Snd.crash(.4);hurt(.015);populate(k.x,k.z);break}
    const D=Math.hypot(dx,dz)||1,nx=dx/D,nz=dz/D,vn=k.vx*nx+k.vz*nz;k.x=o.x+nx*q;k.z=o.z+nz*q;if(vn<0){k.vx-=nx*vn*1.35;k.vz-=nz*vn*1.35;const im=-vn;if(im>7){k.vx*=.6;k.vz*=.6;hurt(cl(im/60)*.28*(1-c.arm*.6));Snd.crash(cl(im/30));k.shake=1;for(let i=0;i<8;i++)puff(k.x,k.y+1,k.z,rnd(-6,6),rnd(1,6),rnd(-6,6),.4,2.4,.7,'#9a9488',.7)}}}}
  for(const o of cars){const dx=k.x-o.x,dz=k.z-o.z,cs=Math.sin(o.yaw),sn=-Math.cos(o.yaw),al=dx*cs+dz*sn,ac=Math.abs(-dx*sn+dz*cs),L=o.m.userData.len+2.2,wd=o.m.userData.wid+1.05;
    if(Math.abs(al)<L&&ac<wd){const rel=Math.hypot(k.vx-cs*o.v,k.vz-sn*o.v);if(o.hit<=0){o.hit=1.4;if(rel>6){hurt(cl(rel/90)*.3*(1-c.arm*.6));Snd.crash(cl(rel/40));k.shake=1;for(let i=0;i<9;i++)puff(k.x,k.y+1,k.z,rnd(-6,6),rnd(1,6),rnd(-6,6),.3,2,.6,'#cfc9ba',.8)}k.vx=mix(k.vx,cs*o.v,.62);k.vz=mix(k.vz,sn*o.v,.62)}const sg=Math.sign(-dx*sn+dz*cs)||1;k.x-=sn*sg*(wd-ac)*.6;k.z+=cs*sg*(wd-ac)*.6;o.bad=1}
    else if(!o.bad&&!o.nm&&Math.abs(al)<3&&ac<wd+2.1){const rel=Math.hypot(k.vx-cs*o.v,k.vz-sn*o.v);if(rel>24){o.nm=1;k.b=Math.min(1,k.b+.2);hype(25);pop('Close call +25');Snd.near()}}
    if(o.hit>0)o.hit-=dt}
  k.b=Math.min(1,k.b+dt*(.032+k.drift*(c.id==='hopper'?.3:.17)*cl(Math.abs(l)/6)));
  // repair stops
  k.shopT-=dt;for(const s of shops){if(Math.hypot(k.x-s.x,k.z-s.z)<15&&k.shopT<0){k.shopT=18;if(k.hp<.97||k.b<.9){k.hp=1;k.b=1;pop('Fixed and fueled');say(lineOf('fix'));Snd.win(3)}}}
  // hail
  k.core=inCore(k.x,k.z);k.hail=sm(.55,.95,k.core)*DAYS[G.day].hail;if(k.hail>.1&&G.on){hurt(dt*.03*k.hail*(1-c.arm));if(Math.random()<dt*14*k.hail)Snd.ice();if(!k.hs){k.hs=1;say(lineOf('hail'),'warn')}}else if(k.core<.1)k.hs=0;
  // dust and tyre smoke
  const sp=Math.abs(f);if(sp>9&&(!on||r.gravel||k.drift>.4)){k.pt=(k.pt||0)+dt*(calm?14:34);while(k.pt>1){k.pt--;const s=Math.random()<.5?-1:1,dirt=!on||r.gravel;puff(k.x-nfx*2-nfz*s*.8,k.y+.3,k.z-nfz*2+nfx*s*.8,k.vx*.25+rnd(-2,2),rnd(.6,2.4),k.vz*.25+rnd(-2,2),.5,dirt?4.2:2.6,rnd(.5,1.1),dirt?DAYS[G.day].dust:'#c9ccc9',(dirt?.42:.34)*cl(sp/30))}}
  // body attitude
  const e=1.7,gy=(hgt(k.x+nfx*e,k.z+nfz*e)-hgt(k.x-nfx*e,k.z-nfz*e))/(2*e),gx=(hgt(k.x-nfz,k.z+nfx)-hgt(k.x+nfz,k.z-nfx))/2;
  k.y=hgt(k.x,k.z);const br=!on?Math.sin(U.uT.value*41)*.012*cl(sp/20):0;k.gp=Math.atan(gy);k.gr=Math.atan(gx);
  k.roll+=(cl(-l*.012+k.steer*cl(sp/40)*.075,-.14,.14)-k.roll)*(1-Math.exp(-dt*7));k.pitch+=((boosting?.035:inp.drift&&!drifting&&f>3?-.05:.006)+br-k.pitch)*(1-Math.exp(-dt*7));k.tw+=f*dt/RIGS[c.id].r;
}
function hurt(v){if(!G.on||G.mode==='air')return;P0.hp-=v;if(v>.03&&!calm)P0.shake=Math.max(P0.shake||0,.7);if(P0.hp<=0){P0.hp=.6;G.t+=20;say(lineOf('tow'),'warn',4.5);Snd.bad();pop('Towed: 20 seconds lost');P0.tow=1}}
function toRoad(){const r=roadAt(P0.x,P0.z,P0.yaw);if(r.ax==='x')P0.z=rz(r.k,P0.x)+(Math.sin(r.a)>0?4:-4);else P0.x=rx(r.k,P0.z)+(Math.cos(r.a)>0?4:-4);P0.yaw=roadAt(P0.x,P0.z,P0.yaw).a;P0.vx=Math.sin(P0.yaw)*14;P0.vz=-Math.cos(P0.yaw)*14}
function toss(dt){const k=P0,t=k.tor;k.air-=dt;const p=1-k.air/2.6;k.ta+=dt*(4.2-p*2.2);const R0=mix(k.tr,(t.o.f[0]+9)*2.4+80,p*p);k.x=t.x+Math.cos(k.ta)*R0;k.z=t.z+Math.sin(k.ta)*R0;k.y=hgt(k.x,k.z)+Math.sin(Math.min(1,p*1.02)*Math.PI)*34;k.yaw+=dt*5;k.roll=Math.sin(p*9)*1.2;k.pitch=Math.sin(p*7)*.8;k.gp=k.gr=0;k.sp=20;if(k.air<=0){k.air=0;k.roll=k.pitch=0;toRoad();k.shake=1;Snd.crash(1);hype(100);pop('You flew! +100');for(let i=0;i<20;i++)puff(k.x,hgt(k.x,k.z)+.5,k.z,rnd(-9,9),rnd(1,6),rnd(-9,9),1,5,1.2,DAYS[G.day].dust,.6)}}
function poseRig(){const k=P0,g=rig,u=g.userData;g.position.set(k.x,k.y,k.z);g.rotation.set(0,0,0);g.rotation.order='YXZ';g.rotation.y=-k.yaw;g.rotation.x=(k.gp||0)+(k.air>0?k.pitch*3:0);g.rotation.z=-(k.gr||0)+(k.air>0?k.roll*3:0);u.b.rotation.z=k.air>0?0:k.roll;u.b.rotation.x=k.air>0?0:k.pitch;
  for(const w of u.wh){w.p.rotation.y=w.front?-k.steer*.42-(k.drift*k.steer*-.5):0;w.m.rotation.x=-k.tw}
  const br=inp.drift&&G.mode==='drive';u.tm.color.setHex(br?0xff3a20:0xb01208);const nt=U.uNight.value;for(const f of u.fl)f.material.opacity=f.userData.head?.35+nt*.6:(br?1:.35+nt*.4);for(const j of u.jet){j.visible=!!k.boosting;j.scale.z=rnd(.7,1.35)}}

// ===== Traffic =====
function stepTraffic(dt){
  if(G.on&&cars.length<9)for(let n=0;n<2;n++){const f=P0.sp>5?1:pick([-1,1]),a=P0.yaw+rnd(-.9,.9),r=rnd(380,760),x=P0.x+Math.sin(a)*r*f,z=P0.z-Math.cos(a)*r*f,ax=Math.random()<.5?'x':'z',k=Math.round((ax==='x'?z:x)/S);if(!isHi(k)&&Math.random()<.7)continue;const m=makeTraffic();cars.push({m,ax,k,s:ax==='x'?x:z,dir:pick([-1,1]),v:rnd(20,30)*(isHi(k)?1:.7),hit:0,x:0,z:0,yaw:0,lane:hw(k)*.48})}
  for(let i=cars.length-1;i>=0;i--){const c=cars[i];const w=c.hit>0?.25:1;c.s+=c.dir*c.v*w*dt;let a;if(c.ax==='x'){a=Math.atan2(c.dir,-dwv(c.s,c.k)*c.dir);c.x=c.s;c.z=rz(c.k,c.s)+c.dir*c.lane}else{a=Math.atan2(dwv(c.s,c.k+.5)*c.dir,-c.dir);c.z=c.s;c.x=rx(c.k,c.s)-c.dir*c.lane}
    c.yaw=a;const D=Math.hypot(c.x-P0.x,c.z-P0.z);if(D>950){scene.remove(c.m);cars.splice(i,1);continue}
    c.m.position.set(c.x,hgt(c.x,c.z),c.z);c.m.rotation.order='YXZ';c.m.rotation.y=-a+(c.hit>0?Math.sin(c.hit*14)*.12*c.hit:0);c.m.rotation.x=Math.atan((hgt(c.x+Math.sin(a)*2,c.z-Math.cos(a)*2)-hgt(c.x-Math.sin(a)*2,c.z+Math.cos(a)*2))/4)}
}

// ===== Guide: a simple route on the road grid to the storm you picked =====
let route={pts:[],turn:null,d:0};
function chooseTarget(){const s=storms[G.target];if(G.userTarget&&s&&s.st!=='die'&&s.cy===G.tcy)return;G.userTarget=false;let b=null;for(const o of storms){if(!o)continue;const D=Math.hypot(o.x-P0.x,o.z-P0.z);const v=D+(o.st==='tor'?(o.dur-o.t<14?1500:0):o.st==='rot'?700:o.st==='die'?6000:1500)-(o.k===G.target?300:0);if(!b||v<b.v)b={v,o}}if(b)G.target=b.o.k}
function plan(){
  chooseTarget();const s=storms[G.target];route.pts=[];route.turn=null;if(!s)return;
  const c=s.tor||s,D=Math.hypot(c.x-P0.x,c.z-P0.z);route.d=D;const eta=cl(D/48,0,40)*8.5,tx=c.x+SV.x*eta,tz=c.z+SV.z*eta;
  const R0=P0.road||roadAt(P0.x,P0.z,P0.yaw),gi=Math.round((tz-wv(tx,Math.round(tz/S)))/S),gj=Math.round((tx-wv(tz,Math.round(tx/S)+.5))/S);
  if(D<330)return;
  const legs=[];if(R0.ax==='x'){const i=R0.k,dir=Math.sin(R0.a)>0?1:-1,to=cross(i,gj).x;
      if(gi===i)legs.push(['x',i,P0.x,to]);else if((to-P0.x)*dir>14)legs.push(['x',i,P0.x,to],['z',gj,cross(i,gj).z,cross(gi,gj).z]);
      else{let j=dir>0?Math.floor(P0.x/S):Math.ceil(P0.x/S);while((cross(i,j).x-P0.x)*dir<24)j+=dir;legs.push(['x',i,P0.x,cross(i,j).x],['z',j,cross(i,j).z,cross(gi,j).z],['x',gi,cross(gi,j).x,cross(gi,gj).x])}}
  else{const j=R0.k,dir=Math.cos(R0.a)>0?-1:1,to=cross(gi,j).z;
      if(gj===j)legs.push(['z',j,P0.z,to]);else if((to-P0.z)*dir>14)legs.push(['z',j,P0.z,to],['x',gi,cross(gi,j).x,cross(gi,gj).x]);
      else{let i=dir>0?Math.floor(P0.z/S):Math.ceil(P0.z/S);while((cross(i,j).z-P0.z)*dir<24)i+=dir;legs.push(['z',j,P0.z,cross(i,j).z],['x',i,cross(i,j).x,cross(i,gj).x],['z',gj,cross(i,gj).z,cross(gi,gj).z])}}
  const dv=l=>{const s=Math.sign(l[3]-l[2])||1;return l[0]==='x'?[s,0]:[0,s]};
  const fw=[Math.sin(P0.yaw),-Math.cos(P0.yaw)],d0=dv(legs[0]);if(Math.abs(legs[0][3]-legs[0][2])>30&&d0[0]*fw[0]+d0[1]*fw[1]<-.35)route.turn={k:'u',d:0};
  else if(legs[1]&&Math.abs(legs[1][3]-legs[1][2])>20){const a=dv(legs[0]),b=dv(legs[1]);route.turn={k:a[0]*b[1]-a[1]*b[0]>0?'r':'l',d:Math.abs(legs[0][3]-legs[0][2])}}
  let left=CN;for(const l of legs){const q=Math.sign(l[3]-l[2])||1;let t=q>0?Math.ceil((l[2]+(l===legs[0]?14:4))/17)*17:Math.floor((l[2]-(l===legs[0]?14:4))/17)*17;for(;(l[3]-t)*q>5&&left>0;t+=17*q,left--){if(l[0]==='x')route.pts.push([t,rz(l[1],t),Math.atan2(q,-dwv(t,l[1])*q)]);else route.pts.push([rx(l[1],t),t,Math.atan2(dwv(t,l[1]+.5)*q,-q)])}if(left<=0)break}
}
function drawRoute(){const n=G.mode==='drive'?route.pts.length:0;for(let i=0;i<n;i++){const p=route.pts[i],D=Math.hypot(p[0]-P0.x,p[1]-P0.z);_e.set(0,-p[2],0);const s=.8+.22*Math.sin(U.uT.value*7-i*.8);_m.compose(_v.set(p[0],hgt(p[0],p[1])+.16+D*.0022,p[1]),_q.setFromEuler(_e),_s.set(s,1,s));chev.setMatrixAt(i,_m)}chev.count=n;chev.instanceMatrix.needsUpdate=true}

