// ===== Sensor rockets: aim from the roof, fire, and read the inside of a tornado =====
// G.mode 'aimr' while aiming (time runs slowly) and 'rocket' in flight. The dots show the way it will fly, and turn yellow
// when that way ends inside the funnel, with the tornado's steady movement already counted.
// Plain rockets ('rocket') only follow the swerves of the tornado's foot. The funnel leans and sways higher up, so about one in ten
// long shots misses. That is on purpose: get closer. Guided ones ('grocket') really turn toward the funnel, whichever way they are fired,
// and never miss. If the tornado is gone before they arrive, the player keeps the rocket.
const Rocket=(()=>{
  const V0=90,GR=9.8,FAR=750,N=26,DT=.05;let R=null,mesh=null,dots=null;const held={};
  const build=()=>{if(mesh)return;mesh=new T.Mesh(merge([P(cyl(.09,.09,1.1,12),'#f3efe2'),P(cone(.09,.32,12),'#d3231a',0,.71),P(cyl(.092,.092,.14,12),'#2f6f9e',0,.2),...[0,1,2].map(i=>P(box(.22,.26,.018),'#d3231a',Math.cos(i*2.09)*.17,-.42,-Math.sin(i*2.09)*.17,0,i*2.09))]),pbr({roughness:.45}));mesh.visible=false;scene.add(mesh);
    dots=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:'#fff'}),N);dots.frustumCulled=false;dots.visible=false;scene.add(fx(dots))};
  const roof=()=>P0.y+3.1,dir=()=>[Math.sin(R.yaw)*Math.cos(R.pit),Math.sin(R.pit),-Math.cos(R.yaw)*Math.cos(R.pit)];
  // metres between a place in the air and the edge of the funnel, q seconds from now
  const gapAt=(s,x,y,z,q)=>{const t=s.tor,h=Math.max(0,y-hgt(x,z)),[ax,az]=Field.axis(s,h),m=s.v*q;return Math.hypot(x-ax-s.vx*m,z-az-s.vz*m)-Field.coreAt(t,h)};
  function sim(){if(R.guided)return path();const[dx,dy,dz]=dir(),pts=[];let x=P0.x,y=roof(),z=P0.z,vy=dy*V0,best=1e9;for(let q=0,i=0;q<14;q+=DT,i++){x+=dx*V0*DT;z+=dz*V0*DT;vy-=GR*DT;y+=vy*DT;const g=gapAt(R.s,x,y,z,q);best=Math.min(best,g);if(i%5===2)pts.push([x,y,z]);if(g<-3||y<hgt(x,z)||y>CLOUD+120)break}return{pts,best}}
  function aim(kind='rocket'){if(R||G.mode!=='drive'||P0.air>0)return;const n=Field.nearTor(P0.x,P0.z,FAR);if(!n||n.t.d<.6)return Field.no('Get within half a mile of a tornado first');if(Field.data()[kind]<1)return Field.no('No rockets left');if(Media.rec)cutClip();if(G.mode!=='drive')return;
    build();setPark(1);for(const q in inp)inp[q]=0;padDot(0);R={kind,guided:kind==='grocket',st:'aim',s:n.s,key:n.t.key,yaw:Math.atan2(n.t.x-P0.x,-(n.t.z-P0.z)),pit:.16,hot:0,T:0};G.mode='aimr';$('hud').classList.remove('on');$('rkt').classList.add('on');Snd.tick2()}
  const over=()=>{R=null;if(mesh)mesh.visible=dots.visible=false;$('rkt').classList.remove('on','up');for(const k in held)held[k]=0};
  function quit(){if(!R)return;over();if(!G.on)return;if(G.mode==='aimr'||G.mode==='rocket'){G.mode='drive';$('hud').classList.add('on')}}
  const lockOn=()=>sim().best<-3&&R.s.tor?[R.s.tor.x,R.s.tor.z]:null;
  // guided rockets: the motor keeps burning and the nose turns toward the funnel, harder the longer it takes.
  // q is where it is {x,y,z}, v which way it goes (length V0), T seconds in the air, ahead seconds that the tornado still has to move
  function steer(q,v,T,h,ahead){const t=R.s.tor,H=70+Math.min(60,t.o.f[0]*.2),m=ahead*R.s.v,D0=Math.hypot(t.x+R.s.vx*m-q.x,t.z+R.s.vz*m-q.z),e=(ahead+Math.min(6,D0/V0))*R.s.v,[ax,az]=Field.axis(R.s,H);
    let dx=ax+R.s.vx*e-q.x,dy=hgt(t.x,t.z)+H-q.y,dz=az+R.s.vz*e-q.z,l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;if(q.y<hgt(q.x,q.z)+8)dy=Math.max(dy,.35);
    const c=cl((v.x*dx+v.y*dy+v.z*dz)/V0,-1,1),a=Math.acos(c),k=a<.001?1:Math.min(1,(T<.35?0:1.1+T*.28)*h/a);let x=mix(v.x/V0,dx,k),y=mix(v.y/V0,dy,k),z=mix(v.z/V0,dz,k);if(a>3){x+=dz*.1;z-=dx*.1}l=Math.hypot(x,y,z)||1;v.x=x/l*V0;v.y=y/l*V0;v.z=z/l*V0;q.x+=v.x*h;q.y=Math.max(q.y+v.y*h,hgt(q.x,q.z)+1.2);q.z+=v.z*h}
  function path(){const[a,b,c]=dir(),q={x:P0.x,y:roof(),z:P0.z},v={x:a*V0,y:b*V0,z:c*V0},pts=[];let best=1e9;for(let T=0,i=0;T<16;T+=DT,i++){steer(q,v,T,DT,T);best=Math.min(best,gapAt(R.s,q.x,q.y,q.z,T));if(i%6===2)pts.push([q.x,q.y,q.z]);if(best<-3)break}return{pts,best}}
  function fire(){if(!R||R.st!=='aim')return;const f=Field.data();f[R.kind]--;save();Field.cool('rocket',6);Field.cool('grocket',6);const[a,b,c]=dir();Object.assign(R,{st:'fly',t:0,x:P0.x,y:roof(),z:P0.z,vx:a*V0,vy:b*V0,vz:c*V0,min:1e9,inT:0,lock:lockOn()});G.mode='rocket';$('rkt').classList.add('up');dots.visible=false;Snd.crash(.35);Snd.near()}
  const gone=()=>{Field.data().grocket++;save();pop('The tornado is gone. You keep the rocket');quit()};
  function result(){const R0=R,g=R.min,s=R.s,t=s.tor;const hit=R.inT>0;let v=0,dp=0;if(t){v=Field.VMAX[t.type];dp=Math.round(Field.drop(t,0))}quit();
    if(hit){Field.F.last={t:9,h:'Inside the funnel',b:`${spd(v)}, air pressure down ${dp} millibars`,tr:null};Field.earn('rocket','Rocket in the funnel',800,{w:5});Field.sell('Rocket data for the storm lab',R0.guided?190:130,R0.guided?380:260);say(`It went right in. ${spd(v)} winds in there, honey. Real scientists have fired rockets at tornadoes too.`,'talk',5)}
    else if(g<40){Field.earn('rocketn','Close. It felt the wind',200);Field.sell('Rocket data for the storm lab',40,260)}
    else pop(`Rocket missed by ${Field.ft(g).toLocaleString('en-US')} feet`)}
  function fly(d){for(let n=Math.max(1,Math.ceil(d/.02)),h=d/n,i=0;i<n;i++){R.t+=h;const t=R.s.tor;
      if(R.inT>0){R.inT+=h;if(!t||R.inT>(R.guided?2.6:1.7))return result();const y=R.y+34*h,q=Math.max(0,y-hgt(R.x,R.z)),[ax,az]=Field.axis(R.s,q),rr=Field.coreAt(t,q)*.7;R.a-=h*2.6;R.x+=(ax+Math.cos(R.a)*rr-R.x)*h*6;R.z+=(az+Math.sin(R.a)*rr-R.z)*h*6;R.y=y;R.vx=-Math.sin(R.a);R.vy=.7;R.vz=Math.cos(R.a);continue}
      if(R.lock&&t){const m=R.s.v*R.t,ex=t.x-R.lock[0]-R.s.vx*m,ez=t.z-R.lock[1]-R.s.vz*m;R.x+=ex-(R.ex||0);R.z+=ez-(R.ez||0);R.ex=ex;R.ez=ez}if(R.guided){if(!t||t.key!==R.key)return gone();const v={x:R.vx,y:R.vy,z:R.vz};steer(R,v,R.t,h,0);R.vx=v.x;R.vy=v.y;R.vz=v.z}else{R.vy-=GR*h;R.x+=R.vx*h;R.y+=R.vy*h;R.z+=R.vz*h}if(t&&t.key===R.key){const g=gapAt(R.s,R.x,R.y,R.z,0);R.min=Math.min(R.min,g);if(g<(R.lock||R.guided?3:-3)){R.min=Math.min(R.min,0);R.inT=h;R.a=Math.atan2(R.z-R.s.tor.z,R.x-R.s.tor.x);Snd.near();return}}
      if(!R.guided&&(R.y<hgt(R.x,R.z)+.3||R.y>CLOUD+120||R.t>14)||R.t>40)return result()}
    puff(R.x,R.y,R.z,rnd(-1,1),rnd(0,1),rnd(-1,1),.5,2.2,.9,'#e9e6dc',.5)}
  function step(d){if(!R)return;if(P0.air>0){if(R.guided&&R.st==='fly'&&!(R.inT>0)){Field.data().grocket++;save()}pop('Hold on');quit();return}if(G.t>=G.len){quit();return}
    if(R.st==='fly')return fly(d);
    const t=R.s.tor;if(!t||t.key!==R.key||t.str<.2){pop('The tornado is gone');quit()}}
  // aiming runs on real time, because game time is slow here
  function tick(dt){if(!R)return;if(!G.on){over();return}if(R.st==='aim'&&G.mode==='aimr'){const h=k=>held[k]?1:0;R.yaw+=(h('ArrowRight')-h('ArrowLeft'))*.5*dt;R.pit=cl(R.pit+(h('ArrowUp')-h('ArrowDown'))*.35*dt,-.05,1.2);
      R.T-=dt;if(R.guided&&R.s.tor){const w=Math.atan2(R.s.tor.x-P0.x,-(R.s.tor.z-P0.z));if(R.w!==undefined)R.yaw+=Math.atan2(Math.sin(w-R.w),Math.cos(w-R.w));R.w=w} // the aim stays with the tornado
      if(R.T<=0&&R.s.tor){R.T=.08;const q=sim();R.hot=q.best<-3;dots.visible=true;for(let i=0;i<N;i++){const p=q.pts[i];_m.makeScale(0,0,0);if(p){const w=.35+Math.hypot(p[0]-P0.x,p[2]-P0.z)*.006;_m.makeScale(w,w,w).setPosition(p[0],p[1],p[2])}dots.setMatrixAt(i,_m)}dots.instanceMatrix.needsUpdate=true;dots.material.color.set(R.hot?'#ffc20e':'#ffffff');$('rFire').classList.toggle('hot',R.hot);$('rSay').textContent=R.hot?(R.guided?'Locked on. Fire!':'On target. Fire!'):'Drag until the dots turn yellow'}}
    if(!R)return;mesh.visible=true;if(R.st==='aim'){const[a,b,c]=dir();mesh.position.set(P0.x,roof(),P0.z);_v.set(a,b,c)}else{mesh.position.set(R.x,R.y,R.z);_v.set(R.vx,R.vy,R.vz).normalize()}mesh.quaternion.setFromUnitVectors(UP,_v);mesh.scale.setScalar(R.st==='aim'?1:1.6)}
  const UP=V(0,1,0),cp=V();
  function camera(dt,pt){if(!R||G.mode!=='aimr'&&G.mode!=='rocket')return false;
    if(R.st==='aim'){const b=pt?6.5:5.5;cam.position.set(P0.x-Math.sin(R.yaw)*b,roof()+1.5,P0.z+Math.cos(R.yaw)*b);cam.fov=pt?72:58;cam.rotation.set(R.pit*.75+.03,-R.yaw,0,'YXZ');cp.copy(cam.position);return true}
    const L=Math.hypot(R.vx,R.vz)||1,ux=R.inT?Math.sin(R.yaw):R.vx/L,uz=R.inT?-Math.cos(R.yaw):R.vz/L,b=R.inT?46:9;_v.set(R.x-ux*b,Math.max(R.y+(R.inT?-6:2.4),hgt(R.x-ux*b,R.z-uz*b)+1.5),R.z-uz*b);cp.lerp(_v,1-Math.exp(-dt*(R.inT?2.4:9)));cam.position.copy(cp);cam.fov=pt?78:64;cam.rotation.set(Math.atan2(R.y-cp.y,Math.hypot(R.x-cp.x,R.z-cp.z)||1),-Math.atan2(R.x-cp.x,-(R.z-cp.z)),0,'YXZ');return true}
  Mods.html(`<style>
#rkt{display:none;position:fixed;inset:0;touch-action:none;z-index:4;font:700 16px/1.2 Overpass,Arial,sans-serif;color:#fff}#rkt.on{display:block}
#rSay{position:absolute;left:50%;transform:translateX(-50%);top:calc(14px + var(--st));padding:10px 16px 8px;border-radius:9px;background:#f6f3e8;color:#121614;box-shadow:0 3px 9px #0007;white-space:nowrap}
#rFire,#rBack{position:absolute;bottom:calc(20px + var(--sb));border-radius:50%;display:grid;place-items:center;color:#fff;font:900 20px/1 Overpass,Arial,sans-serif}
#rFire{right:calc(20px + var(--sr));width:104px;height:104px;background:radial-gradient(circle at 42% 34%,#f2554a,#a3160e 70%);box-shadow:0 0 0 3px #14191b,0 0 0 6px #fff,0 6px 12px #0009}#rFire.hot{box-shadow:0 0 0 3px #14191b,0 0 0 7px #ffc20e,0 0 24px #ffb300}
#rBack{left:calc(20px + var(--sl));width:72px;height:72px;font-size:16px;background:radial-gradient(circle at 42% 34%,#3a4246,#15191b 66%);box-shadow:0 0 0 2.5px #8f9698,0 5px 9px #0008}
#rkt.up>*{display:none}
</style><div id="rkt"><div id="rSay" role="status"></div><button id="rBack">Back</button><button id="rFire">Fire</button></div>`);
  Mods.slow={...Mods.slow,aimr:.3,rocket:1};
  Mods.add({step,tick,cam:camera,begin:over,finish:over,
    init(){let id=null,x=0,y=0;const e=$('rkt');e.addEventListener('pointerdown',v=>{if(v.target.closest('button'))return;id=v.pointerId;x=v.clientX;y=v.clientY});e.addEventListener('pointermove',v=>{if(v.pointerId!==id||!R||R.st!=='aim')return;const s=cam.fov/57.3/H;R.yaw-=(v.clientX-x)*s*.9;R.pit=cl(R.pit+(v.clientY-y)*s*.9,-.05,1.2);x=v.clientX;y=v.clientY});for(const n of['pointerup','pointercancel'])e.addEventListener(n,v=>{if(v.pointerId===id)id=null});
      $('rFire').addEventListener('click',fire);$('rBack').addEventListener('click',quit);addEventListener('keyup',v=>{held[v.key]=0});addEventListener('blur',()=>{for(const k in held)held[k]=0});setTimeout(()=>{if(window.dryline)dryline.Rocket=Rocket},0)},
    key(k,v,m){if(m==='rocket')return true;if(m!=='aimr')return false;if(k.startsWith('Arrow')){held[k]=1;return true}if(k==='Escape'){quit();return true}if((k===' '||k==='Enter')&&!v.repeat){fire();return true}return true}});
  return{aim,fire,quit,sim:()=>R&&sim(),V0,get on(){return!!R},get r(){return R}}})();
