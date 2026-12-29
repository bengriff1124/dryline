// ===== Trips: how far the money goes. And the company a player starts with the first hire =====
// Career only. A town costs gas for the way there and back. Every crew car and every piece of field gear that comes along adds to it,
// and the TV station in that town pays more the farther it is from home. Home is always free, so there is always a show.
// Once there is a company, everybody who drives on a chase gets a day's pay: the driver of your rig and each crew member who comes.
// SAVE.career.stay: who stays home ({cole:1, gear:1}). SAVE.career.co: the company ({n: name}).
GEAR.push({id:'mpg',t:'rig',p:0,m:3,n:'Fuel saver',d:'Every trip costs less gas',f:l=>l?`${10*l}% less gas`:'Factory tank',c:300,w:'Chasers often drive hundreds of miles for one storm. Gas is one of the biggest bills they have.'});
GEAR.push({id:'tank',t:'rig',p:100,m:2,n:'Extra fuel tank',d:'When the best sky is somewhere else, drive on to it the same day',f:l=>l?`Drive on up to ${far0([0,150,300][l])} farther`:'One town a day',c:600,w:'Real chasers often change plans in the afternoon and drive hundreds of miles more. A full tank keeps that choice open.'});
const far0=m=>KM()?Math.round(m*1.609/10)*10+' km':m+' miles';
const Trip=(()=>{
  const GAS=.8,CAR=.1,KIT=.03,TV=1.35,WORTH={good:1,fair:.75,poor:.5}; // dollars a mile, one way; what each extra car and each piece of gear adds
  const R=Math.PI/180,five=v=>Math.round(v/5)*5;
  const dist=(p,q)=>{const a=Math.sin((p.la-q.la)*R/2)**2+Math.cos(p.la*R)*Math.cos(q.la*R)*Math.sin((p.lo-q.lo)*R/2)**2;return five(2*3959*Math.asin(Math.sqrt(a))*1.1)};
  // the second base: a garage rented in another town (SAVE.career.base, a town's id). Trips start from the closer one; TV pay still counts from home
  const BASE=3500,RENT=60,PRO2=350,base=()=>Career.on&&TOWNS_().find(p=>p.id===Career.s.base&&p!==HOME)||null,TOWNS_=()=>Outlook.TOWNS;
  const nearB=p=>{const b=base();return!!b&&dist(p,b)<dist(p,HOME)},miles=p=>nearB(p)?dist(p,base()):dist(p,HOME);
  const canBase=p=>Career.on&&p!==HOME&&(!base()||base()!==p)&&(power()>=PRO2||!!base());
  let sure=0;
  const baseHtml=p=>!canBase(p)?'':`<button class="alt" id="baseGo" ${Career.s.cash<BASE?'disabled':''}>${Career.s.cash<BASE?`A garage here costs ${money(BASE)}`:sure===p.id?`Tap again to pay ${money(BASE)}`:base()?`Move your garage here: ${money(BASE)}`:`Rent a garage here: ${money(BASE)}`}</button><p class="sub">Trips start from your closest garage, so gas costs less. Rent is ${money(RENT)} a show.</p>`;
  function rent(p){const s=Career.s;if(!canBase(p)||s.cash<BASE)return false;if(sure!==p.id){sure=p.id;return false}sure=0;s.cash-=BASE;s.base=p.id;save();return true}
  // the extra fuel tank: after a pick that was not the best, the nearest better town within reach. More gas, less daylight
  const LATE=40,onward=(from,good)=>{const l=Career.on?lv('tank'):0;if(!l)return null;const g0=gas(from),q=good.filter(s=>s.p!==from&&dist(from,s.p)<=[0,150,300][l]).map(s=>{const mi=dist(from,s.p),w=(miles(from)+mi+miles(s.p))/2;return{s,mi,g:Math.max(5,five(w*GAS*(miles(from)?load():1)*(1-.1*lv('mpg')))-g0)}}).filter(o=>g0+o.g<=Career.s.cash).sort((a,b)=>a.mi-b.mi)[0];return q||null};
  const far=m=>KM()?five(m*1.609)+' km':m+' mi';
  const folk=()=>CREWFOLK.filter(f=>{const p=Crew.rec(f.id);return p&&!p.gone}),kit=()=>Object.keys((SAVE.field||{}).own||{}).length;
  const stay=()=>Career.s.stay||{},carsOf=f=>f.pl?2:1,load=()=>folk().reduce((a,f)=>a+(stay()[f.id]?0:CAR*carsOf(f)),1)+(stay().gear?0:KIT*kit());
  const cost=(m,l)=>five(m*GAS*l*(1-.1*lv('mpg'))),gas=p=>Career.on?cost(miles(p),load()):0,tv=p=>five(dist(p,HOME)*TV);
  // the least a trip can cost: alone and without gear. can() decides which towns are in reach today
  const least=p=>cost(miles(p),1),can=p=>!Career.on||gas(p)<=Career.s.cash;
  const DRIVER=50,round=v=>Math.max(5,five(v)),wages=(A,k=1)=>Career.s.co||folk().length?round((DRIVER+A.reduce((a,f)=>a+Crew.wage(f),0))*k):0,heads=A=>1+A.reduce((a,f)=>a+carsOf(f),0);
  const payAll=(L,cash,k)=>{const A=Crew.active(),w=Math.min(wages(A,k),Math.max(0,cash)),n=heads(A);if(w>0)L.push([n>1?`Pay for your ${n} drivers`:`Pay for ${crew().name}`,-w]);return Math.max(0,w)};
  function flip(id){const s=Career.s,t=s.stay||(s.stay={});if(t[id])delete t[id];else t[id]=1;save()}
  function html(p){if(!Career.on)return'';const m=miles(p),g=gas(p),s=Career.s,A=folk(),n=kit(),w=B=>wages(B)?`Drivers’ pay<span class="wide"> after the show</span>: ${money(wages(B))}.`:'';
    if(!m)return`<div class="trip" style="display:block"><span>${p===HOME?'You live here':'Your garage is here'}, so there is no gas to pay. ${p===HOME?'':`Top TV pay is ${money(tv(p))}. `}${w(A)}</span></div>`;
    return`<div class="trip"><div><b>${far(m)}</b><span>${nearB(p)?'from garage':'from home'}</span></div><div><b class="${g>s.cash?'no':''}">${money(g)}</b><span>gas<i>, both ways</i></span></div><div><b>${money(tv(p))}</b><span><i>top </i>TV pay</span></div></div>`+
      (A.length||n?`<p class="sub"><span class="wide">You have ${money(s.cash)}. </span>Who comes along? Each one adds hype and gas. ${w(A.filter(f=>!stay()[f.id]))}</p><div class="fchips who2">${A.map(f=>`<button data-w="${f.id}" aria-pressed="${!stay()[f.id]}">${face(f.id)}${f.pl?'Sisters':f.c}<small>${money(m*GAS*CAR*carsOf(f)*(1-.1*lv('mpg')))}, +${Crew.pct(Crew.upNow(f))}</small></button>`).join('')}${n?`<button data-w="gear" aria-pressed="${!stay().gear}">Field gear<small>${money(m*GAS*KIT*n*(1-.1*lv('mpg')))}</small></button>`:''}</div>`:'')+
      (g>s.cash?`<p class="no">${least(p)<=s.cash?'Not enough money for everyone. Leave somebody at home.':`You have ${money(s.cash)}. Pick a town closer to home, or save up.`}</p>`:'')}
  // the trip that is under way
  let cur=null;
  const go=td=>{cur=Career.on&&td?{p:td.p,mi:miles(td.p),gas:gas(td.from||td.p)+(td.more||0),from:td.from,tv:tv(td.p),call:td.call,away:{...stay()}}:null;if(cur&&!cur.gas)cur.away={}}; // at home everybody comes
  const home=()=>{cur=null};
  const income=(add,work)=>{if(cur&&cur.tv)add(`TV station in ${cur.p.n}`,cur.tv*work*(WORTH[cur.call]||.75))};
  const bill=(L,cash)=>{const b=base(),r=b?Math.min(RENT,Math.max(0,cash)):0;if(r)L.push([`Garage in ${b.n}`,-r]);if(!cur||!cur.gas)return r;const g=Math.min(cur.gas,Math.max(0,cash-r));if(g)L.push([cur.from?`Gas to ${cur.from.n}, ${cur.p.n} and back`:`Gas to ${cur.p.n} and back`,-g]);return g+r};
  return{BASE,RENT,PRO2,LATE,dist,base,canBase,baseHtml,rent,onward,calm(){sure=0},miles,gas,tv,can,html,far,flip,go,home,income,bill,payAll,wages,folk,load,stays:id=>!!(cur&&cur.away[id]),noGear:()=>!!(cur&&cur.away.gear),get now(){return cur}}})();

