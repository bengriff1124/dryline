
// ===== Career: hype and money make you a bigger name, until the host wants you more than anyone =====
// Star power = hype earned / 100 + money earned / 10. It sets your contract, how risky the days get, and places you among the paid streamers.
const CAMX=[0,10,20,35,45,55],GIMX=[0,15,30,50,65,80],PRO=800; // PRO: star power that opens levels 4 and 5
const GEAR=[
 {id:'cam',n:'Camera body',d:'Every photo and clip earns more hype',f:l=>`+${CAMX[l]}% hype`,c:300},
 {id:'card',n:'Memory and uplink',d:'Send shots faster, film longer clips',f:l=>`${[7,6,5,4,3.5,3][l]} s between photos, ${[10,11,13,15,17,20][l]} s clips`,c:250},
 {id:'gim',n:'Gimbal',d:'Steadier video is worth more',f:l=>`+${GIMX[l]}% on clips`,c:220},
 {id:'rad',n:'Radar',d:'See farther, and get a touchdown warning',f:l=>['Standard range','+20% range','+35% range, touchdown alerts','+50% range, touchdown alerts','+65% range, touchdown alerts','+80% range, touchdown alerts'][l],c:200},
 {id:'eng',n:'Engine',d:'More top speed and pull',f:l=>`+${[0,5,10,16,20,24][l]}% speed, +${[0,5,10,16,28,40][l]}% pull`,c:280},
 {id:'tyr',n:'Tires',d:'More grip, and better off the road',f:l=>`+${[0,8,16,25,32,40][l]}% grip`,c:220},
 {id:'arm',n:'Hail armor',d:'Shrug off hail and get closer',f:l=>`+${[0,10,20,30,36,42][l]}% protection`,c:220},
 {id:'mgr',n:'Ad manager',d:'Your hype brings in more money',f:l=>`+${[0,15,30,50,65,80][l]}% ad money`,c:300}];
const priceOf=(g,l)=>Math.round(g.c*[1,2.6,6,14,24][l]/10)*10;
const maxOf=g=>g.m||3,opensAt=(g,l)=>Math.max(g.p||0,l>2?PRO:0); // parts are added in 48_parts.js
const HIRES=[{n:'Cole Abara',d:'Films from the east side of the storm',c:600,m:80,h:400},{n:'June Castellano',d:'Drone pilot with a big following',c:1600,m:180,h:900},{n:'The Marsh Sisters',d:'Two vans, one very loud show',c:3600,m:380,h:2000}];
// invented paid streamers: they grow a little every show, up to a ceiling, so you can always catch them
const RIVALS=[['Otis Brandt','Slow and steady',90,6,160],['Pip Delgado','Porch cam regular',240,10,360],['Nadia Volkova','Lives for hail',480,18,700],['The Fenwick Twins','Always arguing, always live',800,25,1100],['Mags Shaw','Dot’s number one',1500,60,2100]];
const DEALS=[[0,'Unpaid','Send me something good and we’ll talk money.',0],[100,'Freelancer','I pay for good pictures. Yours are good.',100],[350,'Paid streamer','You’re on the payroll, honey.',250],[800,'Headliner','People tune in asking for you.',450],[1400,'Top billing','I’ve got one hook left above my desk.',700]];
const FAVORITE=1000; // pay per show once you are the favorite
const SPONSORS=[['Tallgrass Tires','a barn, silo or turbine with the storm',150,c=>Object.keys(c).some(k=>k.startsWith('mark:'))],['Prairie Pop','lightning in a shot',140,c=>c.bolt||c.torbolt],['Gable & Sons Roofing','a photo from inside the hail',220,c=>c.hail],['Longway Batteries','three video clips',200,c=>G.shots.filter(s=>s.f||s.wasClip).length>2],
 ['Hi-Plains Insurance','a tornado touching down',320,c=>c.touch||c.drop],['Two Forks Diner','two tornadoes in one shot',500,c=>c.two||c.three],['Bluestem Windows','a rainbow with the storm',400,c=>c.bow],['Cedar Creek Coffee','three different storms or angles',180,c=>new Set(Media.log.map(l=>l.sid+l.sector)).size>2],['Wheatland Radio','a tornado and lightning together',420,c=>c.torbolt]];
