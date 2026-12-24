// ===== Storm behaviour =====
const TOR=[{n:'Rope tornado',f:[4,30,1.7],b:26},{n:'Cone tornado',f:[14,105,1.25],b:13},{n:'Stovepipe tornado',f:[30,66,1.5],b:9},{n:'Elephant trunk',f:[9,74,2.1],b:38},{n:'Wedge tornado',f:[98,205,1.1],b:5}];
const storms=[];
function newStorm(k,x,z,st='build',t=0){const s=storms[k]={k,id:'ABC'[k]+(1+(G.day||0)*3+(storms[k]?storms[k].cy+1:0)),cy:storms[k]?storms[k].cy+1:0,x,z,st,t,g:st==='build'?.02:1,left:2,tor:null,zap:rnd(1,4),ox:0,oz:0,shots:{}};s.dur=st==='build'?rnd(16,28):rnd(14,20);return s}
function touch(s,type,life){const w=DAYS[G.day].wedge,tp=type??(Math.random()<w?4:pick([0,1,1,2,3]));s.st='tor';s.t=0;s.dur=life||rnd(66,100);s.tor={type:tp,d:0,str:0,x:s.x,z:s.z,a:rnd(6),down:false,first:46,o:TOR[tp],key:'t'+Math.random()}}
const SV={x:.8,z:-.6};
function stepStorm(s,dt,px,pz){
  s.t+=dt;const v=8.5;s.x+=SV.x*v*dt;s.z+=SV.z*v*dt;const D=Math.hypot(s.x-px,s.z-pz);
  if(s.st==='build'){s.g=Math.min(1,s.g+dt/14);if(s.t>s.dur){s.st='rot';s.t=0;s.dur=rnd(13,20)}}
  else if(s.st==='rot'){s.g=Math.min(1,s.g+dt/8);if(s.t>s.dur){touch(s);G.on&&ev('spawn',s)}}
  else if(s.st==='tor'){const o=s.tor,k=s.dur-s.t;o.d=cl(k<5?k/5:s.t/7);o.str=o.d>=1?sm(7,16,s.t)*sm(0,12,k):0;
    o.a+=dt*.22;const wr=60+20*Math.sin(o.a*.7);const gx=s.x+Math.cos(o.a)*wr*.7-SV.x*30,gz=s.z+Math.sin(o.a*1.3)*wr*.7-SV.z*30;o.x=mix(o.x,gx,1-Math.exp(-dt*.5));o.z=mix(o.z,gz,1-Math.exp(-dt*.5));
    if(o.d>=1&&!o.down){o.down=true;G.on&&ev('down',s)}if(o.down)o.first-=dt;
    if(s.t>s.dur){s.tor=null;s.left--;s.t=0;if(s.left>0){s.st='rot';s.dur=rnd(20,34)}else{s.st='die'}G.on&&ev('lift',s)}}
  else{s.g-=dt/12;if(s.g<=0)return respawn(s.k,px,pz)}
  if(D>3900&&s.st!=='tor'||D>6000)return respawn(s.k,px,pz);
  s.zap-=dt*(D<2600?1:.4);if(s.zap<0&&s.g>.5){s.zap=rnd(1.8,6)/(DAYS[G.day].night>.6?1.7:1);const a=rnd(6.28),r=rnd(60,480);if(Math.random()<.68)strike(s.x+430*Math.random()+Math.cos(a)*r,s.z-330*Math.random()+Math.sin(a)*r);else{U.uFl.value.set(s.x+rnd(-400,400),rnd(500,900),s.z+rnd(-400,400),calm?.3:.8)}}
}
function respawn(k,px,pz,yaw=P0.yaw){let b=null;for(let n=0;n<14;n++){const a=yaw+rnd(-1.15,1.15),r=rnd(1500,2500),x=px+Math.sin(a)*r,z=pz-Math.cos(a)*r,q=Math.min(...storms.filter(o=>o&&o.k!==k).map(o=>Math.hypot(o.x-x,o.z-z)),1e9);if(!b||q>b.q)b={x,z,q};if(q>1500)break}return newStorm(k,b.x,b.z,'build')}
const inCore=(x,z)=>{let m=0;for(const s of storms){if(!s)continue;m=Math.max(m,sm(400,230,Math.hypot(x-s.x-430,z-s.z+330))*cl(s.g*1.4-.4))}return m};
