// ===== Rivals: the paid streamers are out there too, sending Dot their own shots =====
// Each one drives a Pack car, films on a clock that runs faster near a tornado, and keeps a running hype total.
// The first shot of a tornado earns the "First on the scene" bonus. Rivals can take the bonus, never your hype.
Mods.html(`<style>
#pk{grid-area:k;justify-self:start;margin-left:-7px;min-height:44px;max-width:calc(100% + 7px);display:none;grid-template-columns:auto minmax(0,1fr);gap:9px;align-items:center;padding:5px 13px 4px 6px;text-align:left;color:#fff;font:700 14px/1.12 Overpass,Arial,sans-serif;border-radius:10px;position:relative}
#pk.on{display:grid}#pk em{font-style:normal;font-weight:900;font-size:17px;line-height:1;min-width:38px;height:32px;padding:4px 6px 0;display:grid;place-items:center;border-radius:6px;background:var(--paper);color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
#pk.up em{background:var(--yel)}#pk span{overflow:hidden;text-overflow:ellipsis;display:block;padding-top:2px}#pk i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--k,#fff);box-shadow:0 0 0 1.500px #000;margin-right:6px}#pk.open{color:#ffe27a}
#pk.bump em{animation:pkb .7s}@keyframes pkb{30%{transform:scale(1.35)}}
#pkL{position:absolute;display:none;width:min(284px,calc(100vw - 30px));padding:8px 11px 7px;pointer-events:none;font:700 14.500px/1.15 Overpass,Arial,sans-serif;z-index:4}#pkL.on{display:block}
.pkr{display:grid;grid-template-columns:20px 12px minmax(0,1fr) auto;gap:8px;align-items:center;padding:5px 0 4px}.pkr+.pkr{border-top:1px solid #ffffff24}.pkr i{width:11px;height:11px;border-radius:50%;background:var(--k);box-shadow:0 0 0 1.500px #000}.pkr b{font-variant-numeric:tabular-nums}.pkr small{display:block;font-size:12.500px;font-weight:400;opacity:.85;line-height:1.15}.pkr.me{color:var(--yel)}
.head{grid-template-areas:"r n p" "r s s" "d d d" "k k k"}
#pkA{grid-column:1/-1;display:none;width:min(420px,100%);justify-self:start;margin-top:4px;padding:10px 12px;font-weight:700;font-size:15px;line-height:1.2;pointer-events:auto}#pkA.on{display:block}#pkA div{display:flex;gap:9px;margin-top:9px}#pkA button{flex:1;min-height:46px;font-size:15.500px;padding:6px 8px 3px}
#pk kbd{right:-8px;top:-9px}#hud.asking #pk,#hud.asking #pkL,body:has(#rec.on) #pk,body:has(#rec.on) #pkL{display:none}
@media (orientation:portrait){#hud:has(#pk.on) #pop{top:calc(252px + var(--st))}}
@media (orientation:landscape){.head{grid-template-areas:"r n . s p" "r n . d d"}#pk{position:absolute;left:0;margin:0;top:calc(var(--r) + 17px);max-width:236px}#pkA{position:absolute;left:226px;top:0;width:250px}}
@media (orientation:landscape) and (min-height:521px){#pk{top:calc(var(--r) + 22px);font-size:16px;max-width:300px;min-height:48px}#pkA{left:290px;width:330px}#pkL{font-size:16px;width:320px}.pkr small{font-size:14px}}
.pkF{display:inline-flex;align-items:center;gap:9px;margin:2px auto 0;padding:7px 15px 4px;border-radius:8px;background:linear-gradient(#ffd445,#f0ae00);color:var(--ink);font-weight:900;font-size:16.500px;box-shadow:inset 0 0 0 2px var(--ink),0 3px 8px #0008}.pkF.no{background:#101416e0;color:#fff;box-shadow:none;font-weight:700;font-size:15px}#phX:has(.pkF){text-align:center}
#pkEnd{width:min(460px,calc(100% - 36px));background:#0c0f10e0;border-radius:12px;padding:11px 15px 8px;font-weight:700;font-size:16px}#pkEnd h3{margin:0 0 3px;font-size:16.500px;font-weight:900}#pkEnd .g{display:grid;grid-template-columns:1fr;column-gap:18px}#pkEnd p{margin:5px 0 2px;font-weight:400;font-size:15px;line-height:1.25}
@media (orientation:landscape){#pkEnd{grid-column:2;grid-row:4;width:100%}#end .row{grid-row:5!important}#bCrew{grid-row:6!important}#reel{grid-row:1/7!important}}
@media (orientation:landscape) and (max-height:520px){#pkEnd .g{grid-template-columns:1fr 1fr}#pkEnd{padding:8px 12px 6px;font-size:14.500px}#pkEnd p,#pkEnd h3{display:none}#pkEnd .pkr{border:0;padding:3px 0}#pkEnd .pkr small{display:none}#end.on{gap:7px 18px}#endSay .face{width:54px;height:54px}#endSay{grid-template-columns:54px 1fr;font-size:15.500px;padding:7px 14px 7px 8px}#end h2{font-size:23px!important}#end .tot{font-size:33px!important}#bCrew{min-height:44px}}
</style>`);
Mods.html(`<button id="pk" class="panel" aria-label="Standings. Tap to see everyone."><em id="pkN"></em><span id="pkT"></span><kbd>T</kbd></button><div id="pkL" class="panel" role="status"></div><div id="pkA" class="panel"><p id="pkQ"></p><div></div></div>`,'beforeend',document.querySelector('#hud .head'));
document.getElementById('endSay').insertAdjacentHTML('afterend','<div id="pkEnd" hidden></div>');

