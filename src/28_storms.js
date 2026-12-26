// ===== Storm behaviour =====
const TOR=[{n:'Rope tornado',f:[4,30,1.7],b:26},{n:'Cone tornado',f:[14,105,1.25],b:13},{n:'Stovepipe tornado',f:[30,66,1.5],b:9},{n:'Elephant trunk',f:[9,74,2.1],b:38},{n:'Wedge tornado',f:[98,205,1.1],b:5}];
const storms=[];
// The day's air. The forecast (43_outlook.js) sets these before layout(); 1 and null play as a plain day.
// hail and wedge multiply the day's own values, miss is the chance that a turning storm does not drop a tornado, life is how long one lasts,
// tall stretches the towers, near and ripe say how far off the first storm stands (m) and when it is ready (s), left adds tornadoes to it.
// roll(day), if set, is asked for fresh values each time a sky is laid out.
const WX={hail:1,wedge:1,miss:.16,life:1,tall:1,near:null,ripe:null,left:0,roll:null};
function newStorm(k,x,z,st='build',t=0){const s=storms[k]={k,id:'ABC'[k]+(1+(G.day||0)*3+(storms[k]?storms[k].cy+1:0)),cy:storms[k]?storms[k].cy+1:0,x,z,st,t,g:st==='build'?.02:1,left:2,tor:null,zap:rnd(1,4),ox:0,oz:0,shots:{},v:rnd(5.5,12.5),tall:WX.tall*rnd(.95,1.05)};s.left=pick([1,1,2,2,2,3]);const h=SVA+rnd(-.42,.42);s.vx=Math.cos(h);s.vz=Math.sin(h);s.dur=st==='build'?rnd(10,36):rnd(9,30);return s}
function touch(s,type,life){const w=DAYS[G.day].wedge*WX.wedge,tp=type??(Math.random()<w?4:pick([0,1,1,2,3].filter(t=>t!==lastTor)));lastTor=tp;s.st='tor';s.t=0;s.dur=life||(rnd(46,78)+rnd(0,52))*WX.life;s.tor={type:tp,d:0,str:0,x:s.x,z:s.z,a:rnd(6),dir:pick([-1,1]),down:false,first:46,o:TOR[tp],key:'t'+Math.random()}}
// Storms lean northeast, as the drawn anvil and rain do; each one has its own heading (within 24 degrees) and speed.
const SVA=Math.atan2(-.6,.8);let lastTor=-1,dry=0;
function layout(n){ // a new sky every chase: which cell is close, where they stand, and how ripe each one is
  if(WX.roll)WX.roll(G.day);if(n<3&&Math.random()<.3)n++;const ks=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[ks[i],ks[j]]=[ks[j],ks[i]]}dry=0;const twin=Math.random()<.22;
  ks.forEach((k,i)=>{let b=null;for(let q=0;q<16;q++){const near=twin&&i===1,a=P0.yaw+(i?rnd(-3.14,3.14):rnd(-1.15,1.15)),r=i?rnd(1000,2700):rnd(...(WX.near||[850,1750])),o=storms[ks[0]],x=near?o.x+rnd(-700,700):P0.x+Math.sin(a)*r,z=near?o.z+rnd(-700,700):P0.z-Math.cos(a)*r;
      const m=Math.min(Math.hypot(x-P0.x,z-P0.z)-250,...ks.slice(0,i).map(j=>Math.hypot(storms[j].x-x,storms[j].z-z)));if(!b||m>b.m)b={x,z,m};if(m>(i?near?520:1100:500))break}
    const s=newStorm(k,b.x,b.z,!i||Math.random()<.45?'rot':'build');if(!i){s.dur=rnd(...(WX.ripe||[8,24]));s.left+=WX.left}});return ks[0]}
function stepStorm(s,dt,px,pz){
  s.t+=dt;s.x+=s.vx*s.v*dt;s.z+=s.vz*s.v*dt;const D=Math.hypot(s.x-px,s.z-pz);
  if(s.st==='build'){s.g=Math.min(1,s.g+dt/14);if(s.t>s.dur){s.st='rot';s.t=0;s.dur=rnd(9,30)}}
  else if(s.st==='rot'){s.g=Math.min(1,s.g+dt/8);if(s.t>s.dur){if(G.on&&dry<25&&Math.random()<WX.miss){s.t=0;s.dur=rnd(9,24)}else{touch(s);G.on&&ev('spawn',s)}}}
  else if(s.st==='tor'){const o=s.tor,k=s.dur-s.t;o.d=cl(k<5?k/5:s.t/7);o.str=o.d>=1?sm(7,16,s.t)*sm(0,12,k):0;
    o.a+=dt*.22*o.dir;const wr=60+20*Math.sin(o.a*.7);const gx=s.x+Math.cos(o.a)*wr*.7-s.vx*30,gz=s.z+Math.sin(o.a*1.3)*wr*.7-s.vz*30;o.x=mix(o.x,gx,1-Math.exp(-dt*.5));o.z=mix(o.z,gz,1-Math.exp(-dt*.5));
    if(o.d>=1&&!o.down){o.down=true;G.on&&ev('down',s)}if(o.down)o.first-=dt;
    if(s.t>s.dur){s.tor=null;s.left--;s.t=0;if(s.left>0){s.st='rot';s.dur=rnd(12,44)}else{s.st='die'}G.on&&ev('lift',s)}}
  else{s.g-=dt/12;if(s.g<=0)return respawn(s.k,px,pz)}
  if(D>3900&&s.st!=='tor'||D>6000)return respawn(s.k,px,pz);
  s.zap-=dt*(D<2600?1:.4);if(s.zap<0&&s.g>.5){s.zap=rnd(1.2,3.9)/(DAYS[G.day].night>.6?1.7:1);const a=rnd(6.28),r=rnd(60,480);if(Math.random()<.44)strike(s.x+430*Math.random()+Math.cos(a)*r,s.z-330*Math.random()+Math.sin(a)*r);else{U.uFl.value.set(s.x+rnd(-400,400),rnd(500,900),s.z+rnd(-400,400),calm?.25:rnd(.35,.7))}} // most lightning never reaches the ground
}
function respawn(k,px,pz,yaw=P0.yaw){let b=null;for(let n=0;n<14;n++){const a=yaw+rnd(-1.9,1.9),r=rnd(1300,2700),x=px+Math.sin(a)*r,z=pz-Math.cos(a)*r,q=Math.min(...storms.filter(o=>o&&o.k!==k).map(o=>Math.hypot(o.x-x,o.z-z)),1e9);if(!b||q>b.q)b={x,z,q};if(q>1500)break}return newStorm(k,b.x,b.z,'build')}
// never let a whole minute pass with nothing on the ground nearby: the closest rotating storm gives in
function stepSky(dt){let up=false,b=null;for(const s of storms){if(!s)continue;const D=Math.hypot(s.x-P0.x,s.z-P0.z);if(s.st==='tor'&&D<2600)up=true;else if(s.st==='rot'&&(!b||D<b.D))b={s,D}}dry=up?0:dry+dt;if(dry>38&&b){b.s.dur=Math.min(b.s.dur,b.s.t+4);dry=20}}
const inCore=(x,z)=>{let m=0;for(const s of storms){if(!s)continue;m=Math.max(m,sm(400,230,Math.hypot(x-s.x-430,z-s.z+330))*cl(s.g*1.4-.4))}return m};
