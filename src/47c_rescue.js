// give daylight back, as thanks for stopping
const sun=s=>{G.t=Math.max(0,Math.min(G.len-6,G.t)-s);if(G.len-G.t>62)G.late=0};
// ===== Helping out: after a tornado lifts, somebody down the road may need a hand =====
// Everybody can do it: an H on the radar marks the place. Stop there for a few seconds. Homes are wrecked, but nobody is ever hurt.
// Stopping must never cost the player the chase, so the clock stands still while you help, and you get daylight back for it.
// The rescue kit makes it twice as fast and worth more.
const Rescue=(()=>{
  const ITEM={id:'aid',n:'Rescue kit',c:600,p:350,d:'Works by itself: when you stop at an H on your radar, you help twice as fast, for double the hype and more daylight.'};
  Field.ITEMS.splice(6,0,ITEM);Field.byId.aid=ITEM;
  // what happened there, what you do, and what they say
  const KIND={
    home:{t:'Their house is gone. They were in the shelter',w:'Finding what can be saved',q:['We heard the warning and went down. Everything else is just stuff.','You found the photo album. That is the one thing I wanted.','Forty years in that house. And every one of us walked out.']},
    roof:{t:'The roof is gone. Everyone is okay',w:'Covering the rooms with tarps',q:['We hid in the bathroom, in the middle of the house. It worked.','The whole roof went. We were downstairs with a mattress over us.']},
    cellar:{t:'The cellar door was stuck. They are fine',w:'Clearing the cellar door',q:['Grandpa dug that cellar in 1951. Best thing he ever built.','We could hear it go right over. Thank you for stopping.']},
    cows:{t:'The fence is down and the cows are out',w:'Bringing the cows back',q:['That one is called Biscuit. She always starts it.','All of them are here. I counted twice.']},
    tree:{t:'A tree is blocking the road',w:'Cutting up the tree',q:['Now the ambulance can get through, if anybody needs it.','I had a saw but no gas. You two are lifesavers.']}};
  const need=()=>Field.own('aid')?4:8,LIGHT=()=>Field.own('aid')?30:15;
  const F={spots:[],done:[],n:0,help:0,T:0,told:0,wait:0,card:0,at:0};let tree=null;
  const build=()=>{if(tree)return;const l=[P(cyl(.34,.5,9,9),'#5b4a38',0,.55,0,0,0,Math.PI/2)];for(let i=0;i<9;i++){const a=HS(i,3,5)*6.28,x=-1-i*.42,L=1.6+HS(i,5,5)*1.7;l.push(P(cyl(.05,.13,L,5),'#66543f',x,.7+Math.abs(Math.sin(a))*L*.35,Math.cos(a)*L*.4,Math.cos(a)*1.1,0,.6))}
    for(let i=0;i<210;i++){const a=HS(i,2,6)*6.28,r=Math.sqrt(HS(i,4,6))*2.3,x=-1.1-HS(i,1,6)*4.6,w=1-Math.abs(x+3.2)/4.2;l.push(P(new T.IcosahedronGeometry(.2+HS(i,8,5)*.3,0),['#3f5a2c','#4d6b33','#2f4522','#5a7440','#466130'][i%5],x,Math.max(.12,1.1+Math.sin(a)*r*w),Math.cos(a)*r*w*1.1,i,i*2,0,1.3,.45,1))}tree=merge(l)};
  // ----- putting a scene beside the road -----
  // frame: o is where the scene stands, a turns it so that its front (+z) faces the road
  function dress(q){const g=q.g=new T.Group(),add=(m,x,z,ry=0,y=0)=>{const c=Math.cos(q.a),s=Math.sin(q.a),X=q.hx+x*c+z*s,Z=q.hz-x*s+z*c;m.position.set(X,hgt(X,Z)+y,Z);m.rotation.y=q.a+ry;m.userData.a0=m.rotation.y;g.add(m);return m},who=(i,x,z,ry=0)=>{const p=add(Ruins.person(i),x,z,ry+Math.PI);q.who.push(p);return p}; // people look along -z
    q.who=[];q.crew=[];q.cars=[];q.cow=[];const car=(veh,c,x,z,ry,flip)=>{const m=Pack.prop(veh,{c});add(m,x,z,ry,flip?1.5:0);m.rotation.x=0;m.rotation.z=flip?Math.PI*.94:0;q.cars.push(m);if(flip)m.userData.fly=1;return m};
    const f=q.real?9:7,out=q.gap; // out: from the scene to the road edge
    if(q.k==='home'){if(!q.real)add(Ruins.mesh('flat'),0,0);who(0,-2,f);who(1,-.9,f+.5,.2);who(2,.1,f+.1,-.2);car('sedan','#8f9aa3',9.5,5,.8,1);car('pickup','#5b6f86',-9,out-2.5,1.5)}
    else if(q.k==='roof'){if(!q.real)add(Ruins.mesh('torn'),0,0);who(0,-1.5,f);who(2,-.3,f+.3,.2);car('suv','#7d3b34',-8.5,out-2.5,1.6)}
    else if(q.k==='cellar'){add(Ruins.mesh('cellar'),4,3);add(Ruins.mesh('flat'),-6,-9,.3);who(1,2.6,6.4,.1);who(0,3.6,6.8,-.1);car('pickup','#a8a294',-7,out-2.5,1.5)}
    else if(q.k==='cows'){who(4,0,out-4);who(2,1.4,out-4.4);car('pickup','#3f5f4a',-7,out-2.5,1.5)}
    else{add(new T.Mesh(tree,Ruins.mesh('cellar').material),0,out+1,1.25);who(2,4,out-2.5);car('pickup','#c9c3b4',8,out-1.5,1.6)}
    const n=1+Math.min(2,Career.on?Crew.active().length:1);for(let i=0;i<n;i++){const p=add(Ruins.person(i%2?5:3),-3+i*2.6+(q.k==='tree'?3:0),(q.k==='tree'?out:f-3.2),i*2);p.visible=false;p.userData.i=i;q.crew.push(p)}
    // amber flashers on the parked car, seen from far away
    q.fl=[-1,1].map(s=>{const m=new T.Mesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:'#ff9d1e'}));const c=q.cars[q.cars.length-1];const a=-c.rotation.y;m.position.set(c.position.x+Math.cos(a)*s*.72-Math.sin(a)*2.35,c.position.y+.85,c.position.z+Math.sin(a)*s*.72+Math.cos(a)*2.35);g.add(m);return m});
    scene.add(g)}
  const drop=q=>{if(!q.g)return;for(const c of q.cars){c.userData.used=0;c.userData.fly=0;c.rotation.set(0,0,0,'YXZ')}for(const m of q.fl){m.geometry.dispose();m.material.dispose()}scene.remove(q.g);q.g=null};
  const herd=q=>{if(q.k!=='cows')return;for(let i=0;i<7;i++){const c=Math.cos(q.a),s=Math.sin(q.a),x=(HS(i,2,q.hx|0)-.5)*26,z=q.ok?-14+HS(i,3,8)*9:q.gap-6+HS(i,3,8)*9,X=q.hx+x*c+z*s,Z=q.hz-x*s+z*c;put(i%2?'cow':'cow2',X,Z,HS(i,4,9)*6,1,0,PAINT.cow[i%6])}for(let i=0;i<5;i++){const c=Math.cos(q.a),s=Math.sin(q.a),x=-10+i*5,X=q.hx+x*c+s*(q.gap-9),Z=q.hz-x*s+c*(q.gap-9);put('fpost',X,Z,q.a,1,0,null,q.ok?0:1.2+HS(i,1,3)*.3)}lodProps(lodAt.x,lodAt.z)};
  const reset=()=>{for(const q of[...F.spots,...F.done])drop(q);Object.assign(F,{spots:[],done:[],help:0,T:0,told:0,wire:0,wait:0,card:0,at:0});build();ring(0)};
  const wid=o=>hw(o.k,o.ax,o.t),FREE=(x,z,r)=>Roads.gap(x,z)>r&&!Roads.townAt(x,z)&&!solids.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+r-3);
  // where a tornado last crossed or passed a road
  function watch(){for(const s of storms){const t=s&&s.tor;if(!t||t.str<.5)continue;const o=Roads.nearest(t.x,t.z);if(!o||o.d>150)continue;const x=o.ax==='x'?o.t:rx(o.k,o.t),z=o.ax==='x'?rz(o.k,o.t):o.t;if(Roads.gap(x,z)<14)continue;s.road={x,z,ax:o.ax,w:wid(o),v:Field.VMAX[t.type]}}}
  // what a tornado of that wind speed (m/s) could have done: a weak one never ruins a home
  const LIST=v=>v>60?['home','cellar','roof']:v>48?['roof','cows','tree']:['cows','tree'];
  function plan(s){let r=s.road;const h=s.home&&s.home!==s.homeUsed&&s.home;
    if(h){const o=Roads.nearest(h.x,h.z);if(o&&o.d<75){const x=o.ax==='x'?o.t:rx(o.k,o.t),z=o.ax==='x'?rz(o.k,o.t):o.t;s.homeUsed=h;return{x,z,hx:h.x,hz:h.z,a:Math.atan2(x-h.x,z-h.z),gap:Math.max(9,o.d-wid(o)),k:h.k==='flat'?'home':'roof',real:1}}}
    if(!r)return null;const list=LIST(r.v),k0=list[(F.n+F.spots.length+(G.runs||0))%list.length];
    for(const k of[k0,'cows','tree'])for(const sd of[1,-1]){const gap=k==='tree'?5:k==='cows'?13:19,d=(r.w+gap)*sd,hx=r.x+(r.ax==='x'?0:d),hz=r.z+(r.ax==='x'?d:0);if(k!=='tree'&&!FREE(hx,hz,k==='cows'?9:14))continue;return{x:r.x,z:r.z,hx,hz,a:Math.atan2(r.x-hx,r.z-hz),gap,k}}return null}
  const toRoad=q=>Math.min(Math.hypot(q.x-P0.x,q.z-P0.z),Math.hypot(q.hx-P0.x,q.hz-P0.z));
  function step(d){F.T-=d;if(F.T<=0){F.T=.5;watch()}if(F.card>0&&(F.card-=d)<=0)$('resc').classList.remove('on','ty');
    if(F.at!==built.x+built.z){F.at=built.x+built.z;for(const q of[...F.spots,...F.done])herd(q)}
    const q=F.spots.find(q=>toRoad(q)<45);if(!q||P0.air>0||Math.abs(P0.sp)>3||G.mode!=='drive'){if(F.help){F.help=0;ring(0)}return}
    if(Field.nearTor(P0.x,P0.z,600)){if(!F.wait){F.wait=1;pop('Wait until the tornado has gone')}return}F.wait=0;
    if(!F.help){F.card=0;Snd.near();F.cam=null;if(!F.wire&&q.k!=='cows'){F.wire=1;say('Stay away from every wire on the ground, honey. Any of them could be live.','talk',5)}}F.help+=d;F.q=q;G.t=Math.max(0,G.t-d);ring(cl(F.help/need()),KIND[q.k].w);if(F.help<need())return;
    F.help=0;ring(0);F.spots.splice(F.spots.indexOf(q),1);F.done.push(q);if(F.done.length>2)drop(F.done.shift());q.ok=1;q.t1=K.t;F.at=0;const kit=Field.own('aid'),h=Field.earn('aid','You helped',kit?500:250);sun(LIGHT());Field.sell('Thank-you from the county',kit?60:30,180);const L=KIND[q.k].q,pay=Career.on?`<b>+${money(kit?60:30)}</b>`:'';
    F.card=6;const e=$('resc');e.className='on ty';e.innerHTML=`<strong>Thank you!</strong><p>“${L[F.n++%L.length]}”</p><div><b>+${h} hype</b><b>+${LIGHT()} s of light</b>${pay}</div>`}
  let rk='';function ring(u,t){const e=$('resc');if(!e)return;if(!t){document.body.classList.remove('helping');if(F.card<=0)e.className='';rk='';return}document.body.classList.add('helping');e.className='on';if(rk!==t){rk=t;e.innerHTML=`<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle id="rescR" cx="22" cy="22" r="18" pathLength="100"/></svg><span><strong>${t}</strong><small>The clock is stopped</small></span>`}$('rescR').style.strokeDashoffset=100-u*100}
  function tick(){if(!G.on)return;const t=K.t;for(const q of[...F.spots,...F.done]){if(!q.g)continue;const D=Math.hypot(q.hx-P0.x,q.hz-P0.z);q.g.visible=D<1100;if(D>400)continue;const busy=F.help>0&&F.q===q,on=(t*1.5%1)<.5;for(const m of q.fl)m.visible=on;
      q.who.forEach((p,i)=>{const near=!q.ok&&!busy||q.ok&&t-q.t1<9;const u=p.userData,e=u.e=mix(u.e??0,near&&(i===0||q.ok||Math.sin(t*.55+i*2.4)>-.2)?1:0,.08),v=calm?.5:.5+.5*Math.sin(t*5.2+i*1.9);Ruins.pose(p,e*(1-v),e*v);const w=Math.atan2(P0.x-p.position.x,-(P0.z-p.position.z));p.rotation.y=-w});
      q.crew.forEach(p=>{p.visible=busy||q.ok&&t-q.t1<9;if(!p.visible)return;const u=t*1.1+p.userData.i*2.1,b=busy?Math.max(0,Math.sin(u*2)):0;const z=b*b*(3-2*b);if(!p.userData.m)p.rotation.x=-b*.55;p.rotation.y=p.userData.a0+Math.sin(u*.5)*1.2;Ruins.pose(p,z,busy?(1-z)*.9:0)})}}
  // while you help, the picture swings round to show the place, from the road side and clear of the rig
  function camera(dt,pt){if(!(F.help>0)||G.mode!=='drive'||!F.q){F.cam=null;return false}const q=F.q,c=Math.cos(q.a),s=Math.sin(q.a),ex=P0.x-q.hx,ez=P0.z-q.hz,rx_=ex*c-ez*s,near=q.k==='tree'||q.k==='cows',tz=q.k==='tree'?q.gap+1:q.k==='cows'?q.gap-2:q.real?7:4.5,R_=(q.k==='tree'?7:near?11:12)*(pt?1.15:1);
    if(!F.cam){const o=q.k==='tree'?[-9,-13,9,13]:[5,9,-5,14];F.cam={p:cam.position.clone(),r:cam.quaternion.clone(),f:cam.fov,t:0,x:o.find(v=>Math.abs(v-rx_)>5.5)??o[0]}}const C_=F.cam;C_.t+=dt;const lx=C_.x+(calm?0:Math.sin(C_.t*.3)*1.6),lz=tz+R_,x=q.hx+lx*c+lz*s,z=q.hz-lx*s+lz*c,X=q.hx+tz*s,Z=q.hz+tz*c,y=hgt(x,z)+(near?2.9:4.3),Y=hgt(X,Z)+(near?1:1.2);
    const u=calm?1:sm(0,1.1,C_.t);_v.set(x,y,z);cam.position.lerpVectors(C_.p,_v,u);cam.rotation.set(Math.atan2(Y-y,Math.hypot(X-x,Z-z)),-Math.atan2(X-x,-(Z-z)),0,'YXZ');_q.copy(cam.quaternion);cam.quaternion.slerpQuaternions(C_.r,_q,u);cam.fov=mix(C_.f,pt?66:50,u);return true}
  Mods.html(`<style>#resc{display:none;position:fixed;z-index:5;left:50%;transform:translateX(-50%);bottom:calc(236px + var(--sb));align-items:center;gap:12px;padding:9px 16px 8px 11px;border-radius:12px;background:#101517e8;color:#fffdf5;box-shadow:0 0 0 1.5px #ffffff30,0 8px 20px #0009;pointer-events:none;font-family:Overpass,Arial,sans-serif;width:max-content;max-width:min(360px,calc(100% - 24px))}
#resc.on{display:flex}body.flying #resc{display:none}body.helping .gauge{visibility:hidden}#resc svg{width:46px;height:46px;flex:none;transform:rotate(-90deg)}#resc circle{fill:none;stroke:#ffffff30;stroke-width:6}#rescR{stroke:var(--yel)!important;stroke-dasharray:100;stroke-linecap:round}#resc strong{display:block;font-size:17px;font-weight:900;line-height:1.15}#resc small{font-size:14px;color:#cfd4cd}
#resc.ty{display:grid;gap:5px;justify-items:center;text-align:center;padding:13px 18px 11px;background:#fffdf5;color:#14191b}#resc p{margin:0;font-size:15.5px;line-height:1.3}#resc div{display:flex;gap:7px;flex-wrap:wrap;justify-content:center}#resc div b{background:#0c6b38;color:#fff;border-radius:6px;padding:4px 9px 2px;font-size:14px}
@media (orientation:portrait) and (max-height:620px){#resc{bottom:calc(178px + var(--sb));padding:6px 12px 5px 8px}#resc svg{width:36px;height:36px}#resc strong{font-size:15.5px}}
@media (orientation:landscape){#resc{bottom:calc(14px + var(--sb));max-width:min(330px,38vw)}}</style><div id="resc" role="status"></div>`);
  Mods.add({begin:reset,step,tick,cam:camera,finish(){F.help=0;F.card=0;$('resc').className='';document.body.classList.remove('helping')},
    storm(k,s){if(k!=='lift')return;const q=(s.road||s.home)&&F.spots.length<3?plan(s):null;s.road=null;s.home=null;if(!q||Math.hypot(q.x-P0.x,q.z-P0.z)>3500)return;F.spots.push(q);dress(q);herd(q);
      if(!F.told){F.told=1;Field.hint(`${KIND[q.k].t}. Stop at the H on your radar. The clock stops while you help.`)}},
    radar(x,pt,big,u,N){for(const q of F.spots){let[a,b]=pt(q.x,q.z);const w=(big?10:8)*u,e=w+3*u;a=Math.max(e,Math.min(N-e,a));b=Math.max(e,Math.min(N-e,b));x.beginPath();x.arc(a,b,w,0,7);x.fillStyle='#fffdf5';x.fill();x.lineWidth=2*u;x.strokeStyle='#d3231a';x.stroke();x.fillStyle='#d3231a';x.font=`900 ${(big?13:11)*u}px Overpass,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('H',a,b+.7*u)}},
    init(){setTimeout(()=>{if(window.dryline)dryline.Rescue=Rescue},0)}});
  // for tests and pictures: put one kind of place beside the road ahead
  function demo(k,ahead=26){const o=roadAt(P0.x,P0.z,P0.yaw),x0=P0.x+Math.sin(o.a)*ahead,z0=P0.z-Math.cos(o.a)*ahead,x=o.ax==='x'?x0:rx(o.k,z0),z=o.ax==='x'?rz(o.k,x0):z0;const gap={tree:5,cows:13}[k]||19;let q;for(const sd of[1,-1]){const d=(o.hw+gap)*sd;q={x,z,hx:x+(o.ax==='x'?0:d),hz:z+(o.ax==='x'?d:0),gap,k};q.a=Math.atan2(q.x-q.hx,q.z-q.hz);if(FREE(q.hx,q.hz,13))break}F.spots.push(q);dress(q);herd(q);return q}
  return{F,ITEM,KIND,need,LIGHT,demo,list:LIST}})();