const Rivals=(()=>{
  // aim: hype in a normal chase as a share of the day's third star. Drawings of the gear are in 44_pack.js.
  const CAST=[
    {n:'Otis',i:'O',dot:'#d9b25c',skill:.08,aim:.28,v:{veh:'sedan',col:'#b89a5e',col2:'#4a3a22',pat:7,kit:['rack','chair'],dirt:1},L:{
      hello:['Morning. Or evening. I packed sandwiches for either one.','Otis here. I will be in the slow lane, both of them.'],
      claim:['Well, look at that. First one there. Must have left on Tuesday.','Got it on air. Did not even spill my coffee.'],
      beat:['You beat me to it. Most things do.','Nice one. I was still looking for my glasses.'],
      near:['Pull up a chair. I brought two.','Good spot. You can see the weather and the cows.'],
      pass:['There you go. Wave if you see anything.','That was you? Thought it was the wind.'],
      stuck:['I seem to have parked in the ditch. No hurry.'],thanks:['Much obliged. Take a sandwich.','That is a good strap. You are good people.'],
      photo:['Did you get my good side? It is the one with the cooler.'],
      lead:['Hold on. Am I ahead of you? Somebody check that.'],
      toss:['Whoa. The chair is gone. I am fine. The chair is in Nebraska.'],
      bump:['Easy there. The cooler is not insured.'],
      bet:'Friendly bet? First one to film the next tornado. Loser buys pie.',won:['Peach pie. Two scoops. I will wait.'],lost:['Pie is on me. I hope you like rhubarb.']}},
    {n:'Pip',i:'P',dot:'#35d0e0',skill:.36,aim:.42,v:{veh:'suv',col:'#18a7b5',col2:'#f3efe2',pat:9,kit:['rack',['dome',.1],'sock']},L:{
      hello:['Hi hi hi! Pip Delgado, live from an actual road this time!','I left the porch! The porch cam is so jealous!'],
      claim:['First! I got it first! Dot, did you see? Dot?','Mine is on air! I am shaking! The camera is on a tripod, it is fine!'],
      beat:['Aw, you were already there? How are you so fast?','You got first? Okay. Okay! Next one is mine!'],
      near:['Oh hey, neighbor! Best parking spot in the county!','We are filming the same storm! This is the best day!'],
      pass:['Hey! You just went by me! Hi! Bye!','Is that legal? That looked really cool.'],
      stuck:['Um. The road ended and I did not. I am in the mud!'],thanks:['You are my hero! I am naming the wind sock after you!','Unstuck! I owe you one, I mean it!'],
      photo:['Wait, am I in your shot? Was I waving?'],
      lead:['I am ahead of you! I took a screenshot!'],
      toss:['I flew! I actually flew! Everything is fine! Again! No, not again!'],
      bump:['We bumped! Are you okay? I am okay! Hi!'],
      bet:'Bet you I film the next tornado before you do! Loser buys tacos!',won:['Tacos! Tacos! Extra salsa, please!'],lost:['Fine. Tacos on me. You earned them.']}},
    {n:'Nadia',i:'N',dot:'#a583ff',skill:.6,aim:.75,v:{veh:'suv',col:'#5a35a8',col2:'#e9ecf2',pat:8,kit:['cage','bar',['whip','#ffe14a']],hail:true},L:{
      hello:['Volkova. I am here for the hail. The tornado is a bonus.','If it is not bouncing off the roof, I am not interested.'],
      claim:['First on it. A little loud in here, sorry.','That one is on air. I named the big hailstone Gregor.'],
      beat:['You were first. Fair. I stopped for a hailstone.','Good shot. Mine had more dents.'],
      near:['You parked next to me. Brave. My storm throws things.','Move your windshield. I mean it kindly.'],
      pass:['Fast. But is your roof ready?','Go ahead. I like the part everyone else runs from.'],
      stuck:['I am in the mud. It is soft. I hate it.'],thanks:['Thank you. I will give you a hailstone. Keep it cold.','Good pull. I did not cry. That was rain.'],
      photo:['You took my picture. Next time wait for the hail.'],
      lead:['I have passed you. Quietly. Except for the hail.'],
      toss:['That was not hail. That was the whole sky. I am fine.'],
      bump:['One more dent. It is in good company.'],
      bet:'A bet. First to film the next tornado. The loser washes my car.',won:['The bucket is in the back. Mind the dents.'],lost:['You win. I will wash yours. I will leave the dents.']}},
    {n:'The Twins',i:'T',dot:'#ff8a2e',skill:.66,aim:.75,v:{veh:'pickup',col:'#e0641a',col2:'#1f5fb8',pat:12,kit:['bar',['whip','#e0641a',-1],['whip','#1f5fb8',1],'drum']},L:{
      hello:['“We are live.” “I was going to say that.” “Then say it.” “We are live.”','“Left here.” “Right here.” “Right, left here.”'],
      claim:['“First!” “I was first.” “We are in the same truck.”','“Got it.” “I got it.” “Dot got it. Drive.”'],
      beat:['“They beat us.” “You stopped for gas.” “You wanted chips.”','“Second again.” “Your half of the truck is slow.”'],
      near:['“Is that spot taken?” “It is now.” “Say hello.” “Hello.”','“They have a nice rig.” “It is all one color. Boring.”'],
      pass:['“They passed us.” “You let them.” “You are driving.” “Am I?”','“Go faster.” “This is faster.”'],
      stuck:['“You said it was a road.” “It was a road.” “It is a pond.”'],thanks:['“Say thank you.” “You say it.” “Thank you!” “I was about to.”','“They saved us.” “They saved me. You were pushing.”'],
      photo:['“We are in the picture!” “My side is.”'],
      lead:['“We passed them!” “I passed them.” “It is one truck.”'],
      toss:['“We are fine.” “I am fine.” “We are upside right.” “Barely.”'],
      bump:['“They hit your side.” “Our side.” “Now it is our side.”'],
      bet:'“Bet you we film the next one first.” “Loser washes the truck.” “Both halves.”',won:['“We won!” “I won.” “Start with the blue half.”'],lost:['“We lost the bet.” “You lost it. I held the map.”']}},
    {n:'Mags',i:'M',dot:'#ff5fae',skill:.96,aim:1.1,v:{veh:'suv',col:'#17181b',col2:'#ff4fa0',pat:5,kit:['bar','dome','mast',['whip','#ff4fa0'],'guard'],dirt:.35,fast:1.06},L:{
      hello:['Mags Shaw. Try to keep up. Or do not. I will be parked either way.','Good evening. The pink dot on your radar is the place to be.'],
      claim:['On air. Take your time.','First one in. There is still room behind me.'],
      beat:['Huh. You got there first. Do that again and I will learn your name.','First shot is yours. It was a good one, too.'],
      near:['You read the radar right. Good.','Nice spot. I picked it ten minutes ago.'],
      pass:['Save your brakes. The road bends.','You are quick. The storm is quicker.'],
      stuck:['Nobody say a word. I am in the mud.'],thanks:['Thank you. This never happened. I owe you one.'],
      photo:['You got me and the storm in one frame. That is a poster.'],
      lead:['That is me going by. Look at the board.'],
      toss:['I am fine. Check the paint. No, really. Check the paint.'],
      bump:['Paint is not cheap. Neither am I.'],
      bet:'I do not bet often. First shot of the next tornado. Loser buys dinner.',won:['Steak. Medium. Thank you.'],lost:['Dinner is on me. You earned a dessert.']}}];
  const DOTL={crowd:['Half the county is parked there. Bring me the other side of it, honey.','I have four of that view already. Drive around and surprise me.'],
    beaten:[n=>`${n} got that one to me first. Bring me a better one.`,n=>`${n} is on air with it. I want your angle too.`]};
  let R=[],T=0,talkAt=0,tickT=0,hudT=0,openT=0,you=null,bet=null,plan={},pulse=0,note=null,lastPlace=0,crowdAt=-99,last=null;
  const who=r=>r.c.n==='The Twins'?'Fenwick Twins':r.c.n;
  const store=()=>{const s=SAVE.pack||(SAVE.pack={});s.n|=0;s.first|=0;s.wins|=0;s.helped|=0;s.beat??={};return s};
  // ----- talk: never a flood, never over somebody else -----
  function talk(r,k,o={}){const t=T-talkAt;if(t<(o.gap??14)||!o.now&&msg.q.length>0)return false;const L=r.c.L[k];if(!L)return false;const u=r.used[k]??=[];if(u.length>=L.length)return false;const f=L.filter(l=>!u.includes(l)),l=pick(f);u.push(l);talkAt=T;radio(who(r),l,{d:cl(1.9+l.length*.045,3.2,5.2),face:r.c.i});return true}
  const board=()=>[...R.map(r=>({r,n:r.c.n,h:r.h,k:r.c.dot})),{n:'You',h:G.hype,k:'#fff',me:1}].sort((a,b)=>b.h-a.h||(a.me?-1:1));
  const place=()=>1+R.filter(r=>r.h>G.hype).length;
  const ord=n=>n+(['th','st','nd','rd'][n]||'th');

  // ----- who is out today -----
  function cast(){const s=store();if(!s.n)return[0,1,3];const tier=Career.on?Career.s.tier/4:cl(SAVE.hype/45000),q=Math.random(),n=q<.25?2:q<.72?3:4,W=[1.1-tier*.7,1.1-tier*.4,.8,.7+tier*.3,.22+tier*.9],o=[pick([0,1])];
    while(o.length<n){let t=0;W.forEach((w,i)=>{if(!o.includes(i))t+=w});let x=Math.random()*t;for(let i=0;i<5;i++){if(o.includes(i))continue;if((x-=W[i])<0){o.push(i);break}}}return o.sort()}
  function start(day){
    R=[];T=0;talkAt=-6;you=null;bet=null;note=null;openT=0;last=null;lastPlace=0;crowdAt=-99;pulse=0;shut();$('pkL').className='panel';
    const ids=cast(),s=Math.sin(P0.yaw),c=-Math.cos(P0.yaw),lead=ids[Math.random()*ids.length|0];
    for(const i of ids){const q=CAST[i],o={name:RIVALS[i][0],kind:'rival',skill:q.skill,...q.v};if(i===lead)Object.assign(o,{x:P0.x+s*64,z:P0.z+c*64,yaw:P0.yaw,sp:17}); // one is right there when the chase starts
      const r={c:q,v:Pack.add(o),h:0,clk:rnd(8,20),luck:rnd(.78,1.24),used:{},shots:0,film:0,firsts:0,owe:0,d:1e9};r.v.rival=r;R.push(r)}
    // good players get better company: the bold ones keep up with your best chase here
    const g=DAYS[day].goal[2],up=cl((SAVE.best[riskNow()]?SAVE.best[riskNow()].h:0)/g*.8-1,0,1.1);for(const r of R)r.unit=g*r.c.aim*r.luck*(1+up*r.c.skill)/6.2;
    plan={hello:rnd(15,24),bet:Math.random()<.6?rnd(48,140):1e9,stuck:Math.random()<.55?rnd(70,190):1e9,tip:store().n<2?26:1e9}}

  // ----- the clock: what each one is looking at, and when they send it -----
  function film(r,dt){
    const v=r.v;r.film=0;if(v.state==='stuck'||v.air>0)return;let b=null;const reach=v.view*1.5+260;
    for(const s of storms){if(!s||s.g<.5)continue;const t=s.tor,o=t||s,D=Math.hypot(o.x-v.x,o.z-v.z);let k=0,f=0;if(t&&t.d>=1&&D<reach){k=3;f=1.15-.45*D/reach}else if((s.st==='rot'||t)&&D<950){k=2;f=.5}else if(D<1900){k=1;f=.32}if(k&&(!b||f>b.f))b={s,t,D,k,f}}
    r.d=b?b.D:1e9;r.sub=b&&b.s;if(!b)return;
    if(b.k===3&&r.seen!==b.t){r.seen=b.t;r.clk=Math.max(r.clk*.5,mix(27,10,r.c.skill)+rnd(9)+(r.owe?22:0));r.owe=0} // a new tornado: stop, set up, focus
    const still=v.state==='parked';r.film=b.k===3?1:0;r.clk-=dt*(b.k===3?mix(1.35,.7,b.D/reach):.7)*(still?1:.55);if(r.clk>0)return;
    r.clk=mix(29,19,r.c.skill)*rnd(.8,1.25);r.shots++;let p=r.unit*b.f*rnd(.7,1.3);
    if(b.k===3&&!b.t.claim){b.t.claim=r;b.t.first=0;p*=1.4;r.firsts++;const D=Math.hypot(b.t.x-P0.x,b.t.z-P0.z);if(D<2600){note={t:T+6,x:`${r.c.n} got ${b.s.id} first`,k:r.c.dot};if(!talk(r,'claim',{gap:12})&&T-talkAt>12&&msg.q.length<1&&Math.random()<.5){talkAt=T;say(pick(DOTL.beaten)(who(r)))}}settle(r)}
    r.h+=Math.max(5,Math.round(p/5)*5)}
  function settle(w){if(!bet||!bet.on)return;const r=bet.r;bet.on=0;if(w==='you'){hype(400);pop('You won the bet +400');bet.say=['lost',T+3]}else if(w===r)bet.say=['won',T+3];else bet=null}

  // ----- pulled out of the mud, bets, and small talk -----
  function events(dt){
    const S=R.find(r=>r.v.state==='stuck'&&!(r.v.air>0));
    if(T>plan.hello&&G.mode==='drive'){plan.hello=1e9;const r=[...R].sort((a,b)=>a.v.dist-b.v.dist)[0];if(r)talk(r,'hello',{gap:4})}
    if(T>plan.tip&&G.mode==='drive'&&msg.q.length<1){plan.tip=1e9;if(!SAVE.pack.tip){SAVE.pack.tip=1;say('Other chasers are out. The first shot of each tornado pays extra. Be first.','talk',5)}}
    if(T>plan.stuck&&G.mode==='drive'){const c=R.filter(r=>r.v.state==='driving'&&!r.v.turn&&!isHi(r.v.k,r.v.ax,r.v.s)&&r.v.dist>170&&r.v.dist<1150&&!r.film).sort((a,b)=>a.v.dist-b.v.dist)[0];if(c&&G.len-G.t>45){plan.stuck=1e9;Pack.stick(c.v,80);c.v.sp=0;c.help=0;c.told=0}}
    if(S){if(!S.told&&talk(S,'stuck',{gap:5}))S.told=1;const D=Math.hypot(S.v.x-P0.x,S.v.z-P0.z);if(D<19&&Math.abs(P0.sp)<3.5&&G.mode==='drive'&&P0.air<=0){if(!S.help){pop('Hooking up the strap');Snd.tick2()}S.help=(S.help||0)+dt;S.v.stuckT=Math.max(S.v.stuckT,5);S.v.rev=.5;
        if(S.help>2.2){Pack.free(S.v);S.owe=1;S.help=0;store().helped++;hype(200);pop(`You pulled ${S.c.n==='The Twins'?'the Twins':S.c.n} out +200`);Snd.win(4);talk(S,'thanks',{gap:0,now:1})}}else S.help=0}
    if(T>plan.bet&&!bet&&G.mode==='drive'&&G.len-G.t>70&&!Media.rec){if(storms.some(s=>s&&s.tor)||S||msg.q.length||T-talkAt<9)plan.bet=T+4;else{plan.bet=1e9;const r=pick(R);bet={r,on:0};talkAt=T;
        ask({who:who(r),text:r.c.L.bet,options:[['You’re on',()=>{if(bet){bet.on=1;pop('Bet is on')}}],['Not today',()=>{bet=null}]],seconds:9,fallback:()=>{bet=null}})}}
    if(bet&&bet.say&&T>bet.say[1]){talk(bet.r,bet.say[0],{gap:0,now:1});bet=null}
    // passing, parking together, and changes on the board
    for(const r of R){const v=r.v,D=v.dist;if(D<13&&v.state==='driving'&&P0.sp-v.sp>8&&!r.passed){r.passed=1;talk(r,'pass',{gap:20})}
      if(D<45&&v.state==='parked'&&Math.abs(P0.sp)<6&&!r.met){r.met=1;talk(r,'near',{gap:16})}}
    const c=R.filter(r=>r.v.state==='parked'&&r.v.dist<170);if(c.length>1&&T-crowdAt>70&&T-talkAt>14&&msg.q.length<1){crowdAt=T;talkAt=T;say(pick(DOTL.crowd));busy(c[0])}
    const p=place();if(lastPlace&&p!==lastPlace){pulse=1;if(p>lastPlace&&T>40){const r=R.filter(q=>q.h>G.hype).sort((a,b)=>a.h-b.h)[0];if(r&&Math.random()<.6)talk(r,'lead',{gap:22})}}lastPlace=p}
  // word gets around: a couple of locals drive out to a crowded spot
  function busy(r){if(Q.tier<1||!r.sub||Pack.list.filter(v=>v.kind==='local').length>1)return;const s=r.sub,o=s.tor||s;for(let i=0;i<2;i++){const a=rnd(6.28),v=Pack.add({name:'Local',kind:'local',veh:pick(['sedan','suv','pickup']),col:pick(['#a9aeb0','#54585b','#6d1a16','#1c3350','#2d3f32','#b3a98f']),pat:4,kit:[],skill:.35,view:r.v.view*rnd(.9,1.2),x:P0.x+Math.sin(a)*1000,z:P0.z+Math.cos(a)*1000});v.goal=s.k;v.side=Math.atan2(r.v.z-o.z,r.v.x-o.x)}}

  // ----- your own shots -----
  function mine(o){
    const e=o.e,m=e&&e.main;if(!m)return;const t=m.s&&m.s.tor;let x='';const f=o.clip?clipFrame():K.fr;
    if(m.k==='tor'&&t&&t.down){const tag=o.tags.find(q=>q.t==='First on scene');
      if(tag){tag.t='First on the scene';t.claim='you';store().first++;x=`<div class="pkF">First on the scene of ${m.s.id}</div>`;const r=R.filter(q=>q.v.on===m.s.k).sort((a,b)=>a.d-b.d)[0];if(r)later=[r,T+7];settle('you')}
      else if(t.claim&&t.claim!=='you'&&!t.told){t.told=1;x=`<div class="pkF no">${t.claim.c.n} sent ${m.s.id} first. Yours still counts.</div>`}
      // a side of the tornado that nobody else is on
      const B=R.filter(q=>Math.hypot(q.v.x-t.x,q.v.z-t.z)<1300&&q.v.state!=='stuck'),a=Math.atan2(P0.z-t.z,P0.x-t.x);if(B.length>1&&!t.side&&B.every(q=>Math.abs(angd(a,Math.atan2(q.v.z-t.z,q.v.x-t.x)))>.85)){t.side=1;const p=cl(Math.round(o.pts*.1/5)*5,40,180);o.pts+=p;o.tags.push({t:'Your side only',p,c:'new'})}}
    for(const r of R){const v=r.v,D=v.dist;if(D>170||D<6||!seen(spot(f,v.x,v.y+1,v.z),.96))continue;const n=r.pics|0;r.pics=n+1;if(n>1)continue;const p=[60,25][n];o.pts+=p;o.tags.push({t:(r.c.n==='The Twins'?'Twins':r.c.n)+' in the shot',p,c:n?'':'new'});if(!n&&!later)later=[r,T+6,'photo'];break}
    if(x)o.extra=(o.extra||'')+x}
  let later=null;

  // ----- a two-button question, if the crew module has not brought its own -----
  let askT=0,askF=null;const shut=()=>{askT=0;$('pkA').classList.remove('on')};
  function ask(o){if(typeof Crew!=='undefined'&&Crew.ask){if(Crew.ask(o)===false&&o.fallback)o.fallback();return}$('pkQ').textContent=`${o.who}: ${o.text}`;const d=$('pkA').lastElementChild;d.replaceChildren(...o.options.map(([l,f],i)=>{const b=document.createElement('button');b.className=i?'alt':'go';b.textContent=l;b.addEventListener('click',()=>{shut();askF=null;f()});return b}));askF=o.fallback;askT=o.seconds||8;$('pkA').classList.add('on')}

  // ----- on screen -----
  const doing=r=>{const v=r.v;return v.state==='stuck'?'Stuck in the mud':v.air>0?'In the air':r.film?`Filming ${r.sub.id}`:v.state==='parked'?'Parked, waiting':`Driving, ${mi(v.dist)} from you`};
  const row=(b,i,s)=>`<div class="pkr${b.me?' me':''}" style="--k:${b.k}"><span>${i+1}</span><i></i><span>${b.n}${s?`<small>${s}</small>`:''}</span><b>${b.h.toLocaleString('en-US')}</b></div>`;
  function paint(){
    const e=$('pk'),B=board(),p=B.findIndex(b=>b.me),nx=p?B[p-1]:B[1];hset('pkOn',R.length&&!askT?1:0,v=>e.classList.toggle('on',!!v));if(!R.length)return;
    hset('pkN',ord(p+1),v=>$('pkN').textContent=v);hset('pkU',p===0?1:0,v=>e.classList.toggle('up',!!v));
    let t=null,k=nx.k,o=0;const S=R.find(r=>r.v.state==='stuck'&&r.v.dist<1200);
    if(note&&T<note.t){t=note.x;k=note.k}else{let b=null;for(const s of storms){const q=s&&s.tor;if(!q||q.d<1||q.claim)continue;const D=Math.hypot(q.x-P0.x,q.z-P0.z);if(D<2600&&(!b||D<b.D))b={D,s}}if(b){t=`First shot of ${b.s.id} is open`;k='#ffc61a';o=1}else if(S&&T%9<6){t=S.v.dist<70?`Stop next to ${S.c.n==='The Twins'?'the Twins':S.c.n} to help`:`${S.c.n} ${S.c.n==='The Twins'?'are':'is'} stuck, ${mi(S.v.dist)}`;k=S.c.dot}}
    if(!t){const d=Math.abs(nx.h-G.hype);t=d<5?`Level with ${nx.n}`:`${nx.n} ${nx.n==='The Twins'?'are':'is'} ${d.toLocaleString('en-US')} ${p?'ahead':'behind'}`}
    hset('pkT',t+k,()=>{$('pkT').innerHTML=`<i style="--k:${k}"></i>${t}`});hset('pkO',o,v=>e.classList.toggle('open',!!v));
    if(pulse){pulse=0;e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
    if(openT>0){const h=B.map((b,i)=>row(b,i,b.me?'':doing(b.r))).join('');hset('pkH',h,v=>$('pkL').innerHTML=v)}}
  function toggle(){if(openT>0){openT=0;$('pkL').classList.remove('on');return}openT=8;H0.pkH=null;const L=$('pkL'),b=$('pk'),land=W>H;L.style.left=land?(H>520?300:231)+'px':'-7px';L.style.top=land?'-5px':b.offsetTop+b.offsetHeight+7+'px';L.classList.add('on');Snd.tick2();paint()}
  const beatList=()=>R.filter(r=>r.h<G.hype).map(r=>r.c.n==='The Twins'?'the Twins':r.c.n);
  const words=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];

  Mods.add({
    begin:start,
    init(){tap('pk',toggle);setTimeout(()=>{if(window.dryline)dryline.Rivals=api},0)},
    key(k,e,m){if(k==='t'&&m==='drive'&&!e.repeat&&R.length){toggle();return true}},
    step(d){if(!R.length)return;T+=d;if((tickT+=d)<.2)return;const dt=tickT;tickT=0;for(const r of R)film(r,dt);events(dt);if(later&&T>later[1]&&G.mode==='drive'){talk(later[0],later[2]||'beat',{gap:9});later=null}},
    storm(k,s){if(k==='down'&&s.tor)s.tor.first=R.length?1e6:46;}, // the bonus waits for whoever is first
    packBump(v,rel){if(v.rival&&rel>9)talk(v.rival,'bump',{gap:6})},
    tick(){if(!G.on&&R.length)R=[]},
    packToss(v){if(v.rival)talk(v.rival,'toss',{gap:3,now:1})},
    deliver:mine,
    hud(dt){if(askT>0&&(askT-=dt)<=0){shut();const f=askF;askF=null;f&&f()}if(openT>0&&(openT-=dt)<=0)$('pkL').classList.remove('on');if((hudT-=dt)<0){hudT=.25;paint()}},
    finish(){shut();openT=0;$('pkL').classList.remove('on')},
    pay(add){if(!R.length||G.hype<DAYS[G.day].goal[0])return;const p=place(),n=R.length+1,b=[0,100,60,30][p]|0;if(b&&p<n)add(`Finished ${['','first','second','third'][p]} of ${n}`,b*(1+.25*Career.s.tier))},
    ended(){const e=$('pkEnd');e.hidden=!R.length;if(!R.length)return;const B=board(),p=place(),s=store(),b=beatList();s.n++;if(p===1&&G.hype>=DAYS[G.day].goal[0])s.wins++;for(const r of R)if(r.h<G.hype)s.beat[r.c.n]=(s.beat[r.c.n]|0)+1;save();
      e.innerHTML=`<h3>${p===1&&G.hype>=DAYS[G.day].goal[0]?'You won the day':p===1?'You finished first':`You came ${['','','second','third','fourth','fifth'][p]}`}</h3><div class="g">${B.map((b,i)=>row(b,i,b.me?'':b.r.firsts?`First to ${b.r.firsts} tornado${b.r.firsts>1?'es':''}`:'')).join('')}</div><p>${b.length?`You beat ${words(b)}.`:'They got you today. Try for the first shot of a tornado.'}${s.wins?` Wins so far: ${s.wins}.`:''}</p>`;R=[]},
    radar(x,pt,big,u,N){for(const r of R){const[a,b]=pt(r.v.x,r.v.z),m=(big?11:5)*u;if(a<m||b<m||a>N-m||b>N-m)continue;const w=(big?8.5:3.6)*u;x.beginPath();x.arc(a,b,w,0,7);x.fillStyle=r.c.dot;x.fill();x.lineWidth=(big?1.8:1.3)*u;x.strokeStyle='#0a0d0e';x.stroke();if(big){x.font='700 '+11.5*u+'px B612,Overpass,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#14191b';x.fillText(r.c.i,a,b+.6*u)}if(r.v.state==='stuck'){x.beginPath();x.arc(a,b,w+(2+3*(T%1))*u,0,7);x.lineWidth=1.6*u;x.strokeStyle=r.c.dot;x.stroke()}}}
  });
  const api={get list(){return R},board,place,CAST,talk,ask,get plan(){return plan}};
  return api})();