// what TV stations pay, once a show, for a rare moment
const SALES={drop:90,touch:120,rope:80,torbolt:160,bow:160,two:260,three:520,close:90,nightbolt:140};
const CNEW=()=>({v:1,cash:0,hype:0,earned:0,show:0,gear:{},hires:0,fav:0,last:null,tier:0});
const Career={on:false,get s(){return SAVE.career||(SAVE.career=CNEW())}};
const money=n=>'$'+Math.round(n).toLocaleString('en-US'), num=n=>Math.round(n).toLocaleString('en-US');
// Parts of the rig (tab 'rig') belong to one rig: Career.s.rigs[rig id]. Everything else is shared, in Career.s.gear.
// Careers from before Dec 26 kept rig parts in gear: they go to the rig that is being driven.
const partOf={};
function boxOf(id,rig=CREW[G.crew].id,s=Career.s){if(partOf[id]===undefined)partOf[id]=(GEAR.find(g=>g.id===id)||{}).t==='rig';if(!partOf[id])return s.gear;
  const R=s.rigs||(s.rigs={});for(const g of GEAR)if(g.t==='rig'&&g.id in s.gear){const b=R[CREW[G.crew].id]||(R[CREW[G.crew].id]={});b[g.id]=Math.max(b[g.id]|0,s.gear[g.id]|0);delete s.gear[g.id]}return R[rig]||(R[rig]={})}
const levelOf=(id,rig)=>boxOf(id,rig)[id]|0;
const lv=id=>Career.on?levelOf(id):0;
const power=(s=Career.s)=>Math.floor(s.hype/100+s.earned/10);
const rivalPower=(r,show)=>Math.min(r[4],r[2]+r[3]*show);
const tierOf=p=>DEALS.filter(d=>p>=d[0]).length-1;
const place5=(s=Career.s)=>1+RIVALS.filter(r=>rivalPower(r,s.show)>power(s)).length;
// the chosen chaser with everything bolted on
let _ck='',_cv=null;
function geared(c){if(!Career.on)return c;const k=c.id+JSON.stringify([boxOf('eng'),Career.s.gear]);if(k!==_ck){_ck=k;const e=1+[0,.05,.10,.16,.2,.24][lv('eng')],t=1+[0,.08,.16,.25,.32,.4][lv('tyr')],sus=[0,.25,.5,.75][lv('sus')],awd=[0,.35,.7,1][lv('awd')];
  _cv=Object.assign({},c,{v:c.v*e,ac:c.ac*(1+[0,.05,.1,.16,.28,.4][lv('eng')]),grip:c.grip*t,gx:t,turn:c.turn*[1,1.05,1.1,1.15][lv('str')],brk:[1,1.15,1.3,1.5][lv('brk')],sus,awd,hold:[0,.25,.45,.65][lv('anc')],off:Math.min(.9,c.off*(1+(t-1)*.8)+sus*.1+awd*.08),arm:Math.min(.92,c.arm+[0,.1,.2,.3,.36,.42][lv('arm')])})}return _cv}
function fitGear(){Media.PHOTO_WAIT=[7,6,5,4,3.5,3][lv('card')];Media.CLIP_MAX=[10,11,13,15,17,20][lv('card')];Media.CLIP_WAIT=[15,14,12,10,9,8][lv('card')]}
const radarX=()=>(crew().id==='kingfisher'?1.35:1)*[1,1.2,1.35,1.5,1.65,1.8][lv('rad')];
const offers=()=>{const s=Career.s,n=Math.min(SPONSORS.length,4+s.tier*2),a=(s.show*2)%n;return[SPONSORS[a],SPONSORS[(a+1+(s.show%2))%n]]};

