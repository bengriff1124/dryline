// ===== Pack: other chasers who really drive the roads =====
// Pack.add({name,kind,veh,col,skill,x,z}) puts a driver on the nearest road. Set .goal to a storm index, 'player' or null.
// Everything runs on the road helpers only (roadAt, rx, rz, cross, isHi, hw, hgt), so a different map needs no change here.
// Near cars dodge, queue, pass and give way. Far cars have no mesh and are stepped five times a second.
const Pack=(()=>{
  const list=[],VIEW=860,graph=new Map();let ids=0,frameN=0;
  const fin=Number.isFinite,on=(ax,k,s)=>ax==='x'?rz(k,s):rx(k,s),cd=(ax,c)=>ax==='x'?c.x:c.z;
  // a place on a road: s metres along it, facing dir, lat metres to the driver's right of the middle
  function pose(ax,k,s,dir,lat,o){const m=on(ax,k,s),q=(on(ax,k,s+2)-on(ax,k,s-2))/4;
    if(ax==='x'){o.x=s;o.z=m+dir*lat;o.yaw=Math.atan2(dir,-q*dir)}else{o.z=s;o.x=m-dir*lat;o.yaw=Math.atan2(q*dir,-dir)}return o}
  const isRoad=(ax,k,s)=>{const m=on(ax,k,s);if(!fin(m))return false;const r=ax==='x'?roadAt(s,m,Math.PI/2):roadAt(m,s,0);return!!r&&r.onAny&&r.ax===ax&&r.k===k};

  // ----- the road map as crossings and the stretches between them, looked up once and kept for the chase -----
  function node(i,j){const key=i*8192+j;let n=graph.get(key);if(n!==undefined)return n;const c=cross(i,j);
    n=c&&fin(c.x)&&fin(c.z)&&Math.abs(rz(i,c.x)-c.z)<4&&Math.abs(rx(j,c.z)-c.x)<4&&roadAt(c.x,c.z,0).onAny?{i,j,key,x:c.x,z:c.z,to:null}:null;graph.set(key,n);return n}
  function edges(n){if(n.to)return n.to;n.to=[];
    for(const ax of['x','z'])for(const d of[-1,1])for(let q=1;q<4;q++){const m=ax==='x'?node(n.i,n.j+d*q):node(n.i+d*q,n.j);if(!m)continue;
      const k=ax==='x'?n.i:n.j,a=cd(ax,n),b=cd(ax,m),L=Math.abs(b-a),st=Math.max(3,Math.ceil(L/70));let ok=(b-a)*d>8;for(let t=1;t<st&&ok;t++)ok=isRoad(ax,k,a+(b-a)*t/st);
      if(ok)n.to.push({n:m,ax,k,d,L,c:L*(isHi(k,ax,(a+b)/2)?1:1.3)});break}
    return n.to}
  // the first crossing from s along a road
  function nextNode(ax,k,s,dir,gap=0){const b=Math.round(s/S);let t=null;for(let q=b-3;q<=b+3;q++){const n=ax==='x'?node(k,q):node(q,k);if(!n)continue;const a=(cd(ax,n)-s)*dir;if(a>gap&&(!t||a<t.a))t={n,a}}return t}
  const risk=(x,z)=>{let r=0;for(const s of storms){const t=s&&s.tor;if(!t)continue;const D=Math.hypot(t.x-x,t.z-z),w=t.o.f[0]*2+170;if(D<w)r+=900*(1-D/w)+200}return r};
  // shortest way over the crossings to a spot. Returns {dir,path} or null.
  function route2(v,g){
    const real=(ax,k,s,e)=>{for(let q=1;q<5;q++)if(!isRoad(ax,k,s+(e-s)*q/5))return false;return true},leg=(r,d)=>{const n=nextNode(r.ax,r.k,r.s,d,2);return n&&real(r.ax,r.k,r.s,cd(r.ax,n.n))?n:null},A=leg(v,v.dir),B=leg(v,-v.dir);
    if(g.ax===v.ax&&g.k===v.k&&real(v.ax,v.k,v.s,g.s)){const a=(g.s-v.s)*v.dir;if(a>=0&&(!A||a<=A.a+30))return{dir:v.dir,path:[],L:a};if(a<0&&(!B||-a<=B.a+30))return{dir:-v.dir,path:[],L:-a+40}}
    const ends=new Map();for(const d of[-1,1]){const e=nextNode(g.ax,g.k,g.s,d,0);if(e&&real(g.ax,g.k,g.s,cd(g.ax,e.n)))ends.set(e.n.key,e.a)}if(!ends.size)return null;
    const open=[],best=new Map(),put=(n,c,L,p,dir)=>{const b=best.get(n.key);if(b&&b.c<=c)return;const e={n,c,L,p,dir,done:0,h:Math.abs(n.x-gx)+Math.abs(n.z-gz)};best.set(n.key,e);open.push(e)};
    const gp=pose(g.ax,g.k,g.s,1,0,{}),gx=gp.x,gz=gp.z;
    if(A)put(A.n,A.a+risk(A.n.x,A.n.z),A.a,null,v.dir);if(B)put(B.n,B.a+110+risk(B.n.x,B.n.z),B.a,null,-v.dir);
    let end=null;for(let it=0;it<260&&open.length;it++){let q=0;for(let i=1;i<open.length;i++)if(open[i].c+open[i].h<open[q].c+open[q].h)q=i;const e=open[q];open[q]=open[open.length-1];open.pop();if(e.done||best.get(e.n.key)!==e)continue;e.done=1;
      if(end&&e.c>=end.c)break;const t=ends.get(e.n.key);if(t!==undefined&&(!end||e.c+t<end.c))end={c:e.c+t,e,L:e.L+t};
      for(const w of edges(e.n))put(w.n,e.c+w.c+risk((e.n.x+w.n.x)/2,(e.n.z+w.n.z)/2)+risk(w.n.x,w.n.z)+(e.p&&(e.p.n.i===w.n.i||e.p.n.j===w.n.j)?0:12),e.L+w.L,e,0)}
    if(!end)return null;const path=[];let e=end.e;for(;e;e=e.p){path.unshift(e.n);if(!e.p)return{dir:e.dir,path,L:end.L}}return null}

  // ----- looks: the traffic models with their own paint, a pattern, and roof gear, all in one draw call -----
  const looks=new Map(),shM={};
  const spec=id=>RigKit.TR.find(t=>t.id===(id==='van'?'suv':id))||RigKit.TR[1];
  // roof heights and where the roof starts and ends for each model
  const ROOF={sedan:[1.46,-.45,1.1,.52],suv:[1.7,-.5,2,.6],pickup:[1.88,-.9,.75,.62],van:[1.7,-.5,2,.6]};
  const blk='#151617',grey='#8d9194';
  const KIT={ // t: kit of tubes and boxes, r: [roof y, front z, back z, half width], L: lamps, c: second colour
    rack(t,r){const[y,a,b,w]=r;for(const z of[a+.12,b-.12])t.box(0,y+.06,z,w*2.1,.035,.05,blk);for(const x of[-w,w])t.box(x,y+.07,(a+b)/2,.035,.035,b-a+.1,blk)},
    bar(t,r,L){const y=r[0]+.06,z=r[1]+.22,w=r[3];t.box(0,y,z,w*1.75,.05,.2,blk);for(const x of[-.66,-.24,.24,.66]){t.box(x*w*1.25,y+.07,z,w*.44,.1,.22,'#ff9a2a',{ch:4,s:1.5,r:.25});for(const f of[-1,1])L.push([x*w*1.25,y+.07,z+f*.13,f,.26,3,.45,4])}},
    dome(t,r,L,z=.2){const y=r[0];t.tube([0,y,z],[0,y+.14,z],.13,blk);const g=new T.SphereGeometry(.3,16,8,0,6.3,0,1.75);g.scale(1,.85,1);g.translate(0,y+.22,z);t.add(g,'#eceee9',{r:.4,m:0})},
    whip(t,r,L,col='#ff5a10',x=-1,z){const w=r[3]*1.45*x,zz=z??r[2]+.7,h=r[0]+1.35;t.tube([w,r[0]-.75,zz],[w-.03*x,h,zz+.12],.011,'#d8d8d0');for(let i=0;i<5;i++)t.box(w-.03*x+.02*Math.sin(i*1.2),h-.13-i*.006,zz+.17+i*.075,.008,.24,.077,col,{r:.8,m:0})},
    mast(t,r,L,z=1){const y=r[0];t.tube([.3,y,z],[.3,y+1.15,z],.022,grey);t.tube([-.02,y+1.1,z],[.62,y+1.1,z],.014,grey);for(const x of[-.02,.62]){t.box(x,y+1.2,z,.05,.16,.05,'#e8e8e2')}t.box(.3,y+1.24,z+.1,.02,.13,.3,'#e8e8e2')}, // wind vane and cups
    cage(t,r){const[y,a,b,w]=r;for(let i=0;i<6;i++){const x=(i/5-.5)*2*w;t.tube([x,y-.52,a-1.15],[x,y+.13,a-.02],.012,blk);t.tube([x,y+.13,a-.02],[x,y+.13,b],.012,blk)}for(let i=0;i<8;i++)t.tube([-w,y+.13,a+(b-a)*i/7],[w,y+.13,a+(b-a)*i/7],.012,blk);for(let i=1;i<4;i++)t.tube([-w,y+.13-.65*i/4,a-.02-1.13*i/4],[w,y+.13-.65*i/4,a-.02-1.13*i/4],.012,blk);for(const x of[-w,w])for(const z of[a+.1,b-.1])t.tube([x,y-.02,z],[x,y+.13,z],.016,blk)},
    guard(t,r,L,z=-2.42){for(const x of[-.42,.42])t.tube([x,.4,z],[x*.95,.98,z+.06],.032,blk);for(const y of[.6,.95])t.tube([-.62,y,z+.02],[.62,y,z+.02],.03,blk);for(const x of[-.3,.3]){t.tube([x,.78,z-.06],[x,.78,z+.02],.09,blk);t.tube([x,.78,z-.068],[x,.78,z-.058],.076,'#fff2dc',{ch:1,s:2.4,r:.1});L.push([x,.78,z-.1,-1,.4,3,.9,1])}},
    chair(t,r){const y=r[0]+.09,z=.5,x=.18;for(const s of[-.24,.24]){t.tube([x+s,y+.02,z-.35],[x+s,y+.3,z+.4],.014,'#c9ccc8');t.tube([x+s,y+.3,z-.35],[x+s,y+.02,z+.4],.014,'#c9ccc8')}for(let i=0;i<5;i++)t.box(x,y+.1+i*.035,z-.2+i*.12,.5,.012,.07,i%2?'#f2efe2':'#2f7d4a',{r:.9,m:0});t.box(-.3,y+.13,.35,.34,.26,.5,'#b5321f',{r:.5,m:0});t.box(-.3,y+.28,.35,.36,.05,.52,'#eeeae0',{r:.5,m:0})}, // lawn chair and a cooler
    sock(t,r){const y=r[0],z=.9;t.tube([.42,y,z],[.42,y+.95,z],.014,'#e6e6e0');for(let i=0;i<5;i++){const g=new T.CylinderGeometry(.115-.013*i,.128-.013*i,.13,10,1,true);g.rotateX(-Math.PI/2);g.translate(.42,y+.9-.012*i*i,z+.09+.13*i);t.add(g,i%2?'#f6f3ea':'#e23d28',{r:.9,m:0})}}, // wind sock
    drum(t,r){for(const x of[-.4,.4]){t.tube([x,1.04,1.95],[x,1.75,1.95],.27,'#3f6b8d');t.tube([x,1.3,1.95],[x,1.33,1.95],.28,blk);t.tube([x,1.74,1.95],[x,1.79,1.95],.1,grey)}t.box(0,1.12,2.45,1.2,.2,.3,'#2b2d2e')}, // sensor barrels in a pickup bed
    high(t,r){const[y,a,b,w]=r;t.box(0,y+.24,(a+b)/2+.12,w*2.12,.52,b-a-.1,'#ffffff',{p:255,m:0,r:.35});t.box(0,y+.52,(a+b)/2+.16,w*1.9,.06,b-a-.4,'#e7e6df',{r:.5,m:0});for(const x of[-w*1.07,w*1.07])t.box(x,y+.27,(a+b)/2+.3,.012,.24,(b-a)*.55,'#14181a',{r:.12,m:0});for(let i=0;i<5;i++)t.box(.32,.95+i*.27,b+.36,.36,.03,.03,grey);for(const x of[.14,.5])t.tube([x,.85,b+.36],[x,2.2,b+.34],.014,grey)}};
  // join the car and its gear: same vertex channels, so it stays one mesh
  function join(id,parts){
    const b=RigKit.trafficGeo(spec(id)),t=RigKit.kit(),L=[],r=ROOF[id]||ROOF.suv;if(id==='van')KIT.high(t,r,L);const r2=id==='van'?[r[0]+.52,r[1]+.2,r[2],r[3]]:r;
    for(const p of parts){const[n,...a]=Array.isArray(p)?p:[p];KIT[n]&&KIT[n](t,r2,L,...a)}
    if(!t.L.length)return{g:b,L};const k=t.geo(),nb=b.attributes.position.count,nk=k.attributes.position.count,g=new T.BufferGeometry();
    for(const n of['position','normal','aC','aM','aE','aW']){const A=b.attributes[n],z=A.itemSize,a=new A.array.constructor((nb+nk)*z);a.set(A.array);const q=k.attributes[n];
      if(n==='normal')for(let i=0;i<nk;i++)for(let c=0;c<3;c++)a[(nb+i)*4+c]=q.array[i*3+c]*32767;else if(q)a.set(q.array,nb*z);g.setAttribute(n,new T.BufferAttribute(a,z,A.normalized))}
    const bi=b.index.array,I=new Uint32Array(bi.length+nk);I.set(bi);for(let i=0;i<nk;i++)I[bi.length+i]=nb+i;g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return{g,L}}
  const cut=s=>{RigKit.trafficCut(s);s.fragmentShader=s.fragmentShader.replace('void main() {',RigKit.LIVERY+'void main() {').replace('mix(vC.rgb,uCol,step(.4,vE.z))','mix(vC.rgb,livery(vO,vOn,mk),step(.4,vE.z))').replace('diffuseColor.rgb=mix(mix(','float mk;diffuseColor.rgb=mix(mix(')};
  const paint=(l,seed)=>{const u={uCol:{value:C(l.c)},uCol2:{value:C(l.c2)},uLiv:{value:l.pat??4},uDirt:{value:l.dirt??.7},uSeed:{value:seed},uDent:{value:0},uTailR:{value:new T.Vector4()},uWork:{value:new T.Vector4()},uWorkD:RigKit.own.uWorkD,uSpin:{value:0},uFin:RigKit.own.uFin,uShift:{value:0}};
    const m=Q.tier<1?new T.MeshStandardMaterial({}):new T.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.04});m.userData.u=u;return RigKit.hook(m,'chase'+(Q.tier<1?0:1),u,cut)};
  // cars are kept by look, so that a second chase reuses them
  function mesh(v){
    const l=v.look,key=v.veh+JSON.stringify(l);let m=(looks.get(key)||[]).find(q=>!q.userData.used);
    if(!m){const t=spec(v.veh),{g,L}=join(v.veh,l.kit||[]),d=RigKit.decode(t.id),f=t.front,k=t.back,seed=HS(key.length,l.c.length+(ids|0),5);m=new T.Group();
      const b=new T.Mesh(g,paint(l,seed));caster(b);m.add(b);shM[t.id]??=new T.MeshBasicMaterial({map:d.sh.t,color:0,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
      const sh=new T.Mesh(d.sh.g,shM[t.id]);sh.position.y=.05;sh.renderOrder=1;m.add(fx(sh));const p=new T.Mesh(d.dec,RigKit.pics);p.renderOrder=3;m.add(p);
      const lamps=[[f[0],f[1],f[2],-1,.6,5,1.5,1],[-f[0],f[1],f[2],-1,.6,5,1.5,1],[k[0],k[1],k[2],1,.34,3.4,.55,2],[-k[0],k[1],k[2],1,.34,3.4,.55,2],...L],gl=RigKit.glare(lamps,RigKit.glareT);m.add(gl);
      let lx=0,lz=0;b.onBeforeRender=(r,s,c)=>{if(c!==cam)return;const P=m.position,D=Math.hypot(P.x-lx,P.z-lz);lx=P.x;lz=P.z;const u=b.material.userData.u;if(D<9)u.uSpin.value=(u.uSpin.value-D/t.r)%6.2832;if(m.userData.spin)u.uSpin.value-=.7;const q=Math.hypot(P.x-cam.position.x,P.z-cam.position.z);p.visible=q<45;sh.visible=q<260&&!m.userData.fly};
      m.rotation.order='YXZ';m.userData={body:b,dec:p,look:l,seed};if(!looks.has(key))looks.set(key,[]);looks.get(key).push(m)}
    m.userData.used=1;return m}
  Q.on.push(()=>{for(const a of looks.values())for(const m of a){const b=m.userData.body,o=b.material;b.material=paint(m.userData.look,m.userData.seed);o.dispose();m.userData.dec.material=RigKit.pics}});
  function showCar(v,want){if(want&&!v.m){v.m=mesh(v);scene.add(v.m)}else if(!want&&v.m){scene.remove(v.m);v.m.userData.used=0;v.m=null}}
  const _p={};
  function drawCar(v){const m=v.m,s=Math.sin(v.yaw),c=-Math.cos(v.yaw);m.position.set(v.x,v.y,v.z);m.rotation.y=-v.yaw+(v.bump>0?Math.sin(v.bump*14)*.1*v.bump:0);
    m.rotation.x=Math.atan((hgt(v.x+s*2,v.z+c*2)-hgt(v.x-s*2,v.z-c*2))/4)+(v.pit||0);m.rotation.z=Math.atan((hgt(v.x+c,v.z-s)-hgt(v.x-c,v.z+s))/2)+(v.rol||0);m.userData.spin=v.state==='stuck'&&v.rev>0;m.userData.fly=v.air>0}

  // ----- what is in the way -----
  // place of a world point on the road v is driving: al metres ahead, lat metres right of the middle
  const _r={al:0,lat:0};
  function onMine(v,x,z){if(v.ax==='x'){_r.al=(x-v.s)*v.dir;_r.lat=(z-rz(v.k,x))*v.dir}else{_r.al=(z-v.s)*v.dir;_r.lat=-(x-rx(v.k,z))*v.dir}return _r}
  // calls f(ahead, lat, speed along my road, half length, thing) for everything within R metres
  function others(v,R,f){const fx=Math.sin(v.yaw),fz=-Math.cos(v.yaw);
    for(const c of cars){if(!c.x||Math.abs(c.x-v.x)+Math.abs(c.z-v.z)>R*1.45)continue;const q=onMine(v,c.x,c.z);if(Math.abs(q.al)<R)f(q.al,q.lat,(Math.sin(c.yaw)*fx-Math.cos(c.yaw)*fz)*c.v,c.m.userData.len,c)}
    for(const c of list){if(c===v||c.air>0||Math.abs(c.x-v.x)+Math.abs(c.z-v.z)>R*1.45)continue;const q=onMine(v,c.x,c.z);if(Math.abs(q.al)<R)f(q.al,q.lat,(Math.sin(c.yaw)*fx-Math.cos(c.yaw)*fz)*c.sp,c.len,c)}
    if(P0.air<=0&&Math.abs(P0.x-v.x)+Math.abs(P0.z-v.z)<R*1.45){const q=onMine(v,P0.x,P0.z);if(Math.abs(q.al)<R)f(q.al,q.lat,P0.vx*fx+P0.vz*fz,2.7,P0)}}
  // is the crossing n about to be used by somebody from another road?
  function busy(v,n,d,turn){const tm=d/Math.max(v.sp,7);let b=false;const chk=(x,z,vx,vz,me)=>{if(b)return;const dx=n.x-x,dz=n.z-z,D=Math.hypot(dx,dz);if(D>95)return;const w=vx*dx+vz*dz,sp=Math.hypot(vx,vz);if(D<11){b=!me;return}if(sp<2||w<=0)return;const t=(D-9)/sp;if(Math.abs(t-tm)<1.9||turn&&t<2.6&&d<30)b=true};
    for(const c of cars)if(c.x&&(c.ax!==v.ax||turn&&c.dir!==v.dir&&c.k===v.k))chk(c.x,c.z,Math.sin(c.yaw)*c.v,-Math.cos(c.yaw)*c.v);
    for(const c of list)if(c!==v&&c.state==='driving'&&(c.turn||c.ax!==v.ax||turn&&c.dir!==v.dir)&&(c.id<v.id||c.turn))chk(c.x,c.z,Math.sin(c.yaw)*c.sp,-Math.cos(c.yaw)*c.sp);
    if(P0.air<=0){const r=P0.road;if(r&&(r.ax!==v.ax||turn&&Math.sin(P0.yaw)*Math.sin(v.yaw)+Math.cos(P0.yaw)*Math.cos(v.yaw)<0))chk(P0.x,P0.z,P0.vx,P0.vz)}return b}

  // ----- driving -----
  function curve(v,ax,k,s,dir,lat,sp){const e=pose(ax,k,s,dir,lat,{}),D=Math.hypot(e.x-v.x,e.z-v.z),back=Math.abs(angd(v.yaw,e.yaw))>2.4,h=D*(back?.95:.5);
    const t=v.turn={ax,k,s,dir,lat,sp,t:0,p:[v.x,v.z,v.x+Math.sin(v.yaw)*h,v.z-Math.cos(v.yaw)*h,e.x-Math.sin(e.yaw)*h,e.z+Math.cos(e.yaw)*h,e.x,e.z],L:0};let px=v.x,pz=v.z;for(let i=1;i<=8;i++){const q=bez(t.p,i/8);t.L+=Math.hypot(q[0]-px,q[1]-pz);px=q[0];pz=q[1]}}
  const _b=[0,0];function bez(p,t){const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;_b[0]=a*p[0]+b*p[2]+c*p[4]+d*p[6];_b[1]=a*p[1]+b*p[3]+c*p[5]+d*p[7];return _b}
  function aim(v,g){const r=route2(v,g);if(!r)return false;v.spot=g;v.path=r.path;v.far=r.L;v.ut=r.dir!==v.dir;if(v.state==='parked'){v.state='driving';v.out=0}return true}
  const ease=(v,to,up,dn,dt)=>{v.sp=v.sp<to?Math.min(to,v.sp+up*dt):Math.max(to,v.sp-dn*dt)};
  function drive(v,dt,near){
    const back=v.far2>.5&&(v.x-P0.x)*Math.sin(P0.yaw)-(v.z-P0.z)*Math.cos(P0.yaw)<0,hot=near&&!back?v.far2>.15?1.5:1:2.6; // out of sight, or catching up with the player: quicker on the gas, the brake and in corners
    if(v.turn){const t=v.turn;ease(v,t.sp*(near?1:1.9),4*hot,7*hot,dt);t.t=Math.min(1,t.t+Math.max(v.sp,1.5)*dt/t.L);const q=bez(t.p,t.t),x=q[0],z=q[1],w=bez(t.p,Math.min(1,t.t+.06)),dx=w[0]-x,dz=w[1]-z;if(t.t<.97&&dx*dx+dz*dz>1e-5)v.yaw=Math.atan2(dx,-dz);v.x=x;v.z=z;
      if(t.t>=1){v.ax=t.ax;v.k=t.k;v.s=t.s;v.dir=t.dir;v.lat=t.lat;v.latV=0;v.turn=null}return}
    const h=hw(v.k,v.ax,v.s),lane=h*.48,g=v.spot;let vt=(isHi(v.k,v.ax,v.s)?v.vh:v.vg)*(near?1:v.rush),want=lane,lim=99;
    if(v.far2>0){vt=Math.min(back||!near?92:Math.max(60,P0.sp+9),vt*(1+v.far2*1.3));}
    if(!g){v.sp=0;return}
    // the next crossing: turn there, or roll through
    while(!v.ut&&v.path.length&&(cd(v.ax,v.path[0])-v.s)*v.dir<-1)v.path.shift();
    const n=v.path[0];let dg=1e9,turning=false;
    if(v.ut){vt=Math.min(vt,5);want=h+.9;const clear=!near||(v.utT=(v.utT||0)+dt)>9||!blocked(v,75);if(v.sp<6&&Math.abs(v.lat-want)<1&&clear){v.utT=0;v.ut=false;curve(v,v.ax,v.k,v.s+v.dir*3,-v.dir,lane,5);return}if(!clear&&Math.abs(v.lat-want)<1)vt=0}
    else if(n){const d=(cd(v.ax,n)-v.s)*v.dir,m=v.path[1];let ax,dir;
      if(m){ax=m.i===n.i?'x':'z';dir=Math.sign(cd(ax,m)-cd(ax,n))}else{ax=g.ax;dir=Math.sign(g.s-cd(ax,n))||1}
      const k=ax==='x'?n.i:n.j;turning=ax!==v.ax;const right=(v.ax==='x')===(v.dir===dir),h2=turning?hw(k,ax,cd(ax,n)+dir*30):h,E=h2+(turning&&right?3.5:7.5);if(!turning&&dir!==v.dir&&d<60){v.ut=true;return}
      if(turning)vt=Math.min(vt,Math.sqrt((right?62:90)+(v.kind==='crew'?12:9)*hot*Math.max(0,d-E)));
      if(near&&d<70&&d>E-6){if(busy(v,n,d,turning)&&(v.wait=(v.wait||0)+dt)<7)vt=Math.min(vt,Math.sqrt(9*Math.max(0,d-E-1.5)))}else if(d>90)v.wait=0;
      if(turning&&d<=E&&(v.sp<14||!near)){const o=h+(right?3.5:7.5);curve(v,ax,k,cd(ax,n)+dir*o,dir,h2*.48,right?7.5:9.5);v.path.shift();v.wait=0;return}}
    else dg=(g.s-v.s)*v.dir;
    // the end of the trip: pull onto the shoulder and stop
    if(dg<1e8){if(dg<-16){v.ut=true;v.lost=(v.lost||0)+1;return}
      if(!v.tail){const pl=h+1.45,beside=near&&dg<46&&v.lat<h+.4&&sideBusy(v,pl,1);if(dg<46&&!beside)want=pl;const in_=Math.abs(v.lat-pl)<1||!near;vt=Math.min(vt,Math.max(in_?0:3.2,Math.sqrt(7*hot*Math.max(0,dg))));if(in_&&(dg<.9||dg<4&&v.sp<.4)){v.sp=0;v.state='parked';v.rest=0;v.lost=0;v.latV=0;return}}
      else vt=Math.min(vt,Math.max(0,v.tailSp+dg*.35))}
    // slower things ahead: queue, or pass when the other lane is free
    if(near){let gap=1e9,ls=0,lh=0,thing=null;const mine=v.pass?-lane:want;
      others(v,80,(al,lat,sp,hl,o)=>{if(al<=0||o.id!==undefined&&o.turn&&al<4)return;const w=o===P0?2.5:2.25;if(Math.abs(lat-v.lat)<w||Math.abs(lat-mine)<w&&al>hl+v.len-1){const q=al-hl-v.len;if(q<gap){gap=q;ls=sp;lh=hl;thing=o}}});
      if(gap<70){const lsp=Math.max(0,ls);lim=lsp+(gap-5-lsp*.25)*.7;if(gap<2)lim=Math.min(lim,ls<-1?0:lsp*.6);
        if(!v.pass&&!v.ut&&vt>lsp+3.5&&gap<34&&ls>=0&&dg>150&&(!n||(cd(v.ax,n)-v.s)*v.dir>95+v.sp*2)&&thing&&!thing.pass&&!blocked(v,110+v.sp*5,gap+lh*2+v.len))v.pass=thing}
      if(v.pass){want=-lane;const o=v.pass,q=onMine(v,o.x,o.z),al=q.al,hl=o.len||(o.m?o.m.userData.len:2.7);vt=Math.max(vt,(o.v||Math.abs(o.sp||0))+7);if(al<-(hl+v.len+4)&&!sideBusy(v,lane)||Math.abs(al)>90){v.pass=null;want=lane}
        else if(al>hl+v.len&&blocked(v,120)){v.pass=null;want=lane}else if(blocked(v,60)){lim=Math.min(lim,al<0?99:0)}}
      // stuck behind something for a while: creep round it on the shoulder
      if(v.sp<1.2&&vt>3&&lim<1.5)v.jam=(v.jam||0)+dt;else if(v.jam>0)v.jam=Math.max(0,v.jam-dt*.35);if(v.jam>5){want=v.lat>h&&v.out!==undefined?lane:h+1.2;lim=Math.max(lim,Math.abs(v.lat-want)<1.2?6:gap>1?1.5:0);v.pass=null;if(v.jam>5.2&&v.sp>4)v.jam=Math.max(5.01,v.jam)}
      // leaving the shoulder: wait for a hole in the traffic
      if(v.out!==undefined&&v.out<6){v.out+=dt;if(v.lat>h&&!v.ut){if(sideBusy(v,lane)&&v.out<5.5){lim=0;want=v.lat}else v.out=6}}}
    ease(v,Math.max(0,Math.min(vt,lim)),v.ac*hot,lim<vt?11:6.5*hot,dt);
    v.s+=v.dir*v.sp*dt;
    // drift across the road like a car, never sideways
    const mx=Math.min(3.4,v.sp*.24),lw=cl((want-v.lat)*1.1,-mx,mx);v.latV+=(lw-v.latV)*(1-Math.exp(-dt*3));if(Math.abs(v.latV)>mx)v.latV=Math.sign(v.latV)*mx;v.lat+=v.latV*dt;
    pose(v.ax,v.k,v.s,v.dir,v.lat,_p);v.x=_p.x;v.z=_p.z;v.yaw=_p.yaw+Math.atan2(v.latV,Math.max(v.sp,3))}
  // somebody in the oncoming lane within R metres, or no room to come back in after skip metres
  function blocked(v,R,skip=0){const ln=hw(v.k,v.ax,v.s)*.48;let b=false;others(v,R,(al,lat,sp,hl,o)=>{if(o===v.pass)return;if(al>-6&&Math.abs(lat+ln)<2.6)b=true;if(skip&&al>skip&&al<skip+20&&Math.abs(lat-ln)<2.2)b=true});return b}
  const sideBusy=(v,lat,still)=>{let b=false;others(v,46,(al,q,sp,hl)=>{if(Math.abs(q-lat)<2.3&&(Math.abs(al)<hl+v.len+1.5||!still&&al<0&&al+Math.max(0,sp-v.sp-3)*3>-hl-v.len-3))b=true});return b};

  // ----- where to stand: a point on a road at a good distance from a storm -----
  function spotFor(v,s){
    const o=s.tor||s,want=v.view,eta=cl(Math.hypot(o.x-v.x,o.z-v.z)/26,0,45)*.7,cx=o.x+s.vx*s.v*eta,cz=o.z+s.vz*s.v*eta,safe=(s.tor?s.tor.o.f[0]*2:60)+150;const c=[];
    const a0=rnd(6.283);for(let i=0;i<12;i++)for(const m of[1,1.4]){const a=a0+i*.5236,px=cx+Math.cos(a)*want*m,pz=cz+Math.sin(a)*want*m;
      for(const h of[0,Math.PI/2]){const r=roadAt(px,pz,h);if(!r)continue;const g={ax:r.ax,k:r.k,s:r.ax==='x'?px:pz},w=on(g.ax,g.k,g.s);if(!fin(w))continue;const x=r.ax==='x'?px:w,z=r.ax==='x'?w:pz,D=Math.hypot(x-cx,z-cz);if(D<safe)continue;
        const ahead=((x-cx)*s.vx+(z-cz)*s.vz),off=Math.abs((x-cx)*s.vz-(z-cz)*s.vx);
        let q=Math.abs(D-want)*1.1+(Math.abs(x-v.x)+Math.abs(z-v.z))*.3+rnd(90);if(ahead>0&&off<safe*1.1)q+=420;q+=inCore(x,z)*(v.hail?-150:420);if(v.side!==undefined)q+=Math.abs(angd(v.side,Math.atan2(z-cz,x-cx)))*160;c.push({g,q,x,z})}}
    c.sort((a,b)=>a.q-b.q);
    for(const{g}of c.slice(0,10)){for(let t=0;t<6;t++){const d=[0,18,-18,36,-36,54][t],q={...g,s:g.s+d};if(!isRoad(q.ax,q.k,q.s))continue;let ok=true;for(const e of[-1,1]){const n=nextNode(q.ax,q.k,q.s,e,-1);if(n&&n.a<30)ok=false}
        for(const o of list)if(o!==v&&o.spot&&o.spot.ax===q.ax&&o.spot.k===q.k&&Math.abs(o.spot.s-q.s)<17)ok=false;if(ok)return q}}
    return null}
  // which storm a driver likes: close, and about to do something
  function likes(v){let b=null;for(const s of storms){if(!s||s.st==='die')continue;const o=s.tor||s,D=Math.hypot(o.x-v.x,o.z-v.z),left=s.dur-s.t;let q=D*.8+(s.st==='tor'?(left<16?1300:0):s.st==='rot'?620-v.skill*260:1500)+HS(s.k,v.id,3)*500*(1.2-v.skill)-(v.on===s.k?380:0);
      for(const c of list)if(c!==v&&c.kind==='rival'&&c.on===s.k)q+=260;if(!b||q<b.q)b={q,s}}return b&&b.s}
  function think(v){
    v.tail=false;
    if(v.goal==='player'){ // follow: hang back a few lengths, pull over when the player stops
      const r=P0.road||roadAt(P0.x,P0.z,P0.yaw),s0=r.ax==='x'?P0.x:P0.z,dir=r.ax==='x'?(Math.sin(P0.yaw)>0?1:-1):(Math.cos(P0.yaw)>0?-1:1),D=Math.hypot(P0.x-v.x,P0.z-v.z),slow=Math.abs(P0.sp)<2.5;
      const back=slow?17+(v.id%3)*14:34+(v.id%3)*16;let s=s0-dir*back;if(!isRoad(r.ax,r.k,s))s=s0;v.far2=cl((D-130)/260,0,1.6);
      if(slow&&v.state==='parked'&&D<75)return;
      const onIt=v.ax===r.ax&&v.k===r.k&&v.dir===dir&&!v.turn;v.tail=!slow;v.tailSp=Math.max(0,P0.sp);
      if(!slow&&onIt&&(s-v.s)*dir<8){v.spot={ax:r.ax,k:r.k,s:v.s+v.dir*Math.max(1,(s-v.s)*dir+8)};v.path=[];v.ut=false;v.tailSp=Math.max(0,P0.sp-3);if(v.state==='parked'){v.state='driving';v.out=0}return}
      if(!v.turn&&!v.ut)aim(v,{ax:r.ax,k:r.k,s:slow?s:s0+dir*6});return}
    v.far2=0;const fixed=typeof v.goal==='number',s=fixed&&storms[v.goal]?storms[v.goal]:likes(v);if(!s)return;
    const o=s.tor||s,D=Math.hypot(o.x-v.x,o.z-v.z),new_=v.on!==s.k||v.cy!==s.cy;
    if(v.state==='parked'){v.rest+=v.tk;let bad=risk(v.x,v.z)>0||D>v.view*1.9+140||D<v.view*.42;const ah=(v.x-o.x)*s.vx+(v.z-o.z)*s.vz,off=Math.abs((v.x-o.x)*s.vz-(v.z-o.z)*s.vx);if(s.tor&&ah>0&&ah<330&&off<130)bad=true; // it is coming this way
      if(!bad&&(!new_||v.rest<9))return;if(bad&&v.rest<3&&risk(v.x,v.z)<=0)return}
    else if(!new_&&v.spot&&!v.lost){v.age+=v.tk;const p=pose(v.spot.ax,v.spot.k,v.spot.s,1,0,{}),d=Math.hypot(p.x-o.x,p.z-o.z);if(d<v.view*1.8+120&&d>v.view*.45&&risk(p.x,p.z)<=0&&v.age<40)return}
    if(v.turn)return;v.lost=0;v.on=s.k;v.cy=s.cy;v.age=0;for(let i=0;i<2;i++){const g=spotFor(v,s);if(g&&aim(v,g))return}if(!v.spot)v.state='parked'}

  // ----- one driver, one step -----
  function fling(v,dt){v.air-=dt;const p=1-v.air/2.3;v.x=mix(v.fx,v.tx,p);v.z=mix(v.fz,v.tz,p);v.yaw+=dt*4.6;v.rol=Math.sin(p*9)*1.1*(1-p);v.y=hgt(v.x,v.z)+Math.sin(p*Math.PI)*24;
    if(v.air<=0){v.rol=0;v.air=0;landOn(v,v.x,v.z,v.yaw);v.lat=hw(v.k,v.ax,v.s)+2.6;stick(v,14);if(v.m)for(let i=0;i<14;i++)puff(v.x,hgt(v.x,v.z)+.5,v.z,rnd(-7,7),rnd(1,5),rnd(-7,7),1,5,1.1,DAYS[G.day].dust,.6)}}
  function landOn(v,x,z,yaw){const r=roadAt(x,z,yaw);v.ax=r.ax;v.k=r.k;v.s=r.ax==='x'?x:z;v.dir=r.ax==='x'?(Math.sin(yaw)>=0?1:-1):(Math.cos(yaw)>=0?-1:1);v.lat=hw(v.k,v.ax,v.s)*.48;v.latV=0;v.turn=null;v.pass=null;v.ut=false;v.path=[];v.spot=null;pose(v.ax,v.k,v.s,v.dir,v.lat,_p);v.x=_p.x;v.z=_p.z;v.yaw=_p.yaw;v.y=hgt(v.x,v.z)}
  function stick(v,secs=55){v.state='stuck';v.sp=0;v.turn=null;v.pass=null;v.stuckT=secs;v.rev=0;v.revT=1.5}
  function free(v){if(v.state!=='stuck')return;v.state='driving';v.spot=null;v.on=-1;v.pit=v.rol=0;v.lat=hw(v.k,v.ax,v.s)+1.2;v.out=0;v.think=0}
  function step1(v,dt){
    const D=Math.hypot(v.x-P0.x,v.z-P0.z),near=D<VIEW;v.dist=D;showCar(v,near);
    if(!near){v.wt+=dt;if((frameN+v.id)%10&&v.wt<.4)return;dt=v.wt;v.wt=0;if(v.goal==='player'&&D>1200){const f=P0.yaw+Math.PI,x=P0.x+Math.sin(f)*900,z=P0.z-Math.cos(f)*900;landOn(v,x,z,P0.yaw);v.sp=20}}
    if(v.bump>0)v.bump-=dt;if(v.air>0){fling(v,dt);if(v.m)drawCar(v);return}
    for(const s of storms){const t=s&&s.tor;if(!t||t.str<.5)continue;const d=Math.hypot(t.x-v.x,t.z-v.z);if(d<t.o.f[0]*.9+4){const a=Math.atan2(v.z-t.z,v.x-t.x)+1.3,r=t.o.f[0]*2.2+120;v.air=2.3;v.fx=v.x;v.fz=v.z;v.tx=t.x+Math.cos(a)*r;v.tz=t.z+Math.sin(a)*r;v.turn=null;Mods.run('packToss',v);return}}
    if(v.state==='stuck'){v.stuckT-=dt;v.revT-=dt;if(v.revT<0){v.revT=rnd(2.5,5);v.rev=rnd(.7,1.5)}v.rev-=dt;const h=hw(v.k,v.ax,v.s),l=v.air0||h+3;v.lat+=(l-v.lat)*Math.min(1,dt*3);pose(v.ax,v.k,v.s,v.dir,v.lat,_p);v.x=_p.x;v.z=_p.z;v.yaw=_p.yaw+.24;v.rol=.07;v.pit=-.05+(v.rev>0&&!calm?Math.sin(v.rev*31)*.008:0);v.y=hgt(v.x,v.z)-.14;
      if(v.m&&D<240&&v.rev>0&&Math.random()<dt*(Q.tier?12:5))puff(v.x-Math.sin(v.yaw)*2.3+rnd(-.7,.7),v.y+.3,v.z+Math.cos(v.yaw)*2.3,-Math.sin(v.yaw)*rnd(3,7),rnd(2,5),Math.cos(v.yaw)*rnd(3,7),.35,1,.9,'#5a4632',.75);if(v.stuckT<0)free(v)}
    else{v.tk=v.goal==='player'?.5:1.1;v.think-=dt;if(v.think<0){v.think=v.tk;think(v)}if(v.state==='driving'){const q=near?1:Math.max(1,Math.ceil(v.sp*dt/6));for(let i=0;i<q&&v.state==='driving';i++)drive(v,dt/q,near)}v.y=hgt(v.x,v.z);
      if(v.m&&v.sp>9&&D<230&&!isHi(v.k,v.ax,v.s)&&Math.random()<dt*(Q.tier?9:4)*cl(v.sp/20))puff(v.x-Math.sin(v.yaw)*2,v.y+.3,v.z+Math.cos(v.yaw)*2,rnd(-1.5,1.5),rnd(.6,2),rnd(-1.5,1.5),.5,4.2,rnd(.6,1.1),DAYS[G.day].dust,.34)}
    if(v.m)drawCar(v);if(D<9&&P0.air<=0)touchCar(v)}
  // bumping into another chaser: a nudge, never a wreck
  function touchCar(v){const k=P0,s=Math.sin(v.yaw),c=-Math.cos(v.yaw),dx=k.x-v.x,dz=k.z-v.z,al=dx*s+dz*c,q=-dx*c+dz*s,L=v.len+2.2,w=v.wid+1.05;if(Math.abs(al)>=L||Math.abs(q)>=w)return;
    const rel=Math.hypot(k.vx-s*v.sp,k.vz-c*v.sp);if(!(v.bump>0)){v.bump=1.2;if(rel>6){hurt(cl(rel/90)*.2*(1-crew().arm*.6));Snd.crash(cl(rel/45));k.shake=1;for(let i=0;i<7;i++)puff(k.x,k.y+1,k.z,rnd(-6,6),rnd(1,6),rnd(-6,6),.3,2,.6,'#cfc9ba',.8);Mods.run('packBump',v,rel)}k.vx=mix(k.vx,s*v.sp,.6);k.vz=mix(k.vz,c*v.sp,.6);v.sp*=.8}
    if(w-Math.abs(q)<L-Math.abs(al)+1.5){const g=Math.sign(q)||1;k.x-=c*g*(w-Math.abs(q))*.6;k.z+=s*g*(w-Math.abs(q))*.6}else{const g=Math.sign(al)||1;k.x+=s*g*(L-Math.abs(al))*.6;k.z+=c*g*(L-Math.abs(al))*.6}}

  const VIEWS=[820,300]; // metres from the storm for a careful and for a bold driver
  function add(o={}){
    const sk=cl(o.skill??.5),t=spec(o.veh||'suv'),v={id:++ids,name:o.name||'Chaser',kind:o.kind||'rival',veh:o.veh||'suv',col:o.col||'#d9dad6',skill:sk,goal:o.goal??null,state:'driving',look:{c:o.paint||o.col||'#d9dad6',c2:o.col2||'#17191b',pat:o.pat??5,dirt:o.dirt??.7,kit:o.kit||['bar','dome',['whip',o.col||'#ff5a10']]},
      len:t.len,wid:t.wid,view:o.view??mix(VIEWS[0],VIEWS[1],sk),vh:mix(24,33,sk)*(o.fast||1),vg:mix(17,26,sk)*(o.fast||1),rush:1.2+sk*.25,ac:mix(3.5,6.5,sk),hail:!!o.hail,x:0,z:0,y:0,yaw:0,sp:0,park:false,turn:null,pass:null,path:[],spot:null,on:-1,cy:-1,age:0,think:rnd(.1,.8),tk:1,wt:0,rest:0,far2:0,air:0,bump:0,latV:0,dist:0,m:null,remove(){drop(v)}};
    if(o.kind==='crew')v.rush=1.5;
    const a=P0.yaw+rnd(-2.6,2.6),r=rnd(500,1100),x=o.x??P0.x+Math.sin(a)*r,z=o.z??P0.z-Math.cos(a)*r;landOn(v,x,z,o.yaw??(Math.random()*4|0)*Math.PI/2);v.sp=o.sp??12;
    Object.defineProperty(v,'park',{get(){return v.state==='parked'},set(q){if(q&&v.state==='driving'&&!v.turn){v.spot={ax:v.ax,k:v.k,s:v.s+v.dir*(12+v.sp*v.sp/6)};v.path=[];v.ut=false}},enumerable:true});
    list.push(v);return v}
  function drop(v){const i=list.indexOf(v);if(i>=0)list.splice(i,1);showCar(v,false)}
  const clear=()=>{while(list.length)drop(list[0]);graph.clear()};
  // traffic: how much a car should slow for a chaser in front of it, 1 is not at all
  function hold(c){const v0=c.v0||c.v;let w=1;
    for(const o of cars){if(o===c||o.ax!==c.ax||o.k!==c.k||o.dir!==c.dir||!o.x)continue;const al=(o.s-c.s)*c.dir,L=c.m.userData.len+o.m.userData.len;if(al>0&&al<60&&o.v<v0)w=Math.min(w,Math.max(cl((al-L-4)/34),cl(o.v/v0)*(al>L+3?1:.5)))}
    for(const v of list){const dx=v.x-c.x,dz=v.z-c.z;if(v.air>0||Math.abs(dx)+Math.abs(dz)>95)continue;const X=c.ax==='x',al=(X?dx:dz)*c.dir;if(al<=0||al>70)continue;const lat=X?(v.z-rz(c.k,v.x))*c.dir:-(v.x-rx(c.k,v.z))*c.dir;if(Math.abs(lat-c.lane)>2.4)continue;const s=(Math.sin(v.yaw)*Math.sin(c.yaw)+Math.cos(v.yaw)*Math.cos(c.yaw))*v.sp;if(s<v0)w=Math.min(w,Math.max(cl((al-c.m.userData.len-v.len-4)/34),cl(s/v0)*.96*(al>c.m.userData.len+v.len+3?1:.5)))}
    return w}
  Mods.add({begin(){clear()},tick(){if(!G.on&&list.length)clear()},step(dt){frameN++;if(list.length)for(const c of cars)if(c.x){const w=hold(c);if(w<1||c.v0){c.v0??=c.v;c.v=c.v0*w}}
    for(let i=list.length-1;i>=0;i--)step1(list[i],dt)}});
  return{list,prop:(veh,look)=>mesh({veh,look:{c2:'#ffffff',pat:4,dirt:.9,kit:[],...look}}),add,clear,stick,free,landOn,pose,others,
    hold}})();
Mods.add({init(){setTimeout(()=>{if(window.dryline)dryline.Pack=Pack},0)}});