// ----- the company -----
const Firm=(()=>{
  const FEE=100,IDEAS=['Big Anvil Storm Co.','Tailwind Chasers','Red Dirt Weather','Wall Cloud Crew','Prairie Thunder Co.','Long Road Storms','Gravel Road Weather','Open Sky Storm Co.'];
  const clean=t=>String(t||'').replace(/[^\p{L}\p{N} .&'’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,22);
  const name=()=>Career.on&&Career.s.co?clean(Career.s.co.n):'';
  let job=null,idea=0;
  Mods.html(`<style>
#firm{margin:auto;width:min(430px,92vw);max-height:92dvh;overflow:auto;background:#182831;color:#fffdf5;border:2px solid #ffffff60;border-radius:18px;padding:18px;text-align:left;box-shadow:0 20px 70px #0009}#firm::backdrop{background:#07131cce}
#firm h2{font-size:24px;margin:0 0 8px}#firm p{font-size:16px;line-height:1.36;margin:0 0 12px}#firm label{display:block;font-weight:800;margin-bottom:5px}#firm input{width:100%;min-height:50px;font:800 19px Overpass,Arial,sans-serif;padding:6px 12px 2px;border-radius:10px;border:2px solid #ffffff70;background:#fffdf5;color:#14191b}
#firm button{width:100%;min-height:48px;margin-top:9px}#firm .go[disabled]{filter:grayscale(1) brightness(.7)}@media (orientation:landscape) and (max-height:560px){#firm{width:min(560px,92vw);padding:12px 18px}#firm[open]{display:grid;grid-template-columns:1fr 1fr;column-gap:12px}#firm>*{grid-column:1/-1}#firm p{margin-bottom:6px;font-size:15px;line-height:1.28}#firm h2{font-size:21px;margin-bottom:4px}#firm input{min-height:44px}#firm button{margin-top:7px;min-height:44px}#firm #firmGo{order:1}#firm #firmI{order:2;grid-column:1}#firm #firmX{order:3;grid-column:2}}
#firmW{color:#ffc9b5;font-weight:700}#firmW:empty{display:none}
#hubName{display:block;max-width:100%;padding:0;text-align:left;font:inherit;color:inherit;line-height:1.1;min-height:44px}#hubName small{display:block;font-size:13px;font-weight:700;color:#9fcbf7}
.trip i{font-style:normal}#baseShop{display:grid;gap:12px;margin-top:6px}#baseShop h3{margin:0}#dayPan #baseGo{width:100%;min-height:48px}#dayPan #baseGo[disabled]{opacity:.55}.who2 button{padding:4px 11px 2px 5px!important;min-height:46px}.who2 button .face{width:36px;height:36px;border-radius:7px}.who2 button[data-w=gear]{padding-left:12px!important}.who2 button:not([aria-pressed=true]) .face{filter:grayscale(1) brightness(.6)}.who2 small{font-weight:700;opacity:.75}#dayPan p.no{color:#ffb39a;font-weight:700}
</style><dialog id="firm" aria-labelledby="firmH"><h2 id="firmH"></h2><p id="firmP"></p><label for="firmN">Name of your company</label><input id="firmN" maxlength="22" autocomplete="off" spellcheck="false" enterkeyhint="done"><button class="alt" id="firmI">Another idea</button><p id="firmW"></p><button class="go" id="firmGo"></button><button class="alt" id="firmX">Back</button></dialog>`);
  // o.f: the person about to be hired. Without it, this is only a new name
  function open(o){job=o||{};const s=Career.s,f=job.f,need=f?f.c$+FEE:0;$('firmH').textContent=f?'Start your company':'Name your company';
    $('firmP').textContent=f?`To hire ${f.pl?f.n:f.c}, you need a company: a business with its own name and bank account. It pays every driver after each show. If it ever owes money, your own savings are safer.`:'It shows on this screen and on the side of your rig.';
    idea=Math.random()*IDEAS.length|0;$('firmN').value=f?IDEAS[idea]:name();$('firmGo').textContent=f?`Start it for ${money(FEE)}`:'Save';$('firmGo').disabled=!!f&&s.cash<need;$('firmW').textContent=f&&s.cash<need?`You need ${money(need)}: ${money(f.c$)} for ${f.pl?f.n:f.c} and ${money(FEE)} for the company papers. You have ${money(s.cash)}.`:'';
    const d=$('firm');if(!d.open)d.showModal();$('firmGo').focus()}
  const shut=()=>{const d=$('firm');if(d.open)d.close()};
  function done(){const n=clean($('firmN').value);if(!n){$('firmN').focus();return}const s=Career.s,j=job;if(j.f){if(s.cash<j.f.c$+FEE)return;s.cash-=FEE;s.co={n};Snd.win(4)}else{s.co={n};delete s.coNew}save();shut();if(j.then)j.then();else goHub()}
  Mods.add({init(){$('team').insertAdjacentHTML('afterend','<div id="baseShop" class="tC"></div>');$('baseShop').addEventListener('click',e=>{const b=e.target.closest('#baseMap');if(b&&!b.disabled)goDays()});tap('firmGo',done);tap('firmX',()=>{shut();if(job&&job.back)job.back()});tap('firmI',()=>{idea=(idea+1)%IDEAS.length;$('firmN').value=IDEAS[idea]});$('firmN').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')done()});$('hub').querySelector('h2').addEventListener('click',e=>{if(e.target.closest('#hubName'))open()});
      setTimeout(()=>{if(window.dryline)Object.assign(dryline,{Trip,Firm})},0)},
    shop(s){const e=$('baseShop'),b=Trip.base(),lock=power(s)<Trip.PRO2&&!b;e.innerHTML=`<h3>Second garage</h3><button class="sign item" id="baseMap" ${lock?'disabled':''}><span><strong>${b?'Your garage in '+b.n:'Rent a garage in another town'}</strong>Trips start from the closest garage, so gas costs less<small>${lock?`Opens at ${Trip.PRO2} star power`:`Rent is ${money(Trip.RENT)} a show. ${b?'Move it':'Pick the town'} on the weather map`}</small></span><b>${b?'Rented':money(Trip.BASE)}</b></button>`},
    hub(s){if(!s.co&&CREWFOLK.some(f=>Crew.rec(f.id))){s.co={n:clean(crew().name.split(' ').pop()+' Storm Co.')};s.coNew=1;save()} // careers from before companies existed get theirs for free
      const h=$('hub').querySelector('h2');if(!s.co){h.textContent='Your career';return}h.innerHTML='<button id="hubName"><span></span><small></small></button>';h.querySelector('span').textContent=name();h.querySelector('small').textContent=s.coNew?'New: this is your company. Tap to name it':'Your company. Tap to rename'}});
  return{open,name,clean,FEE,shut}})();
