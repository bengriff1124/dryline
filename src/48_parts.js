// ===== More to buy: parts that change how the rig drives, tools that read the sky, and things that make a better show =====
// Adds to GEAR (48_career.js). t: shop tab. p: star power that opens it. m: levels. w: what real crews do.
// Levels 4 and 5 of the first eight parts open at PRO star power. geared() in 48_career.js turns levels into driving numbers.
{const old={
  cam:['show','Storms are dark. Real crews buy cameras that see well in dim light.'],
  card:['show','Crews send video over several phone networks at once, because one tower is easily overloaded.'],
  gim:['show','Small motors cancel shaking hands and wind.'],
  rad:['sky','Chasers get radar over the phone network. It is minutes old, so they trust their eyes too.'],
  eng:['rig','Real chasers rarely need speed. They leave early and wait in the right place.'],
  tyr:['rig','Rain turns dirt roads to slick mud. Good tread is what gets a crew out.'],
  arm:['rig','Some chase trucks carry a metal screen over the windshield. Baseball-size hail can fall at more than 70 mph.'],
  mgr:['show','Many chasers pay for gas with ads, tours and video sales. Few live from chasing alone.']};
 for(const g of GEAR)Object.assign(g,{m:5,p:0,t:old[g.id][0],w:old[g.id][1]})}
GEAR.push(
 {id:'sus',t:'rig',p:0,m:3,n:'Suspension',d:'Smoother over ditches and fields, and it sits taller',f:l=>l?`${[0,25,50,75][l]}% less lost in ditches`:'Standard springs',c:320,w:'Country roads have ruts and ditches. Long springs keep all four wheels on the ground.'},
 {id:'brk',t:'rig',p:0,m:3,n:'Brakes',d:'Stop shorter, and carry more speed up to a corner',f:l=>`+${[0,15,30,50][l]}% braking`,c:280,w:'A wet road can double the distance a car needs to stop.'},
 {id:'str',t:'rig',p:100,m:3,n:'Steering and sway bars',d:'Quicker turns with less lean',f:l=>`+${[0,5,10,15][l]}% turning`,c:300,w:'A sway bar ties the left and right wheels together, so the body leans less in a turn.'},
 {id:'awd',t:'rig',p:100,m:3,n:'Four-wheel drive',d:'Pull and grip on gravel, mud and grass',f:l=>l?`+${[0,24,47,67][l]}% pull off the road`:'Two driven wheels',c:420,w:'Four driven wheels help you get moving in mud. They do not help you stop.'},
 {id:'kit',t:'rig',p:350,m:3,n:'Field repair kit',d:'In Park, your crew fixes the rig on the spot',f:l=>l?`Fixes up to ${[0,60,80,100][l]}%`:'Repair shops only',c:350,w:'Crews carry a spare tire, a jack, tape and tools. The nearest garage can be an hour away.'},
 {id:'anc',t:'rig',p:350,m:3,n:'Skirts and ground spikes',d:'Harder for wind to lift, most of all in Park',f:l=>l?`${[0,25,45,65][l]}% less pull from a tornado`:'Nothing holds you down',c:700,w:'A few armored research trucks drop skirts and push spikes into the ground, so wind cannot get under them. Everyone else keeps their distance.'},
 {id:'now',t:'sky',p:0,m:3,n:'Nowcaster',d:'Someone at home who tells you what comes next',f:l=>['Nobody on the phone','Warns when a storm is about to rotate','Also says when a tornado is ending','Earlier calls, for storms farther away'][l],c:300,w:'A nowcaster sits at home with every screen open and tells the crew what the radar shows.'},
 {id:'esc',t:'sky',p:100,m:3,n:'Escape planner',d:'Warns when a tornado is coming at you, and says which way to go',f:l=>l?`${[0,12,20,30][l]} seconds of warning`:'No warning',c:260,w:'Crews plan a way out before they get close, and leave at a right angle to the storm’s path.'},
 {id:'wxs',t:'sky',p:350,m:3,n:'Roof weather station',d:'Reads wind and pressure near a storm. Up to 6 readings a show',f:l=>l?`${money([0,25,40,60][l])} for each reading`:'No readings',c:380,w:'Radar cannot see close to the ground, so readings and trained spotters fill the gap.'},
 {id:'dash',t:'show',p:0,m:3,n:'Dash camera',d:'Earns hype while a storm is ahead of you, hands free',f:l=>l?`${[0,2,3,5][l]} hype a second near a tornado`:'No dash camera',c:350,w:'Dash cameras run all day, so nothing is missed while both hands stay on the wheel.'},
 {id:'mic',t:'show',p:100,m:3,n:'Storm microphone',d:'Clips close to a tornado are worth more',f:l=>`+${[0,10,20,30][l]}% on close clips`,c:260,w:'Wind ruins sound. A furry cover on the microphone lets the roar through.'},
 {id:'sat',t:'show',p:350,m:3,n:'Satellite link',d:'Stay live in the middle of nowhere, so streaks last longer',f:l=>`${[80,100,120,150][l]} seconds to keep a streak`,c:480,w:'Storms often form where phones have no signal. A dish on the roof keeps the stream up.'},
 {id:'prd',t:'show',p:350,m:3,n:'Stream producer',d:'Dot’s requests pay more hype',f:l=>`+${[0,20,40,60][l]}% on requests`,c:520,w:'A producer at home picks the shots and reads the chat, so the driver only has to drive.'});