function paycheck(){ // called once when a career show ends
  const work=Math.min(1,Math.max(G.t/G.len,G.hype/DAYS[G.day].goal[0])),s=Career.s,L=[],add=(t,v)=>{v=Math.round(v/5)*5;if(v)L.push([t,v])},p0=power(),b0=place5(),deal=s.fav?FAVORITE:DEALS[s.tier][3];
  add('Ads on '+num(G.hype)+' hype',G.hype/20*(1+[0,.15,.3,.5,.65,.8][lv('mgr')]));add(s.fav?'Dot’s favorite, show pay':DEALS[s.tier][1]+' pay',deal*work); // a show that ends early pays its share
  for(const k in Career.sold)add('TV sale: '+Career.sold[k],SALES[k]);
  const sp=Career.sponsor;if(sp&&sp[3](Media.count))add(sp[0],sp[2]);
  Crew.pay((t,v)=>add(t,v*work));
  Mods.run('pay',add,s);
  if(!L.length||L.reduce((a,l)=>a+l[1],0)<250)add('Dot tops it up',100);Trip.income(add,work);
  let sum=L.reduce((a,l)=>a+l[1],0);const tow=Math.min(sum-50,(G.tows||0)*50);if(tow>0){L.push(['Tow truck',-tow]);sum-=tow}
  sum-=Trip.payAll(L,s.cash+sum,work);sum-=Trip.bill(L,s.cash+sum);
  Crew.payday();
  s.cash+=sum;s.earned+=Math.max(0,sum);s.hype+=G.hype;s.show++;const p=power(),b=place5(),t=Math.max(s.tier,tierOf(p)),up=t>s.tier;s.tier=t;const won=!s.fav&&b===1;if(won)s.fav=1;
  s.last={L,sum,team:Crew.team?Crew.team.sum:0,dp:p-p0,up,won,rose:b<b0};Career.sponsor=null;save()}

// ----- screens -----
function goHub(){
  Snd.init();Career.on=true;Trip.home();const s=Career.s;poster(1);G.on=false;G.mode='hub';$('hud').classList.remove('on');show('hub');
  const p=power(),pl=place5(),next=DEALS[s.tier+1],l=s.last,line=!s.show?'New face? Good. Show me what you’ve got.':l&&l.won?'That hook above my desk? It’s yours. You’re my favorite.':s.fav?'There’s my favorite. What are we chasing?':l&&l.up?DEALS[s.tier][2]:l&&l.rose?'You just passed somebody. They noticed. So did I.':'Same time tomorrow? Bring me something I haven’t seen.';
  $('hubTop').innerHTML=`<div><b>${money(s.cash)}</b><span>to spend</span></div><div><b>${num(p)}</b><span>star power</span></div><div><b>${s.fav?'Dot’s favorite':DEALS[s.tier][1]}</b><span>${money(s.fav?FAVORITE:DEALS[s.tier][3])} a show</span></div>`;
  $('hubSay').innerHTML=`${DOT}<p>${line}</p>`;
  $('hubPay').innerHTML=l?`<h3>${l.sum<0?'Last show cost':'Last show paid'} ${money(Math.abs(l.sum))}</h3>${l.L.map(r=>`<div><span>${r[0]}</span><b>${r[1]<0?'-':''}${money(Math.abs(r[1]))}</b></div>`).join('')}${l.left?`<div><span>Left behind in a field</span><b>${l.left.join(', ')}</b></div>`:''}${l.team?`<div><span>Hype from your team</span><b>+${num(l.team)}</b></div>`:''}<div class="tot2"><span>Star power</span><b>+${l.dp}</b></div>`:'<h3>How you get paid</h3><p>Hype brings ad money. Rare moments sell to TV. Sponsors pay for what they ask for. Towns far away cost gas but pay more. Spend it on better gear, start a company, hire and pay a crew, and climb until Dot wants you most.</p>';
  const board=[...RIVALS.map(r=>[r[0],r[1],rivalPower(r,s.show)]),['You',crew().name,p]].sort((a,b)=>b[2]-a[2]||(a[0]==='You'?-1:1)),max=board[0][2]||1;
  $('hubBoard').innerHTML=`<h3>Paid streamers, ranked by star power</h3>${board.map((r,i)=>`<div class="${r[0]==='You'?'me':''}"><em>${i+1}</em><span>${r[0]}<small>${r[1]}</small></span><b>${num(r[2])}</b><i style="width:${Math.max(3,r[2]/max*100)}%"></i></div>`).join('')}<p>${s.fav?'You are Dot’s favorite for good. Keep chasing.':next?`${num(next[0]-p)} more star power makes you ${/^[aeiou]/i.test(next[1])?'an ':next[1]==='Top billing'?'':'a '}${next[1].toLowerCase()}.`:`Pass ${board[pl-2]?board[pl-2][0]:'everyone'} to climb.`}</p>`;
  if(!Career.sponsor)Career.sponsor=offers()[0];
  $('hubShop').textContent=s.show&&!s.parts?'New parts in the shop':GEAR.some(g=>canBuy(g))?'Buy gear: '+money(s.cash):'Gear shop';
  $('hubSpon').innerHTML='<h3>Pick a sponsor for the next show</h3>'+offers().map((o,i)=>`<button class="sign" data-o="${i}" aria-pressed="${Career.sponsor===o}"><span><strong>${o[0]}</strong>Wants ${o[1]}</span><b>${money(o[2])}</b></button>`).join('');
  Mods.run('hub',s);$('hub').scrollTop=0;if(l&&(l.won||l.up)){Snd.win(5);l.up=l.won=false;save()}}
