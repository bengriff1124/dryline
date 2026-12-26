// ===== Field gear: drones, pods, balloons and the other things real storm chasers carry =====
// This file holds the wind, the Gear button and its tray, the shop section and every tool except the drones (47b_drone.js).
// Bought gear lives in SAVE.field. Career uses what you own; single chase lends everyone one Sparrow.
const Field=(()=>{
  // ----- the wind: a simple vortex around each tornado, inflow toward each storm, sinking air in the rain -----
  const VMAX=[46,56,62,52,74]; // strongest wind in m/s for rope, cone, stovepipe, elephant trunk, wedge
  const width=t=>mix(.45,1,t.str);
  // radius of the strongest wind at height h, a little wider than the funnel you see
  const coreAt=(t,h=0)=>mix(t.o.f[0],t.o.f[1],Math.pow(cl(h/CLOUD),t.o.f[2]))*width(t)+9;
  // where the funnel's middle is at height h: it leans from its foot to the storm above
  const axis=(s,h)=>{const k=cl(h/CLOUD);return[mix(s.tor.x,s.x,k),mix(s.tor.z,s.z,k)]};
  function wind(x,y,z,o={x:0,y:0,z:0}){
    o.x=o.y=o.z=0;o.core=0;o.deb=0;const h=Math.max(0,y-hgt(x,z));
    for(const s of storms){if(!s||s.g<.2)continue;
      const dx=s.x-x,dz=s.z-z,D=Math.hypot(dx,dz)||1;if(D>2400)continue;
      const spin=s.st==='rot'||s.st==='tor';
      const v=(spin?11:6)*s.g*sm(2400,500,D)*sm(0,160,D)*mix(1,.4,cl(h/300));o.x+=dx/D*v;o.z+=dz/D*v; // warm air drawn in
      o.y+=(spin?8:4)*s.g*sm(340,60,D)*cl(h/240);                                                          // and lifted under the base
      const rx=x-s.x-430,rz=z-s.z+330,r=Math.hypot(rx,rz)||1,c=sm(430,200,r)*cl(s.g*1.4-.4);
      if(c>0){o.y-=7*c*cl(h/90);const f=12*c*cl(r/160)*mix(1,.3,cl(h/200));o.x+=rx/r*f;o.z+=rz/r*f}       // rain drags cold air down and out
      const t=s.tor;if(!t||t.str<.03)continue;
      const k=cl(h/CLOUD),ax=mix(t.x,s.x,k)-x,az=mix(t.z,s.z,k)-z,d=Math.hypot(ax,az)||.01;if(d>1300)continue;
      const R=coreAt(t,h),V=VMAX[t.type]*t.str*mix(1,.8,k),far=sm(1300,500,d);
      const vt=d<R?V*d/R:V*Math.pow(R/d,.75)*far;                  // round and round, strongest at the edge of the core
      const vi=vt*(d<R?.2:1)*mix(.5,.12,cl(h/130));                  // pulled in, most of all near the ground
      const up=V*.6*Math.exp(-Math.pow((d-R*.7)/(R*.8+6),2))*cl(h/22); // and up
      o.x+=ax/d*vi+-az/d*vt;o.z+=az/d*vi+ax/d*vt;o.y+=up;
      const carry=sm(R*3,R,d);o.x+=s.vx*s.v*carry;o.z+=s.vz*s.v*carry; // the whole thing is moving
      o.core=Math.max(o.core,sm(R*3.2,R*.8,d)*t.str);o.deb=Math.max(o.deb,sm(R*2.4,R,d)*sm(170,40,h)*t.str)}
    return o}
  // how far the air pressure falls near a tornado, in millibars (Rankine vortex). The record measured by a probe is about 100.
  const drop=(t,d)=>{const R=coreAt(t),V=VMAX[t.type]*t.str;return .011*V*V*(d<R?1-d*d/(2*R*R):R*R/(2*d*d))};
  const mph=v=>v*2.237,ft=m=>Math.round(m*3.281);
  const nearTor=(x,z,far=1e9)=>{let b=null;for(const s of storms){const t=s&&s.tor;if(!t||t.str<.1)continue;const D=Math.hypot(t.x-x,t.z-z);if(D<far&&(!b||D<b.D))b={s,t,D}}return b};

  // ----- what there is to buy. p is the star power that opens it -----
  const ic=d=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const QUAD='<path d="M12 14h8v5h-8zM12 14 8 10M20 14l4-4M12 19l-4 4M20 19l4 4M3 10h10M19 10h10M3 23h10M19 23h10"/>';
  const ITEMS=[
    {id:'sparrow',n:'Sparrow',s:'Drone',c:400,p:100,i:ic(QUAD),d:'A small camera drone. Air photos pay more. Bring it home before the show ends, or you lose it.'},
    {id:'pods',n:'Storm pods',s:'Pods',c:500,p:100,i:ic('<path d="M4 22h24L22 13H10zM16 13V6M12 6h8M10 26h12"/>'),d:'Three heavy pods for every show. Monitor wind and pressure remotely. Keep travel lanes clear.'},
    {id:'balloon',n:'Weather balloons',s:'Balloon',c:350,p:100,i:ic('<circle cx="16" cy="11" r="8"/><path d="M16 19v5M13 24h6v5h-6z"/>'),d:'Two for every show. Sample the air aloft and review the nearest storm’s current trend.'},
    {id:'hail',n:'Hail kit',s:'Hail',c:200,p:100,i:ic('<circle cx="13" cy="12" r="7"/><path d="M4 26h24M8 26v-3M13 26v-4M18 26v-3M23 26v-4"/>'),d:'A roof sensor estimates hail size. Check readings from inside the rig.'},
    {id:'trig',n:'Lightning trigger',c:300,p:100,d:'Works by itself: when a bolt lands in your frame, the camera fires before you could. Turn it off in the camera settings.'},
    {id:'survey',n:'Survey kit',s:'Survey',c:250,p:350,i:ic('<path d="M4 27V14l12-8 12 8v13zM12 27v-8h8v8M9 6l3 6"/>'),d:'After a tornado crosses an empty barn, park there and rate the damage like the experts do. It gives you more daylight.'},
    {id:'dand',n:'Dandelions, pack of 3',s:'Dandelion',c:150,p:350,pack:3,i:ic('<circle cx="16" cy="10" r="3"/><path d="M16 13v15M16 7V2M13 8 8 4M19 8l5-4M12 11H5M20 11h7"/>'),d:'Foam drones built for one trip. Fly one into the funnel and it reports until it is gone. Shut it off to give up on one.'},
    {id:'owl',n:'Roof 360 camera',c:900,p:350,d:'Works by itself: when a tornado comes close, it saves a slow-motion replay from all around your rig.'},
    {id:'rocket',n:'Sensor rockets, pack of 3',s:'Rocket',c:180,p:350,pack:3,i:ic('<path d="M16 3q6 6 6 14v5H10v-5q0-8 6-14zM10 17l-5 6v4l5-3M22 17l5 6v4l-5-3M14 27h4"/><circle cx="16" cy="13" r="2"/>'),d:'Aim at a tornado and fire. If one goes in, you get readings from inside the funnel. Nothing steers them, so the tornado can swerve away on a long shot. Get close and aim low to be sure.'},
    {id:'grocket',n:'Guided rockets, pack of 3',s:'Guided',c:390,p:800,pack:3,i:ic('<path d="M16 3q6 6 6 14v5H10v-5q0-8 6-14zM10 17l-5 6v4l5-3M22 17l5 6v4l-5-3M13 27h6M4 10q0-5 5-7M28 10q0-5-5-7"/><circle cx="16" cy="13" r="2"/>'),d:'They steer themselves. Get the dots close to the funnel, wait for yellow, and they never miss. They stay inside longer, so the storm lab pays more.'},
    {id:'glider',n:'Longwing glider',s:'Glider',c:1200,p:350,i:ic('<path d="M2 17q14-7 28 0M16 6v20M11 26h10"/><circle cx="16" cy="8" r="2.5"/>'),d:'A drone with wings. It circles a storm by itself, farther and longer than any other. It cannot stop in the air.'},
    {id:'hen',n:'Thunderhen',s:'Big drone',c:1800,p:800,i:ic(QUAD+'<path d="M14 9q2-5 4 0"/>'),d:'Heavy, stubborn and fast. It can fly right beside the funnel and argue back.'}];
  const byId=Object.fromEntries(ITEMS.map(o=>[o.id,o]));
  const data=()=>{const f=SAVE.field||(SAVE.field={});f.own??={};f.hail??=0;f.dand??=0;f.rocket??=0;f.grocket??=0;f.clean??=0;return f};
  const own=id=>Career.on?!Trip.noGear()&&(byId[id]&&byId[id].pack?data()[id]>0:!!data().own[id]):id==='sparrow';

  // ----- this chase -----
  const F={cd:{},cm:{},pods:[],podN:0,balN:0,bal:null,fc:null,sites:[],sales:{},n:{},hintT:0,mean:0,pathT:0,owlT:0,open:false,trig:0};
  const reset=()=>{Object.assign(F,{cd:{},cm:{},pods:[],podN:own('pods')?3:0,balN:own('balloon')?2:0,bal:null,fc:null,sites:[],sales:{},n:{},hintT:6,pathT:0,owlT:0,trig:0});shut()};
  const cool=(id,s)=>{F.cd[id]=F.cm[id]=s};
  // hype for something done in the field, fading when repeated; and money, paid at the end of a career show
  const earn=(key,txt,h,o={})=>{const n=F.n[key]=(F.n[key]||0)+1,v=Math.round(h*(o.flat?1:[1,.6,.4][Math.min(n-1,2)])/5)*5;hype(v);pop(`${txt} +${v.toLocaleString('en-US')}`);Snd.win(o.w||4);return v};
  const sell=(line,v,max=1e9)=>{F.sales[line]=Math.min(max,(F.sales[line]||0)+v)};
  // one unprompted line from this file at most every 14 seconds
  const hint=(txt,cls)=>{if(F.hintT>0)return false;F.hintT=14;say(txt,cls);return true};

  // ----- models: a pod, a balloon, and splintered boards round a broken barn -----
  let podM=null,balM=null,woodM=null;const rubble=[];
  const build=()=>{if(podM)return;
    {const g=merge([P(cyl(.3,.62,.26,20),'#e8641c',0,.14),P(cyl(.31,.31,.05,20),'#f3efe2',0,.29),P(cyl(.05,.05,.5,6),'#2b2f31',0,.5),P(sph(.09,10,6),'#f3efe2',0,.78),P(cyl(.66,.7,.05,20),'#26292b',0,.025),...[0,1,2].map(i=>P(box(.34,.03,.05),'#2b2f31',Math.cos(i*2.09)*.17,.66,Math.sin(i*2.09)*.17,0,-i*2.09))]),m=pbr({roughness:.55});podM=[0,1,2].map(()=>{const o=new T.Mesh(g,m);o.visible=false;o.scale.setScalar(1.25);scene.add(o);return o})}
    balM=new T.Mesh(merge([P(sph(1.1,20,14),'#f2efe6',0,0,0,0,0,0,1,1.12,1),P(cone(.18,.3,8),'#e8e2d2',0,-1.32),P(cyl(.012,.012,3.2,4),'#d8d4c8',0,-3),P(box(.3,.36,.24),'#f4f1e8',0,-4.75),P(box(.31,.08,.25),'#d3231a',0,-4.7)]),pbr({roughness:.45}));balM.visible=false;scene.add(balM);
woodM=pbr({})};
  const setPods=()=>podM.forEach((m,i)=>{const p=F.pods[i];m.visible=!!p;if(p){m.position.set(p.x,p.y,p.z);m.rotation.y=p.x}});

  // ----- pods -----
  // Is this spot in front of a tornado? Its foot follows the storm's heading, with a wobble.
  function pathAt(x,z){let b=null;for(const s of storms){const t=s&&s.tor;if(!t||t.d<.6)continue;const dx=x-t.x,dz=z-t.z,al=dx*s.vx+dz*s.vz,off=Math.abs(dx*s.vz-dz*s.vx),eta=al/s.v,left=s.dur-s.t;
      if(eta<4||eta>Math.min(70,left-6))continue;const R=TOR[t.type].f[0]+9;if(off<R+30&&(!b||eta<b.eta))b={s,eta,off,R}}return b}
  function dropPod(){if(!F.podN)return no('No pods left this show');const k=P0;if(k.air>0)return;F.podN--;cool('pods',2);const bx=Math.sin(k.yaw),bz=-Math.cos(k.yaw),x=k.x-bx*4.5,z=k.z-bz*4.5;
    F.pods.push({x,z,y:hgt(x,z)+.02,t:0,min:1e9,peak:0,dp:0,live:0,tr:[],s:null});if(F.pods.length>3)F.pods.shift();setPods();Snd.shut();
    const p=pathAt(x,z);pop(p?`Pod set. ${Math.round(p.eta)} seconds to estimated crossing`:'Pod set');if(!p)hint('No crossing projected. Tracks can change. Keep an exit route open.')}
  const _w={x:0,y:0,z:0};
  function stepPods(d){let ch=false;
    for(const p of[...F.pods]){p.t+=d;const n=nearTor(p.x,p.z,900);p.live=0;
      if(n){const R=coreAt(n.t);wind(p.x,p.y+1,p.z,_w);p.v=Math.hypot(_w.x,_w.z);p.dpn=drop(n.t,n.D);p.gap=n.D-R;if(n.D<R+240){p.live=1;p.s=n.s;p.k=n.t.key;p.tq=(p.tq||0)-d;if(p.tq<0){p.tq=.25;p.tr.push(p.dpn);if(p.tr.length>70)p.tr.shift()}}
        p.peak=Math.max(p.peak,p.v);p.dp=Math.max(p.dp,p.dpn);if(p.gap<p.min)p.min=p.gap;
        if(p.gap<0&&Math.random()<d*14)puff(p.x+rnd(-3,3),p.y+.5,p.z+rnd(-3,3),rnd(-9,9),rnd(2,9),rnd(-9,9),.6,4,.9,DAYS[G.day].dust,.5)}
      // it has gone by, or lifted: what did we get?
      const over=p.min<240&&(!n||n.t.key!==p.k||n.D-coreAt(n.t)>Math.max(120,p.min+90));
      if(over){F.pods.splice(F.pods.indexOf(p),1);ch=true;result(p)}else if(p.t>170||Math.hypot(p.x-P0.x,p.z-P0.z)>3200){F.pods.splice(F.pods.indexOf(p),1);ch=true}}
    if(ch)setPods()}
  function result(p){const read=`${spd(p.peak)}, air pressure down ${Math.round(p.dp)} millibars (${p.dp>50?'a huge drop':p.dp>15?'a big drop':'a small drop'})`;
    F.last={t:9,h:p.min<0?'Direct hit':p.min<45?'Close pass':'Missed',b:p.min<45?read:`${ft(p.min)} feet from the wind`,tr:p.tr};
    if(p.min<0){earn('pod','Straight over the pod',900,{w:5});sell('Pod data for the storm lab',140,280);say(`Your pod sat inside it. ${read}. Scientists wait years for that.`,'talk',5)}
    else if(p.min<45){earn('podn','Pod caught the edge',350);sell('Pod data for the storm lab',50,280);say(`Close pass. ${read}.`,'talk',4.4)}
    else pop(`Pod missed by ${ft(p.min).toLocaleString('en-US')} feet`)}

  // ----- the balloon -----
  function launch(){if(!F.balN)return no('No balloons left this show');if(F.bal)return no('One is already up');if(Math.abs(P0.sp)>.5)return no('Pull off the road and stop to launch');
    F.balN--;cool('balloon',45);F.bal={t:0,x:P0.x,y:P0.y+6,z:P0.z};F.fc=null;Snd.near();pop('Balloon away')}
  // Report current trends without reading the storm's future timer or changing it.
  function forecast(){
    let s=null,nearest=Infinity;
    for(const cell of storms){
      if(!cell)continue;
      const distance=Math.hypot(cell.x-P0.x,cell.z-P0.z)+(cell.st==='die'?5000:0);
      if(distance<nearest){s=cell;nearest=distance}
    }
    if(!s)return null;
    const [k,trend,detail]=({
      build:['turn','Growing storm','Watch for changes in rotation.'],
      rot:['drop','Rotation observed','A tornado is possible, not certain.'],
      tor:['lift','Tornado ongoing','Its track and duration can change.'],
      die:['die','Weakening storm','Stay alert for other cells.']
    })[s.st]||['watch','Storm evolving','Check the latest observations.'];
    return {s,k,trend,detail,txt:s.id+' · '+trend+'. '+detail};
  }
  const BAL=11;
  function stepBal(d){const b=F.bal;if(b){b.t+=d;wind(b.x,b.y,b.z,_w);const c=cl(b.t/2);b.x+=(_w.x*.5+5)*c*d;b.z+=(_w.z*.5-3)*c*d;b.y+=(5+b.t*2.4)*d;balM.visible=b.y<CLOUD+30;balM.position.set(b.x,b.y,b.z);balM.rotation.set(Math.sin(b.t*1.7)*.12,0,Math.sin(b.t*1.3)*.14);const q=1+b.t*.05;balM.scale.set(q,q,q);
      if(b.t>BAL){F.bal=null;balM.visible=false;const f=forecast();if(f){F.fc=Object.assign(f,{t:14,st:f.s.st,cy:f.s.cy});say(f.txt,f.k==='drop'?'warn':'talk',5);sell('Balloon data for the weather office',30,60);if(!F.n.bal){F.n.bal=1;hype(120)}}}}
    else balM.visible=false;
    if(F.fc&&((F.fc.t-=d)<0))F.fc=null}

  // ----- hail: simulated sensor estimate and size comparison -----
  const SIZES=[[.25,'a pea'],[.75,'a penny'],[.88,'a nickel'],[1,'a quarter'],[1.25,'a half dollar'],[1.5,'a ping pong ball'],[1.75,'a golf ball'],[2,'a lime'],[2.5,'a tennis ball'],[2.75,'a baseball'],[3,'a big apple'],[4,'a softball'],[4.5,'a grapefruit']];
  const like=v=>SIZES.reduce((a,b)=>Math.abs(b[0]-v)<Math.abs(a[0]-v)?b:a);
  function pickHail(){if((P0.hail||0)<.1&&HU.uIce.value<.25)return no('No hail detected here. Stay clear of hail cores.');if(Math.abs(P0.sp)>.5)return no('Pull off the road and stop to check the sensor');
    cool('hail',14);let v=0;for(let i=0;i<2;i++)v=Math.max(v,.5+Math.pow(Math.random(),2.6)*(1.6+2.6*DAYS[G.day].hail)*(.55+.45*Math.max(P0.hail||0,HU.uIce.value)));v=Math.min(4.75,Math.round(v*4)/4);
    const f=data(),old=f.hail,best=v>old;if(best)f.hail=v;const h=Math.round((60+v*v*42+(best&&old?150:0))*[1,.7,.45,.25][Math.min(F.n.hail||0,3)]/5)*5;F.n.hail=(F.n.hail||0)+1;hype(h);if(best&&old)sell('Hail record',50,100);save();
    card(`<h2>${v.toFixed(2).replace(/0$/,'')} inches</h2><canvas id="fCv" width="640" height="300"></canvas><p><b>Sensor estimate: about the size of ${like(v)[1]}.</b> ${v>=1?'Hail counts as severe from 1 inch, the size of a quarter.':'Severe hail starts at 1 inch, so this one is small.'}</p><p>${best?(old?`Your biggest of the season. The old record was ${old} inches.`:'That is your first one. The record book is open.'):`Your record is ${f.hail} inches.`} In real life, wait until the hail stops before you step out.</p>`,`+${h} hype`);drawHail($('fCv'),v);Snd.win(best?5:3)}
  function drawHail(c,v){const x=c.getContext('2d'),W=c.width,H=c.height,ppi=Math.min(88,212/Math.max(2.4,v)),y0=H-66;x.fillStyle='#262b2c';x.fillRect(0,0,W,H);
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3a4142');g.addColorStop(1,'#1d2122');x.fillStyle=g;x.fillRect(0,0,W,y0);
    // the ruler, true to the drawing
    x.fillStyle='#e9c46a';x.fillRect(20,y0,W-40,54);x.fillStyle='#2a2313';x.font='700 27px B612,Arial,sans-serif';x.textAlign='center';for(let i=0;i*ppi/4<W-60;i++){const X=30+i*ppi/4,l=i%4?i%2?9:14:21;x.fillRect(X-1,y0,2,l);if(i%4===0&&i)x.fillText(i/4,X,y0+48)}
    // the stone: layers of clear and cloudy ice, lumpy at the edge
    const r=v*ppi/2,cx=30+r,cy=y0-r;x.save();x.beginPath();for(let i=0;i<=60;i++){const a=i/60*6.283,q=r*(.97+.022*Math.sin(a*3+v*9)+.016*Math.sin(a*7+v*3)+.012*Math.sin(a*11+v*5));x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();const k=x.createRadialGradient(cx-r*.3,cy-r*.4,r*.05,cx,cy,r*1.05);k.addColorStop(0,'#fff');k.addColorStop(.35,'#dfeaf0');k.addColorStop(.7,'#a9bfcc');k.addColorStop(1,'#6f8797');x.fillStyle=k;x.fill();x.clip();for(let i=1;i<5;i++){x.beginPath();x.ellipse(cx+Math.sin(v*i)*r*.06,cy,r*i*.2,r*i*.19,0,0,7);x.lineWidth=r*.05;x.strokeStyle=i%2?'#ffffff70':'#7d97a840';x.stroke()}x.restore();
    // two things you know, to the same scale
    let X=Math.max(30+r*2+46,250);x.textAlign='center';for(const[d,n,c1,c2]of[[.96,'Quarter','#cfd3d4','#8d9395'],[1.68,'Golf ball','#fdfdf8','#c2c6bd'],[2.9,'Baseball','#f7f3e8','#c9bfa8']]){const q=d*ppi/2;if(X+Math.max(q*2,104)>W-10)break;const X1=X+Math.max(q,52),Y=y0-q,G1=x.createRadialGradient(X1-q*.3,Y-q*.4,1,X1,Y,q);G1.addColorStop(0,c1);G1.addColorStop(1,c2);x.beginPath();x.arc(X1,Y,q,0,7);x.fillStyle=G1;x.fill();
      if(n==='Baseball'){x.strokeStyle='#b5352b';x.lineWidth=2;for(const s of[-1,1]){x.beginPath();x.arc(X1+s*q*1.25,Y,q*.85,s>0?2.35:-.79,s>0?3.93:.79);x.stroke()}}if(n==='Quarter'){x.beginPath();x.arc(X1,Y,q*.86,0,7);x.strokeStyle='#777d80';x.lineWidth=1.5;x.stroke()}
      x.fillStyle='#e8ece8';x.font='700 26px Overpass,Arial,sans-serif';x.fillText(n,X1,Y-q-12);X+=Math.max(q*2,104)+30}}

  // ----- damage survey: always an empty barn -----
  // Small barns are the first of the 28 things survey teams check. Wood and metal give way at known winds, so the damage tells the speed.
  const EF=[['EF0','65 to 85 mph','Some roof metal peeled off'],['EF1','86 to 110 mph','Roof down, walls leaning'],['EF2','111 to 135 mph','Nothing left standing']];
  function stepSites(d){F.siteT=(F.siteT||0)-d;if(F.siteT>0)return;F.siteT=.3;if(!own('survey'))return;
    for(const s of storms){const t=s&&s.tor;if(!t||t.str<.4)continue;const R=coreAt(t);for(const m of marks)if(m.t==='barn'){const D=Math.hypot(m.x-t.x,m.z-t.z);if(D>R*1.5+45)continue;const id=Math.round(m.x)+'_'+Math.round(m.z),v=mph(VMAX[t.type]*t.str*Math.min(1,Math.pow(R/Math.max(D-8,1),.75))),ef=v>111?2:v>86?1:0,o=F.sites.find(q=>q.id===id);
        if(!o){if(F.sites.length>4)continue;F.sites.push({id,x:m.x,z:m.z,ef,v,t:0});dressSites();hint('It just went over an empty barn. Park beside it and do a survey. The clock stops, and you get extra light.')}else if(!o.done&&v>o.v){o.v=v;if(ef>o.ef){o.ef=ef;dressSites()}}}}
    if(F.siteX!==built.x+built.z)dressSites()}
  // lean, sink or flatten the barn itself, and throw boards around it. The land is rebuilt as you drive, so this is repeated.
  function dressSites(){F.siteX=built.x+built.z;while(rubble.length>F.sites.length){const m=rubble.pop();scene.remove(m);m.geometry.dispose()}
    for(const[k,q]of F.sites.entries()){for(const o of inst.barn.items)if(Math.hypot(o.x-q.x,o.z-q.z)<24&&!o.hurt){o.hurt=1;o.roll=[0,.09,.3][q.ef];o.lay=[0,.03,.12][q.ef];o.y-=[0,1.1,7.4][q.ef]}
      if(rubble[k]&&rubble[k].k===q.id+q.ef)continue;const l=[],y0=hgt(q.x,q.z);
      for(let i=0;i<[7,20,44][q.ef];i++){const a=HS(i,q.x|0,4)*6.28,r=10+HS(i,q.z|0,5)*(12+q.ef*7),x=Math.cos(a)*r,z=Math.sin(a)*r*1.2;l.push(P(box(2+HS(i,6,9)*3.4,.09,.3+HS(i,7,1)*.8),['#8d7b66','#7a2a20','#a3abac'][i%3],x,hgt(q.x+x,q.z+z)-y0+.35+HS(i,8,2)*.5,z,(HS(i,3,6)-.5)*.9,HS(i,4,7)*6,(HS(i,5,8)-.5)*.9))}
      if(rubble[k]){scene.remove(rubble[k]);rubble[k].geometry.dispose()}const m=rubble[k]=new T.Mesh(merge(l),woodM);m.k=q.id+q.ef;m.position.set(q.x,y0,q.z);scene.add(m)}
    if(F.sites.length)lodProps(lodAt.x,lodAt.z)}
  function survey(){const q=F.sites.filter(q=>!q.done).sort((a,b)=>Math.hypot(a.x-P0.x,a.z-P0.z)-Math.hypot(b.x-P0.x,b.z-P0.z))[0];if(!q)return no('Nothing to survey yet');const D=Math.hypot(q.x-P0.x,q.z-P0.z);if(D>95)return no('Drive to the barn mark on your radar');if(Math.abs(P0.sp)>5)return no('Stop first');const n=nearTor(P0.x,P0.z,600);if(n)return no('Wait until the tornado has gone');
    q.done=1;card(`<h2>How strong was it?</h2><canvas id="fCv" width="640" height="300"></canvas><p>This barn was empty. Look at the damage and pick the wind that did it.</p><div class="fq">${EF.map((e,i)=>`<button class="sign" data-ef="${i}"><strong>${e[0]}</strong>${e[1]}</button>`).join('')}</div>`,'',0);drawBarn($('fCv'),q.ef);
    $('fCard').querySelector('.fq').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const ok=+b.dataset.ef===q.ef,h=earn(ok?'surv':'survn',ok?'Good eye':'Survey sent',ok?350:120);sell('Damage survey',ok?120:50,120);sun(ok?25:15);save();
      card(`<h2>${ok?'Right':'Not quite'}: ${EF[q.ef][0]}</h2><canvas id="fCv" width="640" height="300"></canvas><p><b>${EF[q.ef][2]}. That takes about ${EF[q.ef][1]}.</b> Nobody measures most tornadoes from the inside. Teams look at the damage and work back to the wind.</p><p>${['A barn starts to lose roof metal at about 74 mph.','A barn’s walls fall at about 97 mph.','A small barn is gone at about 112 mph. To rate anything higher, teams need stronger buildings to look at.'][q.ef]}</p>`,`+${h} hype and ${ok?25:15} more seconds of light`);drawBarn($('fCv'),q.ef)},{once:true})}
  function drawBarn(c,ef){const x=c.getContext('2d'),W=c.width,H=c.height;let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7f8c90');g.addColorStop(.7,'#cfc7ae');g.addColorStop(.71,'#8a8152');g.addColorStop(1,'#5f5a35');x.fillStyle=g;x.fillRect(0,0,W,H);
    const B=(a,b,w,h,r,col)=>{x.save();x.translate(a,b);x.rotate(r);x.fillStyle=col;x.fillRect(-w/2,-h/2,w,h);x.fillStyle='#0003';x.fillRect(-w/2,h/2-2,w,2);x.restore()},poly=(p,col)=>{x.beginPath();p.forEach(q=>x.lineTo(q[0],q[1]));x.closePath();x.fillStyle=col;x.fill()};
    x.save();x.translate(320,232);if(ef===1)x.transform(1,0,-.16,1,0,0);
    if(ef<2){const h=ef?96:104;poly([[-150,0],[-150,-h],[150,-h],[150,0]],'#7e2d22');for(let i=-146;i<150;i+=13){x.fillStyle='#0002';x.fillRect(i,-h,2,h)}poly([[-34,0],[-34,-74],[34,-74],[34,0]],'#3a1b16');x.strokeStyle='#e8e0cf';x.lineWidth=5;x.strokeRect(-34,-74,68,74);
      if(!ef){poly([[-168,-h],[-128,-h-62],[128,-h-62],[168,-h]],'#9aa3a4');for(let i=-120;i<130;i+=16){x.fillStyle='#0002';x.fillRect(i,-h-62,2,62)}for(const[a,w]of[[-84,30],[22,46],[78,30]]){poly([[a,-h-4],[a,-h-58],[a+w,-h-58],[a+w,-h-4]],'#2c2320');for(let k=0;k<4;k++)B(a+w/2,-h-12-k*14,w,3,0,'#8c6d4b')}B(-190,-60,70,16,-.7,'#a7b0b1')}
      else{poly([[-150,-h],[-96,-h-30],[-30,-h+12],[36,-h-22],[150,-h]],'#5c3a2c');for(let i=0;i<6;i++)B(-110+i*44,-h-8+((i*7)%3)*8,78,7,(i%2?1:-1)*(.35+i*.08),'#8c6d4b');B(172,-26,120,14,.5,'#9aa3a4');B(-196,-14,92,12,-.2,'#7e2d22')}}
    else for(let i=0;i<34;i++){const a=HS(i,1,7),b=HS(i,2,7);B(-250+a*500,-8-b*34*(1-Math.abs(a-.5)*1.4),40+HS(i,3,7)*80,8,(HS(i,4,7)-.5)*1.6,['#7e2d22','#8c6d4b','#9aa3a4','#5c3a2c'][i%4])}
    x.restore();for(let i=0;i<5+ef*6;i++)B(30+HS(i,5,3)*580,246+HS(i,6,3)*44,26+HS(i,7,3)*30,5,(HS(i,8,3)-.5),['#8c6d4b','#7e2d22','#a7b0b1'][i%3])}

  // ----- roof camera: a slow turn around the rig while the tornado is right there -----
  function stepOwl(d){F.owlT-=d;if(!own('owl')||F.owlT>0||G.mode!=='drive'||Media.rec)return;const n=nearTor(P0.x,P0.z,600);if(!n||n.t.str<.5)return;const gap=n.D-coreAt(n.t);
    const past=gap<95&&F.owlGap!==undefined&&gap>F.owlGap+.02;F.owlGap=gap;if(!(past||P0.air>1.2))return;
    F.owlT=95;F.owlGap=undefined;F.owl={t:0,a0:Math.atan2(n.t.x-P0.x,-(n.t.z-P0.z)),air:P0.air>0};Media.rec={t:0,look:1e9,shoot:0,q:0,n:0,good:0,items:{},best:null,frames:[],max:0};G.mode='owl';$('hud').classList.remove('on');$('fOwl').classList.add('on');Snd.tick2()}
  function owlCam(dt,pt){const o=F.owl,k=P0;if(!o)return false;const u=cl(o.t/3.1),a=o.a0+Math.PI+(calm?.5:mix(-1.25,1.25,u)),r=mix(8.6,7.4,Math.sin(u*Math.PI))*(pt?1.3:1),x=k.x+Math.sin(a)*r,z=k.z-Math.cos(a)*r;
    cam.position.set(x,Math.max(k.y+1.5,hgt(x,z)+.7),z);cam.fov=pt?88:66;const L=Math.atan2(k.x-x,-(k.z-z));cam.rotation.set(.27,-L,0,'YXZ');return true}
  function stepOwlEnd(dt){const o=F.owl;if(!o)return;if(G.mode!=='owl'){if(!G.on){F.owl=null;Media.rec=null;$('fOwl').classList.remove('on')}return}o.t+=dt;if(Media.rec)Media.rec.t+=dt*.95;if(o.t<3.1)return;
    const f=Media.rec?Media.rec.frames:[];Media.rec=null;F.owl=null;$('fOwl').classList.remove('on');G.mode='drive';$('hud').classList.add('on');if(!f.length)return;const n=F.n.owl=(F.n.owl||0)+1,p=Math.round((o.air?650:480)*[1,.6,.4][Math.min(n-1,2)]/5)*5;
    deliver({title:'Roof camera',n:n>1?3:4,pts:p,tags:[{t:o.air?'All the way around, in the air':'All the way around',p,c:n<2?'new':''}],line:o.air?'You were flying, honey. The truck was flying. Play it again.':'I can see the whole thing, all the way around. How close was that?',clip:f})}

  // ----- lightning trigger -----
  function stepTrig(){const on=G.mode==='cam'&&own('trig')&&CamSet.get('trig')&&!Drone.on;$('fTrig').classList.toggle('on',on);if(!on||CamSet.open){F.trig=0;return}if(F.trig||performance.now()-K.camAt<350)return;
    if(bolts.some(l=>l.t>0&&seen(spot(K.fr,l.x,120,l.z),1))){F.trig=1;snap()}}

  // ----- cards: a page that waits for you -----
  let back=null;
  function card(html,win='',done=1){if(G.mode!=='field'){back=G.mode;G.mode='field'}$('fCard').innerHTML=html+(win?`<div class="fwin">${win}</div>`:'')+(done?'<button class="go" id="fDone">Back to driving</button>':'');show('fieldCard');if(done)$('fDone').addEventListener('click',uncard)}
  function uncard(){if(G.mode!=='field')return;G.mode='drive';show('');$('hud').classList.add('on')}
  const no=t=>{pop(t);Snd.bad();return false};

  // ----- the Gear button and its tray -----
  const count=id=>id==='pods'?F.podN:id==='balloon'?F.balN:byId[id]&&byId[id].pack?data()[id]:null;
  const tools=()=>ITEMS.filter(o=>o.s&&own(o.id));
  const spent=id=>count(id)===0||F.cd[id]>0||Drone.away(id);
  let keyT='';
  function tray(){const l=tools(),k=l.map(o=>o.id+(count(o.id)??'')+Math.ceil(F.cd[o.id]||0)+(Drone.away(o.id)?'x':'')).join()+data().book;if(k===keyT)return;keyT=k;
    $('fTray').innerHTML=l.map((o,i)=>{const c=count(o.id),d=Math.ceil(F.cd[o.id]||0);return`<button class="fi" data-id="${o.id}" ${spent(o.id)?'data-off="1"':''}><kbd>${i+1}</kbd>${o.i}<span>${o.s}</span>${c===null?'':`<em>${c}</em>`}${d?`<u>${d}s</u>`:Drone.away(o.id)?'<u>Out</u>':''}</button>`}).join('')+`<button class="fi" data-id="book" aria-pressed="${!!data().book}"><kbd>B</kbd>${ic('<path d="M6 5h9v22H6zM15 5h11v22H15M19 11h4M19 16h4"/>')}<span>Drone rules: ${data().book?'on':'off'}</span></button>`}
  function shut(){F.open=false;const b=$('fTray');if(b)b.classList.remove('on')}
  function toggle(){if(G.mode!=='drive'||P0.air>0)return;if(!tools().length)return;F.open=!F.open;keyT='';tray();$('fTray').classList.toggle('on',F.open);F.openT=8;Snd.tick2()}
  const USE={pods:dropPod,balloon:launch,hail:pickHail,survey,sparrow:()=>Drone.ask('sparrow'),hen:()=>Drone.ask('hen'),dand:()=>Drone.ask('dand'),glider:()=>Drone.ask('glider'),rocket:()=>Rocket.aim(),grocket:()=>Rocket.aim('grocket')};
  function use(id){if(id==='book'){data().book=data().book?0:1;save();keyT='';tray();F.openT=8;pop(data().book?'By the book: drone rules on':'By the book: off');Snd.tick2();return}
    if(G.mode!=='drive'||!own(id))return;if(F.cd[id]>0)return no(`${byId[id].s} ready in ${Math.ceil(F.cd[id])} seconds`);if(Drone.away(id))return no('It is out in a field. Follow the D on your radar');shut();USE[id]()}

  // ----- live readings: one small panel under the top strip -----
  let liveK='';
  function live(){const e=$('fLive'),p=F.pods.find(p=>p.live),b=F.bal;let h='',tr=null;
    if(p){h=`<b>Pod: ${spd(p.v)}</b><span>Pressure down ${Math.round(p.dpn)} mb</span>`;tr=p.tr}
    else if(b){const u=cl(b.t/BAL),alt=Math.round(u*30)*1000,T0=[86,82,78,74,84,84,76,80][G.day],spd=Math.round(mix(16,95,Math.pow(u,.8)));h=`<b>Balloon: ${alt.toLocaleString('en-US')} ft</b><span>${Math.round(T0-u*30*3.7)}°F, wind ${KM()?Math.round(spd*1.609)+' km/h':spd+' mph'} <i style="transform:rotate(${Math.round(mix(-45,95,Math.min(1,u*1.5)))}deg)">↑</i></span>`}
    else if(F.fc){
      const f=F.fc,current=storms[f.s.k]===f.s&&f.s.st===f.st&&f.s.cy===f.cy;
      h=!current?'<b>Storm changed</b><span>Recheck radar and your exit route.</span>':
        f.t>9?'<b>Balloon sounding</b><span>Changes in wind with height can help storms organize.</span>':
        `<b>${f.s.id} · ${f.trend}</b><span>${f.detail}</span>`;
    }
    else if(F.last){h=`<b>${F.last.h}</b><span>${F.last.b}</span>`;tr=F.last.tr}
    if(h!==liveK){liveK=h;e.innerHTML=h+(tr?'<canvas width="300" height="56"></canvas>':'');e.classList.toggle('on',!!h)}
    if(tr&&e.lastElementChild&&e.lastElementChild.getContext){const x=e.lastElementChild.getContext('2d'),n=tr.length,m=Math.max(30,...tr);x.clearRect(0,0,300,56);x.beginPath();tr.forEach((v,i)=>x.lineTo(4+i/69*292,6+v/m*46));x.strokeStyle='#ffc61a';x.lineWidth=4;x.lineJoin='round';x.stroke()}}

  let hT=0,gK='';
  function hud(dt){hT-=dt;if(F.open){F.openT-=dt;if(F.openT<0||P0.air>0)shut()}if(hT>0)return;hT=.15;const n=tools().length,b=$('bGear'),pa=F.podN>0&&!(F.cd.pods>0)&&own('pods')?pathAt(P0.x,P0.z):null,k=n+(pa?'p':'');
    if(k!==gK){gK=k;b.hidden=!n;b.classList.toggle('hot',!!pa)}
    if(pa&&F.pathT<=0&&pa.eta>6){F.pathT=25;pop('In its path. Drop a pod')}if(F.open)tray();live();
    // hail and survey reminders, rarely
    if(own('hail')&&(P0.hail||0)>.4&&!F.n.hail&&!F.said){F.said=1;hint('That is hail worth measuring. Stop and use the hail kit.')}}

  // ----- the shop section -----
  const tierName=p=>p<=100?100:p;
  function shop(s){const p=power(s),f=data(),e=$('fieldShop');const open=p>=100||Object.keys(f.own).length;
    e.innerHTML=`<h3>Field gear</h3><p>${open?'The serious stuff. Use it with the Gear button while you drive.':`The serious stuff: drones, pods, balloons and more. Opens at 100 star power. You have ${num(p)}.`}</p>`+(open?ITEMS.map(o=>{const has=!!f.own[o.id]&&!o.pack,lock=p<o.p,poor=s.cash<o.c;return`<button class="sign item" data-f="${o.id}" ${has||lock||poor?'disabled':''}><span><strong>${o.n}</strong>${o.d}<small>${o.pack?`You have ${f[o.id]}`:has?'Yours to keep':lock?`Opens at ${o.p} star power`:''}</small></span><b>${has?'Owned':money(o.c)}</b></button>`}).join('')+'<p>In real life, researchers fly drones near storms with training and permission. Flying a drone in severe weather is dangerous and often not allowed, so leave that part to the game.</p>':'')}
  function buyIt(id){const s=Career.s,o=byId[id],f=data();if(!o||power(s)<o.p||s.cash<o.c||f.own[id]&&!o.pack)return false;s.cash-=o.c;if(o.pack)f[id]+=o.pack;else f.own[id]=1;save();return true}

  // ----- radar marks -----
  function radar(x,pt,big,u,N){const mark=(X,Z,t,c)=>{const[a,b]=pt(X,Z);if(a<6*u||b<6*u||a>N-6*u||b>N-6*u)return;const w=(big?9:7)*u;x.beginPath();x.arc(a,b,w,0,7);x.fillStyle='#0a0d0e';x.fill();x.lineWidth=1.6*u;x.strokeStyle=c;x.stroke();x.fillStyle=c;x.font=`700 ${(big?12:9.5)*u}px B612,Overpass,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,a,b+.5*u)};
    // with pods aboard: where each tornado's foot is going, as a widening band
    if(own('pods')&&(F.podN||F.pods.length))for(const s of storms){const t=s&&s.tor;if(!t||t.d<.6)continue;const L=Math.min(60,s.dur-s.t-4)*s.v;if(L<40)continue;const R=t.o.f[0]+14,P1=(al,of)=>pt(t.x+s.vx*al+s.vz*of,t.z+s.vz*al-s.vx*of);x.beginPath();x.moveTo(...P1(0,-R));x.lineTo(...P1(L,-R-26));x.lineTo(...P1(L,R+26));x.lineTo(...P1(0,R));x.closePath();x.fillStyle='#ff9d1e55';x.fill();x.lineWidth=1.2*u;x.strokeStyle='#ffb84d';x.stroke()}
    for(const p of F.pods)mark(p.x,p.z,'P','#ff9d1e');for(const q of F.sites)if(!q.done)mark(q.x,q.z,'S','#7fd0ff');Drone.marks(mark)}

  // ----- page parts -----
  const CSS=`<style>
#bGear{display:flex;align-items:center;gap:7px;height:44px;padding:0 13px 0 10px;border-radius:9px;color:#fff;font:700 15px/1 Overpass,Arial,sans-serif;background:linear-gradient(#ffffff1c,#fff0 3px),linear-gradient(#2b3235f0,#12171af0);box-shadow:0 0 0 1px #000a,inset 0 0 0 1.5px #ffffff2e,0 5px 9px #0007;position:relative}
#bGear svg{width:25px;height:25px}#bGear:active{filter:brightness(1.3)}#bGear.hot{box-shadow:0 0 0 2px #ffc20e,0 0 15px #ffb300}#bGear kbd{right:-7px;top:-8px}
.left{position:relative}
#fTray{display:none;position:absolute;left:0;bottom:calc(100% + 8px);grid-template-columns:repeat(4,68px);gap:7px;padding:8px;border-radius:12px;background:#0c1012e0;box-shadow:0 0 0 1px #ffffff24,0 8px 18px #0008;z-index:4}
#fTray.on{display:grid}
.fi{position:relative;display:grid;justify-items:center;align-content:center;gap:3px;height:62px;border-radius:9px;color:#fff;background:linear-gradient(#353d40,#1b2022);box-shadow:inset 0 0 0 1px #ffffff2b;font:700 13px/1.05 Overpass,Arial,sans-serif;text-align:center}
.fi svg{width:27px;height:27px}.fi span{max-width:66px}.fi:active{filter:brightness(1.35)}.fi[data-off]{color:#a7afae;background:#15191b}
.fi em{position:absolute;right:4px;top:4px;min-width:18px;height:18px;border-radius:9px;background:#ffc20e;color:#14191b;font:900 13px/19px Overpass,Arial,sans-serif;font-style:normal}
.fi u{position:absolute;left:5px;top:5px;text-decoration:none;font-size:13px;color:#ffd467}.fi[aria-pressed=true]{box-shadow:inset 0 0 0 2px #ffc20e}.fi kbd{left:-4px;bottom:-5px}
#fLive{position:absolute;display:none;left:calc(12px + var(--sl));top:calc(232px + var(--st));width:196px;padding:9px 12px 8px;border-radius:9px;background:#0b0f11d6;box-shadow:0 0 0 1px #ffffff24;font:400 14px/1.25 var(--gear);color:#fff}
#fLive.on{display:block}#fLive b{display:block;font-size:15px;color:#ffd467}#fLive span{display:block}#fLive i{display:inline-block;font-style:normal;font-weight:700}#fLive canvas{display:block;width:100%;height:30px;margin-top:5px}
#fieldCard{z-index:3}#fCard{display:grid;gap:12px;justify-items:center;text-align:center;width:min(480px,100%)}#fCard h2{font-size:30px}#fCard canvas{width:100%;border-radius:9px;box-shadow:0 0 0 2px #f6f3e8,0 8px 18px #0009}#fCard p{font-size:16px;line-height:1.35;max-width:46ch}#fCard .go{width:min(330px,100%)}
.fwin{font-weight:900;font-size:23px;color:var(--yel);line-height:1}.fq{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%}.fq button{min-height:66px;padding:12px 8px 9px;font-size:14px;line-height:1.2}.fq strong{display:block;font-size:20px}
#fTrig{display:none;position:absolute;left:8px;top:8px;padding:4px 9px 2px;border-radius:5px;background:#0a0d0ecc;color:#cfe3ff;font:700 13px/1.3 var(--gear)}#fTrig.on{display:block}
#fOwl{display:none;position:fixed;left:0;right:0;bottom:calc(26px + var(--sb));text-align:center;font-weight:900;font-size:24px;color:#fff;text-shadow:0 1px 3px #000,0 0 14px #000;pointer-events:none}#fOwl.on{display:block}
#fieldShop{display:grid;gap:12px}#fieldShop p{font-size:15px;line-height:1.35}#fieldShop h3{margin:0}
@media (max-width:359px){#fTray{grid-template-columns:repeat(4,64px)}}
@media (orientation:landscape){#fTray{left:calc(100% + 10px);bottom:0;grid-template-columns:repeat(4,66px)}#fLive{left:calc(256px + var(--sl));top:calc(58px + var(--st));width:190px}#fCard{grid-template-columns:1.1fr 1fr;width:min(820px,100%);gap:8px 22px;text-align:left;justify-items:start;align-items:center}#fCard h2{font-size:26px;text-align:left}#fCard canvas{grid-column:1;grid-row:1/7}#fCard>*:not(canvas){grid-column:2}#fCard p{font-size:15px}.fq{gap:7px}}
@media (orientation:landscape) and (min-height:521px){#fLive{left:calc(330px + var(--sl));top:calc(24px + var(--st))}}
@media (orientation:landscape) and (max-width:700px){#fLive{width:150px;left:calc(240px + var(--sl))}}
</style>`;
  Mods.html(CSS+`<section id="fieldCard" class="scr sheet"><div id="fCard"></div></section><div id="fOwl">Roof camera replay</div>`);

  Mods.slow={...Mods.slow,field:.02,owl:.16};
  Mods.add({
    init(){
      $('wheel').insertAdjacentHTML('beforeend',`<button id="bGear" hidden>${ic('<path d="M4 11h24v15H4zM11 11V7h10v4M4 17h24M14 15h4v4h-4z"/>')}<span>Gear</span><kbd>G</kbd></button>`);document.querySelector('.foot .left').insertAdjacentHTML('afterbegin',`<div id="fTray" role="group" aria-label="Field gear"></div>`);
      $('hud').insertAdjacentHTML('beforeend','<div id="fLive"></div>');$('fr').insertAdjacentHTML('beforeend','<span id="fTrig">Lightning trigger on</span>');
      $('gear').insertAdjacentHTML('afterend','<div id="fieldShop"></div>');
      $('bGear').addEventListener('pointerdown',e=>{e.preventDefault();toggle()});$('bGear').addEventListener('click',e=>{if(e.detail===0)toggle()});
      $('fTray').addEventListener('click',e=>{const b=e.target.closest('.fi');if(b)use(b.dataset.id)});
      $('fieldShop').addEventListener('click',e=>{const b=e.target.closest('.item');if(!b)return;e.stopPropagation();if(b.disabled||!buyIt(b.dataset.f))return;Snd.win(4);const y=$('shop').scrollTop;goShop();$('shop').scrollTop=y});
      document.querySelector('#pause .keys').textContent+=' G opens your gear.';
      SALES['air:in']=170;SALES['air:up']=90;setTimeout(()=>{if(window.dryline)Object.assign(window.dryline,{Field,Drone})},0)},
    begin(){build();reset();dressSites();setPods();balM.visible=false},
    step(d){F.hintT-=d;F.pathT-=d;for(const k in F.cd)F.cd[k]=Math.max(0,F.cd[k]-d);if(F.last&&(F.last.t-=d)<0)F.last=null;stepPods(d);stepBal(d);stepSites(d);stepOwl(d)},
    tick(dt){if(!G.on){if(F.owl)stepOwlEnd(dt);return}stepOwlEnd(dt);stepTrig()},
    hud,shop,radar,
    cam(dt,pt){return (G.mode==='owl'||G.mode==='air'&&F.owl)&&owlCam(dt,pt)},
    key(k,e,m){if(m==='field'){if(!e.repeat&&(k==='Enter'||k===' '||k==='Escape')&&$('fDone'))uncard();return k==='Escape'||k===' '||k==='Enter'&&!e.target.closest('.fq')}if(m!=='drive')return false;if(k==='g'){if(e.repeat)return true;if(F.open){const o=tools().find(o=>!spent(o.id));o?use(o.id):toggle()}else toggle();return true}
      if(!F.open)return false;if(k==='Escape'){shut();return true}if(k==='b'){use('book');return true}const o=tools()[+k-1];if(o){use(o.id);return true}return false},
    pay(add){for(const l in F.sales)add(l,F.sales[l])},
    hub(s){const b=$('hubShop'),f=data();if(power(s)>=100&&!f.seen){b.textContent='New: field gear'}},
    finish(){shut();if(Media.rec&&F.owl){Media.rec=null;F.owl=null}}
  });
  Mods.add({shop(s){if(power(s)>=100&&!data().seen){data().seen=1;save()}}});
  return{wind,coreAt,axis,drop,nearTor,pathAt,forecast,ITEMS,byId,own,data,F,use,toggle,tools,buyIt,earn,sell,hint,cool,card,uncard,no,mph,ft,VMAX,drawHail,drawBarn,result,like}})();