const Parts=(()=>{
  const F={},reset=()=>Object.assign(F,{dash:0,said:0,wx:{},n:0,esc:0,fix:0,line:0});reset();
  const each=f=>{for(const s of storms)if(s){const o=s.tor||s;f(s,s.tor,Math.hypot(o.x-P0.x,o.z-P0.z),o)}};
  const call=t=>{if(F.line>0||radio('Nowcaster',t)===false)return false;F.line=5;return true};
  function nowcast(){const l=lv('now');if(!l)return;const lead=l>2?30:16,far=l>2?4200:2800;
    each((s,t,D)=>{if(D>far)return;const left=s.dur-s.t,key=s.st+s.id+s.left;if(s.nc===key)return;
      if(s.st==='build'&&left<lead&&call(`${s.id} should start to rotate soon.`)||l>1&&t&&t.down&&left<lead*.7&&call(`The tornado on ${s.id} is getting weak. Get your shot now.`))s.nc=key})}
  // a tornado moves with its storm. Is the rig inside its path, and how long until it gets here?
  const WAY=['north','northeast','east','southeast','south','southwest','west','northwest'];
  function threat(s,t){const dx=P0.x-t.x,dz=P0.z-t.z,al=dx*s.vx+dz*s.vz,side=dx*-s.vz+dz*s.vx,R=t.o.f[0]*2.2+60;if(al<0||Math.abs(side)>R)return null;
    const q=side<0?-1:1;return{secs:Math.max(0,al-R*.5)/s.v,way:WAY[Math.round(Math.atan2(-s.vz*q,-s.vx*q)/(Math.PI/4))+8&7]}}
  function escape(d){F.esc-=d;const l=lv('esc');if(!l||F.esc>0)return;each((s,t)=>{if(!t||t.str<.3||F.esc>0)return;const q=threat(s,t);if(q&&q.secs<[0,12,20,30][l]&&s.dur-s.t>q.secs){F.esc=16;say(`The tornado is coming at you. Go ${q.way}.`,'warn');Touch.buzz(30)}})}
  function station(d){const l=lv('wxs');if(!l||F.n>=6)return;each((s,t,D)=>{const k=s.id+(t&&t.down?t.key:s.st==='rot'?'r'+s.left:'');if(D>1300||!t&&s.st!=='rot'||F.wx[k]>=4||F.n>=6)return;F.wx[k]=(F.wx[k]||0)+d;if(F.wx[k]>=4){F.n++;pop(`Reading saved +${money([0,25,40,60][l])}`);Snd.tick2()}})}
  function dash(d){const l=lv('dash');if(!l||P0.air>0||Media.rec)return;let r=0;each((s,t,D,o)=>{if(Math.abs(angd(P0.yaw,Math.atan2(o.x-P0.x,-(o.z-P0.z))))>.8)return;r=Math.max(r,t&&t.d>.5&&D<1700?1:s.st==='rot'&&D<1000?.4:0)});
    F.dash+=r*[0,2,3,5][l]*d;if(F.dash>=50){F.dash-=50;hype(50);if(!F.said){F.said=1;pop('Dash camera +50')}}}
  function repair(d){const l=lv('kit'),top=[0,.6,.8,1][l];if(!l||!P0.park||P0.air>0||P0.hail>.1||P0.near<60||P0.hp>=top){F.fix=0;return}
    if(!F.fix){F.fix=1;pop('Fixing the rig')}P0.hp=Math.min(top,P0.hp+d*[0,.02,.03,.045][l]);if(P0.hp>=top)pop('Fixed as well as we can')}
  Mods.add({begin:reset,
    step(d){const c=crew(),drop=c.hold&&P0.park&&G.mode!=='garage'?-.05-.12*c.hold:0;P0.lift=mix(P0.lift||0,.045*lv('sus')+drop,1-Math.exp(-d*4));
      if(!Career.on||!G.on)return;F.line-=d;nowcast();escape(d);station(d);dash(d);repair(d)},
    pay(add){if(F.n)add('Storm readings sold',F.n*[0,25,40,60][lv('wxs')])}});
  // ----- the shop: what the rig can do now, factory part in white and bought part in yellow -----
  const base=()=>CREW[G.crew],bars=()=>{const b=base(),c=geared(b),row=(n,a,v,max,txt)=>[n,cl(a/max),cl(v/max),txt];return[
    row('Top speed',b.v,c.v,95,spd(c.v)),
    row('Grip',1,(c.gx||1)*(c.turn/b.turn),1.7,'+'+Math.round(((c.gx||1)*(c.turn/b.turn)-1)*100)+'%'),
    row('Brakes',1,c.brk||1,1.6,'+'+Math.round(((c.brk||1)-1)*100)+'%'),
    row('Off the road',b.off*b.v,c.off*c.v,75,spd(c.off*c.v)),
    row('Armor',b.arm,c.arm,1,Math.round(c.arm*100)+'%')]};
  // how many part levels each rig has, and a row of buttons that takes another rig out of the garage
  const all=()=>GEAR.reduce((a,g)=>a+(g.t==='rig'?maxOf(g):0),0),count=id=>GEAR.reduce((a,g)=>a+(g.t==='rig'?levelOf(g.id,id):0),0);
  const rows=()=>bars().map(([n,a,v,t])=>`<div><span>${n}</span><i><u style="width:${v*100}%"></u><s style="width:${Math.min(a,v)*100}%"></s></i><b>${t}</b></div>`).join('');
  const barsHtml=()=>`<div class="rigs">${CREW.map((c,i)=>`<button data-rig="${i}" aria-pressed="${i===G.crew}">${c.rig}<small>${count(c.id)} of ${all()}</small></button>`).join('')}</div>${rows()}<p>These parts stay on the ${base().rig}. Each rig has its own. Everything under the other tabs works with all of them.</p>`;
  function pick(i){if(i===G.crew||!CREW[i])return;turn(i-G.crew);const y=$('shop').scrollTop;goShop();$('shop').scrollTop=y}
  const cardHtml=()=>Career.on?`<h3>${count(base().id)?`${count(base().id)} of ${all()} upgrades on this rig`:'No upgrades on this rig yet'}</h3>${rows()}`:'';
  return{F,threat,bars,barsHtml,cardHtml,count,all,pick}})();