const canBuy=g=>{const s=Career.s,l=levelOf(g.id);return l<maxOf(g)&&power(s)>=opensAt(g,l)&&s.cash>=priceOf(g,l)};
function goShop(){G.mode='shop';show('shop');const s=Career.s;s.parts=1;$('shopCash').textContent=money(s.cash);
  $('rigNow').innerHTML=Parts.barsHtml();const pw=power(s);
  $('gear').innerHTML=GEAR.map((g,i)=>{const l=levelOf(g.id),m=maxOf(g),c=l<m?priceOf(g,l):0,at=opensAt(g,l),shut=l<m&&pw<at;return`<button class="sign item g-${g.t}" data-g="${i}" ${canBuy(g)?'':'disabled'}><span><strong>${g.n}</strong>${g.d}<small><b>${l>=m?g.f(l):l?g.f(l)+' → '+g.f(l+1):g.f(1)}</b></small><small class="why">${g.w}</small></span><span class="pips">${Array.from({length:m},(_,k)=>`<i class="${k<l?'on':''}"></i>`).join('')}</span><b>${l>=m?'Maxed':shut?`<small>Opens at ${num(at)} star power</small>`:money(c)}</b></button>`}).join('');
  $('team').innerHTML=HIRES.map((h,i)=>{const own=i<s.hires,can=i===s.hires&&s.cash>=h.c;return`<button class="sign item" data-h="${i}" ${can?'':'disabled'}><span><strong>${h.n}</strong>${h.d}<small>Every show: +${money(h.m)} and +${num(h.h)} hype</small></span><b>${own?'On your team':i>s.hires?'Sign the one above first':money(h.c)}</b></button>`}).join('');Mods.run('shop',Career.s)}
function buy(kind,i){if(Mods.any('buy',kind,i))return;const s=Career.s;if(kind==='g'){const g=GEAR[i],l=levelOf(g.id),c=priceOf(g,l);if(!canBuy(g))return;s.cash-=c;boxOf(g.id)[g.id]=l+1}else{const h=HIRES[i];if(i!==s.hires||s.cash<h.c)return;s.cash-=h.c;s.hires++}
  Snd.win(4);fitGear();save();const y=$('shop').scrollTop;goShop();$('shop').scrollTop=y}
// with a good radar, call the touchdown before it happens
function touchdownCall(){if(lv('rad')<2)return;for(const s of storms)if(s&&s.st==='rot'&&s.dur-s.t<9&&!s.called&&Math.hypot(s.x-P0.x,s.z-P0.z)<2600){s.called=1;say(`Radar says ${s.id} drops a tornado any second.`,'warn')}}
