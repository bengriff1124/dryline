// ===== Helping out: after a tornado lifts, somebody down the road may need a hand =====
// Everybody can do it: an H on the radar marks the place. Stop there for a few seconds. Nobody is ever hurt.
// Stopping must never cost the player the chase, so the clock stands still while you help, and you get daylight back for it.
// The rescue kit makes it twice as fast and worth more.
// give daylight back, as thanks for stopping
const sun=s=>{G.t=Math.max(0,Math.min(G.len-6,G.t)-s);if(G.len-G.t>62)G.late=0};
const Rescue=(()=>{
  const ITEM={id:'aid',n:'Rescue kit',c:600,p:350,d:'Works by itself: when you stop at an H on your radar, you help twice as fast, for double the hype and more daylight.'};
  Field.ITEMS.splice(6,0,ITEM);Field.byId.aid=ITEM;
  const LINES=['A tree was blocking the road. You cut it up, and now the ambulance can get through.','An older couple came up from their cellar without a scratch. They hugged the whole crew.','A fence was down and the cows were out. You kept your flashers on until the farmer got there.','The power was out, so you knocked on every door. Everyone is okay.'];
  const need=()=>Field.own('aid')?4:8,LIGHT=()=>Field.own('aid')?30:15,F={spots:[],n:0,help:0,T:0,told:0};let tree=null;const M=[];
  const build=()=>{if(tree)return;const l=[P(cyl(.34,.5,9,9),'#5b4a38',0,.55,0,0,0,Math.PI/2)];for(let i=0;i<9;i++){const a=HS(i,3,5)*6.28,x=-1-i*.42,L=1.6+HS(i,5,5)*1.7;l.push(P(cyl(.05,.13,L,5),'#66543f',x,.7+Math.abs(Math.sin(a))*L*.35,Math.cos(a)*L*.4,Math.cos(a)*1.1,0,.6))}
    for(let i=0;i<13;i++)l.push(P(sph(.75+HS(i,8,5)*.6,7,5),['#44602f','#527238','#3a5429'][i%3],-1.6-HS(i,1,6)*3.6,.7+HS(i,2,6)*1.2,(HS(i,4,6)-.5)*4.4,0,i,0,1,.7,1));tree=merge(l)};
  const dress=()=>{while(M.length>F.spots.length)scene.remove(M.pop());F.spots.forEach((q,i)=>{const m=M[i]||(M[i]=new T.Mesh(tree,pbr({})));if(!m.parent)scene.add(m);m.position.set(q.x+q.ox,hgt(q.x+q.ox,q.z+q.oz)+.05,q.z+q.oz);m.rotation.y=q.a})};
  const reset=()=>{Object.assign(F,{spots:[],n:0,help:0,T:0,told:0});build();dress()};
  // where a tornado last crossed or passed a road
  function watch(){for(const s of storms){const t=s&&s.tor;if(!t||t.str<.5)continue;const o=Roads.nearest(t.x,t.z);if(!o||o.d>150)continue;const x=o.ax==='x'?o.t:rx(o.k,o.t),z=o.ax==='x'?rz(o.k,o.t):o.t;if(Roads.gap(x,z)<14)continue;const e=wid(o)+1.5;s.road={x,z,ox:o.ax==='x'?0:e,oz:o.ax==='x'?e:0,a:o.ax==='x'?1.2:.35}}}
  const wid=o=>hw(o.k,o.ax,o.t);
  function step(d){F.T-=d;if(F.T<=0){F.T=.5;watch()}
    const q=F.spots.find(q=>Math.hypot(q.x-P0.x,q.z-P0.z)<45);if(!q||P0.air>0||Math.abs(P0.sp)>3||G.mode!=='drive'){F.help=0;return}
    if(Field.nearTor(P0.x,P0.z,600)){if(!F.wait){F.wait=1;pop('Wait until the tornado has gone')}return}F.wait=0;
    if(!F.help)pop('Helping out. The clock is stopped');F.help+=d;G.t=Math.max(0,G.t-d);if(F.help<need())return;
    F.help=0;F.spots.splice(F.spots.indexOf(q),1);dress();const kit=Field.own('aid');sun(LIGHT());Field.earn('aid',`You helped. ${LIGHT()} more seconds of light`,kit?500:250);Field.sell('Thank-you from the county',kit?60:30,180);say(LINES[F.n++%LINES.length],'talk',5)}
  Mods.add({begin:reset,step,
    storm(k,s){if(k!=='lift'||!s.road)return;const r=s.road;s.road=null;if(F.spots.length>2||Math.hypot(r.x-P0.x,r.z-P0.z)>3500)return;F.spots.push(r);dress();
      if(!F.told){F.told=1;Field.hint('Somebody near the damage could use a hand. Stop at the H on your radar. The clock stops while you help.')}},
    radar(x,pt,big,u,N){for(const q of F.spots){let[a,b]=pt(q.x,q.z);const w=(big?10:8)*u,e=w+3*u;a=Math.max(e,Math.min(N-e,a));b=Math.max(e,Math.min(N-e,b));x.beginPath();x.arc(a,b,w,0,7);x.fillStyle='#fffdf5';x.fill();x.lineWidth=2*u;x.strokeStyle='#d3231a';x.stroke();x.fillStyle='#d3231a';x.font=`900 ${(big?13:11)*u}px Overpass,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('H',a,b+.7*u)}},
    init(){setTimeout(()=>{if(window.dryline)dryline.Rescue=Rescue},0)}});
  return{F,ITEM,need,LIGHT}})();
