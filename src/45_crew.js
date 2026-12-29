// ===== Hired people: they talk on the radio, ask you things, run errands to other storms, learn, and have feelings =====
// Career only. Saved in SAVE.career.team (m: one record per person). SAVE.career.hires stays the count of the first three.
// Used by others: Crew.list(), Crew.ask({who,text,options:[[label,fn],...],seconds,fallback}), radio.show(who,text,{d,urgent}).
const CREWFOLK=[
 {id:'cole',n:'Cole Abara',c:'Cole',his:'his',role:'Photographer',c$:600,m:60,col:'#ff9a5c',veh:'sedan',car:'#8a6a48',d:'Quiet, patient, films from the east side',
  perk:'Good eye',pf:l=>`His pictures are worth ${10*l}% more`,
  scene:'A brown wagon sits behind a gas station with a camera on the hood. The window rolls down, halfway.',
  hi:'I’m Cole. This is Loretta. She’s a car. I’ve filmed storms for eleven years and nobody ever asked me to be on a team.',want:'I want one picture good enough for my grandma’s wall. She has high standards. It’s mostly cats up there.',
  say:[['Take your time. Get the good one.','care','I was going to do that anyway. But thank you.'],['Stick with us. It’ll be fun.','fun','Fun. Okay. I’ll try it.'],['Quick pictures, lots of them.','push','I can be quick. Loretta may have questions.']],
  story:['Cole drove a school bus for six years. Every spring he pulled over so the kids could watch the clouds. He was late a lot. Nobody minded.','His grandma, Miss Odette, raised him in a house with one good wall. Photos go on it. Cole has been trying to get a storm up there since he was twelve.','He almost sold his camera once, after a year without one good shot. Loretta broke down on the way to the shop. A storm came up while he waited. He kept the camera.','Miss Odette called the show. She asked Dot if Cole is eating. Then she asked when the next one is on. Cole pretended not to listen.','There is a storm on the wall now, between two cats. It’s one Cole took while working with you. She told him it’s a bit dark. He has never been so happy.']},
 {id:'june',n:'June Castellano',c:'June',his:'her',role:'Drone pilot',c$:1600,m:135,col:'#c9a2ff',veh:'suv',car:'#6b46a0',d:'Fast, fearless, forty thousand fans',
  perk:'Quick wings',pf:l=>`Her trips take ${8*l}% less time`,
  scene:'Something small buzzes over your head, lands on your roof, and waves a tiny arm. A girl with a lot of hair runs up behind it.',
  hi:'Hi! I’m June! That’s Biscuit Seven! Don’t ask about One to Six! I fly drones, I talk a lot, and I’ve watched every one of your shows!',want:'I want to fly under a wall cloud and make a film that makes people go quiet. I’ve never made anybody go quiet!',
  say:[['Slow and steady. Make it beautiful.','care','Beautiful! Yes! I can do slow! I think!'],['Bring the fun, June.','fun','I AM the fun! Oh, I like you!'],['How fast can you get there?','push','Already packed! Already gone! Just kidding, I’m here!']],
  story:['June taught herself to fly in her uncle’s chicken barn. She painted gates on the beams and raced the clock. The chickens never forgave her. She still sends them corn.','Biscuit One was a birthday present from her mom, who is scared of storms and watches every stream with one eye closed.','She has forty thousand followers and eats supper alone in the car most nights. She told Nobody Important about that. Then she said: oh, that’s you. You’re important.','Biscuit Seven went into a rain shaft and came out the other side with ninety seconds of film. She has watched it maybe two hundred times. She won’t post it yet.','She showed the film in the barn studio. No music. Nobody said a word for a whole minute. Then June yelled: you went QUIET! And everybody laughed.']},
 {id:'sisters',n:'The Marsh Sisters',c:'the sisters',his:'their',role:'Showrunners',c$:3600,m:280,col:'#ff9fc4',veh:'van',car:'#d9478a',d:'Bev and Tess, two vans, one very loud show',pl:1,
  perk:'Loud show',pf:l=>`Your streaks last ${8*l}% longer`,
  scene:'Two vans pull up, one pink and one teal. Both horns are going. Both horns play different songs.',
  hi:'Bev: I’m Bev. That’s Tess. I do the plan. | Tess: I do everything else!',want:'Bev: We want our own hour on Dot’s show. | Tess: With a theme song! I already wrote it! It has nine verses!',
  say:[['Let’s plan every show together.','care','Bev: Finally. A grown-up. | Tess: She’s going to make a chart!'],['Turn the speakers up.','fun','Tess: I LOVE this one! | Bev: Oh no.'],['Two vans, two storms. Go go go.','push','Bev: We can do that. | Tess: Race you, Bev!']],
  story:['Bev is one year older and says it like it’s ten. When they were small, a storm took the roof off the shed. Bev hid. Tess clapped. They have been arguing about that day ever since.','The vans are called Pickle and Relish. Bev bought Pickle. Tess won Relish at a county fair, guessing how many beans were in a jar.','They had a big fight in a parking lot in the rain. It was about a map. It wasn’t really about a map. They bought each other the same sorry card.','Bev filled in the form for a show of their own. She has not sent it. Tess found it under the seat and wrote PLEASE on it in glitter pen.','Dot gave them one hour on a Sunday. Tess sang one verse, not nine. Bev cried, and said it was dust. The theme song is stuck in the whole county’s head.']},
 {id:'nell',n:'Nell Ibarra',c:'Nell',his:'her',role:'Mechanic',c$:500,m:30,col:'#ffb63d',veh:'pickup',car:'#d9701c',d:'Tow truck, big laugh, fixes anything',
  perk:'Road care',pf:l=>`Your rig mends itself, and each tow costs ${money(10*l)} less`,
  scene:'An orange tow truck is parked across two spaces. A pair of boots sticks out from under it. One boot is tapping.',
  hi:'Pass me that wrench. No, the big one. Thanks, sweetheart. I’m Nell. This is Peaches. I hear you’re hard on cars.',want:'I’ve pulled chasers out of ditches for twenty years. Just once I want to be out front, looking at the sky instead of the axle.',
  say:[['Keep us safe out there.','care','That’s the only kind of job I take.'],['Come see the sky with us.','fun','Now you’re talking. Let me wash my hands.'],['We drive hard. Keep up.','push','Ha! Honey, who do you think tows the fast ones?']],
  story:['Nell got Peaches from an old man named Earl, who cried when he handed over the keys. She sends him a photo of the truck every Christmas.','Her daughter Luz is nine and draws Peaches with wings. There are eleven drawings taped inside the cab. In one of them the truck is wearing a crown.','A storm once put a tree through her shop. Forty people she had towed came by with saws and casseroles. That’s where Dot’s dish came from.','Luz rode along today, from very far back, with a hard hat and a sandwich. She said the sky looked like it was breathing. Nell wrote that down on her arm.','There is a drawing on your dashboard. It’s your rig, with wings, next to Peaches. It says: my mom’s team. Nell says you can’t ever take it down.']},
 {id:'wendell',n:'Wendell Pike',c:'Wendell',his:'his',role:'Forecaster',c$:1200,m:75,col:'#8fe0a0',veh:'sedan',car:'#3f7f5c',d:'Retired science teacher, reads the sky',
  perk:'Early call',pf:l=>`Warns you ${3+3*l} seconds before a tornado comes down`,
  scene:'In a basement with nine radios, a man in a bow tie holds up one finger. He is listening to the wind through a pipe.',
  hi:'Ah, a student! Wendell Pike. Thirty-one years of sixth grade science. I can tell you what a storm will do before it knows itself. About half the time.',want:'I have read about storms my whole life. My knees kept me in the basement. I’d like to see a good one, with company, before I am too old for puns.',
  say:[['Teach us what you know.','care','Splendid! There will be a quiz. There is always a quiz.'],['Bring the puns.','fun','You have no idea what you’ve just done.'],['Just tell me where and when.','push','Brisk. Very well. I shall be brisk.']],
  story:['Wendell has written down the weather every day since he was nine. That’s sixty-six years of notebooks. The most common word is drizzle.','In his very first class there was a girl in the back row who passed notes and drew tornadoes. Her name was Dot.','His wife June-Marie used to drive while he looked up. She has been gone four years. He says the sky is still the best place to put your eyes.','A former student sent him a letter. She flies weather planes now. He read it aloud to all nine radios, and then to you.','He saw his good one. White rope, blue sky, a field of sunflowers. He didn’t make a single pun. He just wrote the date in the notebook, and next to it: with friends.']}
];
const Crew=(()=>{
const BY={},LINE={},PICK=a=>a[Math.random()*a.length|0],quote=s=>s.replace(/'/g,'’');
for(const f of CREWFOLK){BY[f.id]=f;const L=LINE[f.id]={};let k='';for(const r of CREWTALK[f.id].split('\n')){if(!r)continue;if(r[0]==='@')L[k=r.slice(1)]=[];else L[k].push(quote(r))}}
const XP=[0,5,14,28,48],lvl=p=>XP.filter(v=>p.x>=v).length,MOODS=[[80,'Loving it'],[60,'Happy'],[40,'Okay'],[25,'Left out'],[0,'Ready to leave']],moodWord=m=>MOODS.find(q=>m>=q[0])[1];
const TONE={care:'Better pictures, because you asked for good ones.',fun:'Mood falls half as fast, because you asked for fun.',push:'Trips go 15% quicker, because you asked for speed.'};
const LOW=25,fresh=()=>({x:0,mood:70,n:0,tone:'',said:'',met:0,gone:0,boss:'',warn:0,raise:0,trips:0,ate:-1,read:0});
// ----- who is on the team -----
const team=()=>{const s=Career.s,t=s.team||(s.team={v:1,m:{}});for(let i=0;i<s.hires&&i<3;i++){const f=CREWFOLK[i];if(!t.m[f.id])t.m[f.id]=fresh()}return t}; // old saves only have the count
const rec=id=>team().m[id],hired=f=>!!rec(f.id),here=id=>{const p=rec(id);return!!p&&!p.gone};
const active=()=>Career.on?CREWFOLK.filter(f=>here(f.id)&&!Trip.stays(f.id)):[];
const list=()=>active().map(f=>{const p=rec(f.id);return{id:f.id,name:f.n,role:f.role,skill:lvl(p),mood:p.mood,out:out.some(m=>m.f===f)}});
const mood=(f,v)=>{const p=rec(f.id||f);if(p)p.mood=Math.max(0,Math.min(100,p.mood+v*(v<0&&p.tone==='fun'?.5:1)))},learn=(f,v)=>{const p=rec(f.id||f);if(p)p.x=Math.min(60,p.x+v)},all=v=>{for(const f of active())mood(f,v)};
const nextOne=f=>{const i=CREWFOLK.indexOf(f);return i>2||i===Career.s.hires}; // the first three join in order
function hire(i,from='shop'){const f=CREWFOLK[i],s=Career.s;if(!f||hired(f)||!nextOne(f)||s.cash<f.c$)return false;if(!s.co){Firm.open({f,then:()=>hire(i,from)});return false}s.cash-=f.c$;const t=team();if(i<3)s.hires++;t.m[f.id]=fresh();Snd.win(4);save();goMeet(f,from);return true}
// ----- what they earn while you are busy -----
const share=p=>(.43+.06*lvl(p))*(.8+.3*p.mood/100);
// Team hype: each person who came adds a part of the hype you made, more with skill and mood. UP is their weight.
const UP={cole:1,june:1.2,sisters:1.4,nell:.7,wendell:.7},upOf=(id,l,m)=>UP[id]*(1.3+l)*(.65+.35*m/100),upNow=f=>{const p=rec(f.id);return upOf(f.id,lvl(p),p.mood)},upMax=f=>upOf(f.id,5,100);
const pct=v=>(v<10?Math.round(v*10)/10:Math.round(v))+'%',teamUp=()=>active().reduce((a,f)=>a+upNow(f),0);
let team5=null; // the last show: {own, L:[[person, hype]], sum}
function cheer(){team5=null;const own=G.hype,A=active();if(!A.length||own<=0)return null;const L=A.map(f=>[f,Math.round(own*upNow(f)/1000)*10]).filter(r=>r[1]>0),sum=L.reduce((a,r)=>a+r[1],0);if(!sum)return null;G.hype+=sum;return team5={own,L,sum}}
// a day's pay, and what a raise adds to it. Their shows bring in more than this
const wage=f=>WAGE[f.id]+(f.m*share(rec(f.id))*.08*rec(f.id).raise),WAGE={cole:40,june:70,sisters:140,nell:35,wendell:50};
function pay(add){for(const f of active())add((f.pl?'The Marsh Sisters’':f.c+'’s')+' show',f.m*share(rec(f.id))+WAGE[f.id]);let cost=0;for(const[t,v]of bank){if(v<0){const q=Math.max(v,-120-cost);cost+=q;if(q)add(t,q)}else add(t,v)}if(here('nell')&&G.tows)add('Nell’s tow discount',G.tows*10*lvl(rec('nell')));bank=[]}
// once at the end of a show: settles moods and who stays
function payday(){const s=Career.s,won=DAYS[G.day]&&G.hype>=DAYS[G.day].goal[0];note=[];
  for(const f of active()){const p=rec(f.id),u=busy[f.id]|0;p.n++;learn(f,1);
    if(u){if(p.mood>70)p.mood-=(p.mood-70)*.2;mood(f,3+(won?2:0))}else mood(f,p.raise?-3:-5);
    if(p.mood<LOW){p.warn++;if(p.warn>3){const r=PICK(RIVALS)[0];p.gone=s.show+1;p.boss=r;p.said=fill(PICK(LINE[f.id].bye),{r});note.push([f,p.said])}else note.push([f,PICK(LINE[f.id].low)])}else p.warn=0}
  busy={}}
const dinner=f=>30+10*Math.round(f.c$/400),lesson=(f,p)=>40+30*lvl(p),backPrice=f=>Math.round(f.c$*.12/10)*10;

// ===== The radio =====
let said=new Set(),heard=new Map(),lastWho='',quiet=0,pend=null,seenMsg=null,bank=[],busy={},note=[],calls=[];
const fill=(t,v)=>t.replace(/\{(\w)\}/g,(m,k)=>v[k]??m),esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
// "Bev: ... | Tess: ..." becomes two named parts; everyone else gets their name in front
const parts=(who,t)=>who==='sisters'&&/^(Bev|Tess): /.test(t)?t.split(' | ').map(q=>{const[,a,b]=q.match(/^(\w+): (.*)$/);return[a,b]}):[[who==='dot'?'':BY[who]?BY[who].c:who,t]];
const htmlOf=(who,t,col)=>parts(who,t).map(([a,b])=>(a?`<b${col?` style="color:${col}"`:''}>${esc(a[0].toUpperCase()+a.slice(1))}</b> `:'')+esc(b)).join(' ');
const plain=(who,t)=>parts(who,t).map(q=>q[1]).join(' ');
const faceOf=who=>window.FACES&&window.FACES[who]?face(who):`<span class="face crewMono">${esc(String(who).replace(/^The /,'')[0]||'?')}</span>`;
radio.show=(who,txt,o={})=>{
  const f=BY[who]||CREWFOLK.find(q=>q.n===who),id=f?f.id:who;if(msg.q.length>1&&!o.urgent)return false;
  if(who==='dot'){say(txt,'talk',o.d||3.2);return true}
  const m={txt:plain(id,txt),html:htmlOf(id,txt),cls:'talk radio'+(f?' mate':''),d:o.d||Math.min(6.2,1.9+txt.length*.045),who:id};
  if(o.urgent){m.p=3}msg.q.push(m);
  if(f&&rec(f.id)){rec(f.id).said=txt;lastWho=f.id}quiet=0;return true};
const near=s=>{const o=s.tor||s,a=angd(P0.yaw,Math.atan2(o.x-P0.x,-(o.z-P0.z))),q=Math.abs(a);return{D:Math.hypot(o.x-P0.x,o.z-P0.z),a,w:q<.6?'ahead':q>2.25?'behind you':a>0?'on your right':'on your left'}};
// a line nobody has said in this chase, and one you have heard least before
function lineFor(id,ev,s,name){const L=(LINE[id][ev]||[]).filter(l=>!said.has(l));if(!L.length)return'';const lo=Math.min(...L.map(l=>heard.get(l)|0)),l=PICK(L.filter(q=>(heard.get(q)|0)===lo));said.add(l);heard.set(l,(heard.get(l)|0)+1);
  const n=s&&near(s);return fill(l,{s:s?s.id:name||'that storm',w:n?n.w:'',d:n?mi(n.D):'',p:crew().name})}
const speaker=(ev,not)=>{const A=active().filter(f=>f.id!==not&&LINE[f.id][ev]&&LINE[f.id][ev].some(l=>!said.has(l)));if(!A.length)return null;const B=A.filter(f=>f.id!==lastWho);return PICK(B.length?B:A).id};
function talk(id,ev,s,o,name){const t=lineFor(id,ev,s,name);if(t)radio(id,t,o);return t}
// ask for a reaction soon; it is dropped if the radio stays busy
function react(ev,s,{id,wait=0,keep=7,pri=1,name}={}){if(!Career.on||pend&&pend.pri>pri)return;const w=id||speaker(ev);if(w)pend={ev,s,id:w,wait,keep,pri,name}}
function chatter(d){
  quiet+=d;const free=!msg.q.length&&(msg.cur==='ask'||!msg.cur);
  if(pend){pend.wait-=d;if(pend.wait<=0){pend.keep-=d;if(!msg.q.length&&quiet>(pend.pri>2?5:pend.pri>1?14:25)){const p=pend;pend=null;if(p.pri>2||!p.s||storms.includes(p.s))talk(p.id,p.ev,p.s,p.pri>2?{urgent:1}:{},p.name)}else if(pend.keep<0)pend=null}}
  for(let i=0;i<calls.length;i++)if((calls[i].t-=d)<0){const f=calls[i].f;calls.splice(i--,1);f()}
  if(scene){sceneT-=d;if(sceneT<0&&free){const l=scene.shift();if(l){radio(l[0],l[1]);sceneT=.3}if(!scene.length)scene=null}return}
  idle-=d;if(idle<0&&free&&!pend&&!asking&&quiet>22){idle=rnd(50,80);const A=active();
    const C=CREWCHAT.filter(c=>!said.has(c)&&c.every(l=>l[0]==='dot'||here(l[0])&&!isOut(l[0])));
    if(C.length&&Math.random()<.42){const lo=Math.min(...C.map(c=>heard.get(c)|0)),c=PICK(C.filter(q=>(heard.get(q)|0)===lo));said.add(c);heard.set(c,(heard.get(c)|0)+1);scene=[...c];sceneT=0}
    else{const ev=Math.random()<.24?'dot':'idle',w=speaker(ev);if(w)talk(w,ev)}}}
let idle=20,scene=null,sceneT=0;const later=(t,f)=>calls.push({t,f}),isOut=id=>out.some(m=>m.f.id===id);
const use=(f,x=1)=>{const id=f.id||f;busy[id]=(busy[id]|0)+1;learn(id,x)};

// ===== Questions while you drive =====
let asking=null;
function ask(o){
  if(asking||!o||!o.options||!o.options.length||G.mode!=='drive')return false;const b=$('crewAsk'),id=(BY[o.who]||CREWFOLK.find(q=>q.n===o.who)||{id:o.who}).id;asking={...o,t:o.seconds||10,T:o.seconds||10,at:performance.now()};
  $('caF').innerHTML=faceOf(id);$('caT').innerHTML=htmlOf(id,o.text);$('caB').innerHTML=o.options.map((q,i)=>`<button class="alt" data-i="${i}"><kbd>${i+1}</kbd>${esc(q[0])}</button>`).join('');$('caB').style.setProperty('--n',o.options.length);b.classList.add('on');$('hud').classList.add('asking');if(o.soft!==1)Snd.tick2();return true}
function answer(i){const a=asking;if(!a)return;asking=null;$('crewAsk').classList.remove('on');$('hud').classList.remove('asking');if(a.pic)hidePic();
  if(i===null){const f=a.fallback;if(typeof f==='function')f();else if(typeof f==='number'&&a.options[f])a.options[f][1](true);return}
  Snd.tick2();if(a.options[i]&&a.options[i][1])a.options[i][1](false)}

// ===== What a question can do =====
const gain=(n,t)=>{n=Math.round(n*.24)*10;hype(n);pop(`${t?t+', ':''}+${num(n)} hype`);return n},owe=(t,v)=>{bank.push([t,v]);pop(`${t}: ${v<0?'-':'+'}${money(Math.abs(v))}`)};
const light=s=>{G.t=Math.max(0,Math.min(G.len-6,G.t-s));if(G.len-G.t>62)G.late=0;pop(s>0?`+${s} seconds of light`:`${-s} seconds of light gone`)};
let buff=null;const nextShot=(m,t)=>{buff={m,t};pop(`${t}: next shot +${Math.round((m-1)*100)}%`)};
const luck=(id,b)=>Math.random()<b+.05*(lvl(rec(id))-1)+(rec(id).mood-60)/500;
const other=()=>storms.filter(s=>s&&s.k!==G.target&&s.g>.4&&s.st!=='die'&&!out.some(m=>m.k===s.k)).sort((a,b)=>val(b)-val(a))[0],val=s=>s.st==='tor'?3:s.st==='rot'?2:1;
const idleFolk=not=>active().filter(f=>f.id!==not&&!isOut(f.id)&&!(rest[f.id]>0)),one=(...ids)=>{const A=idleFolk().filter(f=>!ids.length||ids.includes(f.id));return A.length?PICK(A).id:null};
const upTor=(r=2700)=>storms.find(s=>s&&s.tor&&s.tor.d>=1&&s.dur-s.t>14&&near(s).D<r);
const VO={split:{cole:'Two storms up. Split up, or stay together?',june:'Two storms! Should we split up? Or stick together like glue?',sisters:'Bev: Two storms, one of you. | Tess: Split up or stay together?',nell:'Two storms, sweetheart. Do I peel off, or stay on your bumper?',wendell:'Two subjects, class. Do we split up, or stay together?'},
  ditch:{cole:'I’m in a ditch. It’s a small one. Loretta is embarrassed.',june:'So, funny story! I’m in a ditch! A shallow one! Help?',sisters:'Bev: We’re in a ditch. | Tess: Both of us! In one ditch!',wendell:'I appear to have parked in a ditch. Quite on purpose, I assure you.'},
  sing:{cole:'The chat wants me to sing. I don’t think they know.',june:'The chat wants me to sing! Should I? I should! Should I?',sisters:'Tess: They want the theme song! All nine verses! | Bev: Help me.',nell:'Folks want a song from the tow truck. I only know sad ones.',wendell:'The audience has requested a song. I know one. It’s about clouds.'},
  turn:{cole:'It’s turning my way. Pull back, or one more shot?',june:'It’s coming at me! Do I back up? Or one more? One more?',sisters:'Bev: It’s turning toward us. | Tess: One more shot? Please?',nell:'She’s swinging my way. Do I back off, or get one more?',wendell:'It has stopped moving sideways. That means toward me. Retreat, or one more?'},
  fans:{cole:'Two kids by the road have a sign with your name on it. It’s spelled wrong.',june:'There are KIDS with a SIGN! It says {p}! With glitter!',sisters:'Tess: Fans! By the road! | Bev: They made you a sign.',nell:'Couple of kids up here holding a sign for you. Cutest thing.',wendell:'Two young people have made a sign for you. Good lettering.'}};
const hail=(id,w)=>radio(id,quote(w));
const QUIZ=[['Quick quiz! Hail is falling on you. Where is the tornado, usually?','Southwest','Northeast',0,'Southwest is right. Rain and hail fall ahead of it, to the northeast.'],['Quiz! Which one means it is happening right now?','A watch','A warning',1,'A warning means now. A watch means it could.'],['Quiz! Flash, then ten seconds, then boom. How far away?','Two miles','Ten miles',0,'Two miles. Five seconds for each one.'],['Quiz! A tornado looks like it isn’t moving at all. What then?','It stopped','It may be coming here',1,'It may be coming right at you. Then you leave.'],['Quiz! What does a storm eat for breakfast?','Warm wet air','Cold dry air',0,'Warm, wet air, going up. Cut it off and the storm fades.'],['Quiz! Safest spot in a house?','By a window','Low, inside room',1,'The lowest floor, an inside room, no windows.'],['Quiz! Is a bridge a safe place to hide from a tornado?','Yes','No',1,'No. The wind squeezes under there and gets even faster.']];
let quizAt=Math.random()*QUIZ.length|0;
const shot=(id,k,q,dy,h)=>picture({f:BY[id],k,cy:storms[k].cy},{kind:'won',q,s:storms[k],drone:dy,hype:h,n:5,cash:0}); // h: hype it already earned, for the card
// w: who asks (null if it does not fit now), t: text, o: options, f: which one happens when nobody answers
const ASKLIST=[
 {id:'split',w:()=>storms.filter(Boolean).length>1&&other()?one():null,t:w=>VO.split[w],o:w=>[['Split up',()=>{const s=other();if(s)send(w,s.k)}],['Stay together',no=>{nextShot(1.25,'Team shot');mood(w,2);no||talk(w,'thanks')}]],f:1},
 {id:'closer',w:()=>upTor()?one('june'):null,t:()=>'Biscuit wants to go in closer! Like, a LOT closer! Can I?',o:w=>{const s=upTor();return[['Fly closer',()=>{hail(w,'Going in! Biscuit, be brave!');later(6,()=>{if(luck(w,.55)&&storms[s.k]===s){const h=gain(450,'Drone shot');hail(w,'I GOT it! I got the inside of the funnel cloud! Almost!');shot(w,s.k,.95,45,h)}else{owe('Drone parts',-40);hail(w,'Biscuit is in a bean field. He says he’s fine. He’s not fine.')}})}],['Stay back',()=>{later(4,()=>gain(140,'Safe drone shot'));hail(w,'Okay! Safe and pretty! I can do safe and pretty!')}]]},f:1},
 {id:'shortcut',w:()=>one('sisters'),t:()=>'Bev: We found a shortcut. | Tess: It’s barely even a road!',o:w=>[['Take it',()=>later(5,()=>{if(luck(w,.6)){light(18);hail(w,'Bev: That saved us. | Tess: I closed my eyes! | Bev: She did not.')}else{light(-10);mood(w,3);hail(w,'Tess: That was a cow path! | Bev: That was a cow.')}})],['Stay on pavement',()=>{gain(60);hail(w,'Bev: Sensible. | Tess: Booo-ring!')}]],f:1},
 {id:'burrito',w:()=>G.len-G.t>90?one('cole'):null,t:()=>'I’m at the gas station. Do you want a burrito?',o:w=>[['Yes, please',()=>{light(-3);all(4);hail(w,'Got you the red one. The green one looked at me.')}],['One for Dot',()=>{owe('Burrito for Dot',-10);gain(180);later(4,()=>radio('dot','Cole, honey, this is the best thing in this whole barn.'))}],['Keep driving',()=>hail(w,'More for me, then.')]],f:2},
 {id:'fix',w:()=>P0.hp<.68?one('nell'):null,t:()=>'That rig’s limping, sweetheart. Want me to patch her while you roll?',o:w=>[['Patch it',()=>{P0.hp=1;Snd.win(3);light(-3);hail(w,'Good as new. Newer. I fixed that rattle, too.')}],['Later',()=>{P0.hp=Math.min(1,P0.hp+.08);hail(w,'I tightened one bolt anyway. Couldn’t help it.')}]],f:1},
 {id:'call',w:()=>storms.filter(s=>s&&s.st==='rot').length&&storms.filter(s=>s&&s.st!=='die').length>1?one('wendell'):null,t(){const a=storms.find(s=>s&&s.st==='rot'),b=storms.find(s=>s&&s!==a&&s.st!=='die');this.p=[a,b];return`I say ${a.id} drops one first. Dot likes ${b.id}. Who do you trust?`},
   o(w){const[a,b]=this.p,go=s=>{if(storms[s.k]===s){G.target=s.k;G.userTarget=true;G.tcy=s.cy;plan()}};return[['Wendell',()=>{go(a);if(luck(w,.6)){a.dur=Math.min(a.dur,a.t+15);nextShot(1.2,'Good forecast')}hail(w,'Splendid. Southeast side, please. That’s where the inflow is.')}],['Dot',()=>{go(b);gain(120,'Dot is flattered');radio('dot','Smart cookie. I do have a nose for it.')}]]},f:0},
 {id:'sell',w:()=>one('cole','june','sisters','nell'),t(w){this.r=PICK(RIVALS)[0];return w==='sisters'?`Bev: ${this.r} wants to buy our next picture. | Tess: For real money!`:`${this.r} wants to buy my next picture. Do I sell it?`},o(w){return[['Sell it',()=>{owe('Sold a picture',60);later(5,()=>radio('dot',`Funny. I just saw one of ours on ${this.r}’s show.`))}],['Keep it for Dot',()=>{gain(230,'Loyal crew');mood(w,4);talk(w,'thanks')}]]},f:1},
 {id:'fans',w:()=>G.len-G.t>60?one():null,t:w=>fill(VO.fans[w],{p:crew().name.split(' ')[0].toUpperCase()}),o:w=>[['Stop and wave',()=>{light(-3);gain(320,'New fans');mood(w,2)}],['Honk twice',()=>{Snd.near();gain(80,'Honk honk')}]],f:1},
 {id:'cow',w:()=>one('cole','nell'),t:w=>w==='cole'?'There’s a cow in the road. She’s looking right at me.':'Cow in the road. Big one. She’s got nowhere to be.',o:w=>[['Honk',()=>{if(Math.random()<.5){gain(60);hail(w,'She moved. Now she’s following me.')}else{light(-6);hail(w,'She honked back. I don’t know how.')}}],['Film the cow',()=>{gain(220,'Famous cow');later(5,()=>radio('dot','Folks, this cow has more viewers than I do.'))}],['Wait for her',()=>{light(-5);mood(w,3);hail(w,'She nodded at me. We’re good now.')}]],f:1},
 {id:'stone',w:()=>DAYS[G.day].hail>.4&&storms.some(s=>s&&s.g>.8)?one('june','nell','wendell','sisters'):null,t:w=>w==='wendell'?'Large hail by my car. Shall I collect one for the show?':w==='sisters'?'Bev: Big hail over here. | Tess: Can I keep one? For the show?':'Big ice falling near me. Want one for the show?',o:w=>[['Wait, then grab one',()=>later(3,()=>{if(luck(w,.62)){gain(340,'Giant hailstone');hail(w,w==='sisters'?'Tess: It’s as big as a grapefruit! | Bev: It’s in my purse!':'Got it! Big as a grapefruit! It’s in my lunch box.')}else{owe('Cracked windshield',-35);hail(w,w==='sisters'?'Bev: It found us first. | Tess: Right through the wipers!':'It found my windshield first. Nobody hurt. Just loud.')}})],['Stay dry',()=>{mood(w,3);talk(w,'thanks')}]],f:1},
 {id:'fork',w:()=>one('sisters'),t:()=>'Bev: Left at the fork! | Tess: RIGHT at the fork!',o:w=>{const r=ok=>{if(ok){gain(260,'Great spot')}else light(-7)};return[['Left',()=>{const k=Math.random()<.55;r(k);hail(w,k?'Bev: Thank you. | Tess: Lucky!':'Tess: I TOLD you! | Bev: The map is old.')}],['Right',()=>{const k=Math.random()<.55;r(k);hail(w,k?'Tess: YES! Told you! | Bev: Hm.':'Bev: That was a driveway. | Tess: A pretty one!')}],['Flip a coin',()=>{r(Math.random()<.5);mood(w,4);hail(w,'Bev: Fair is fair. | Tess: Where did the coin go?')}]]},f:2},
 {id:'battery',w:()=>one('cole','june'),t:w=>w==='cole'?'My camera battery is at four percent. Swap it, or push on?':'Biscuit’s at four percent! Do I swap, or push it?',o:w=>[['Swap it',()=>{learn(w,2);rest[w]=0;gain(70);hail(w,w==='cole'?'Swapped. Good. I like it when we’re careful.':'Swapped! Responsible June! Who is she?')}],['Push on',()=>later(4,()=>{if(luck(w,.5)){gain(310,'Four percent');hail(w,w==='cole'?'Got the shot. One percent left. My hands are shaking.':'GOT IT! On ONE percent!')}else hail(w,w==='cole'?'It died. So did the picture.':'He blinked twice and went to sleep. No picture!')})]],f:0},
 {id:'sing',w:()=>one(),t:w=>VO.sing[w],o:w=>[['Sing!',()=>{const n=PICK([60,180,260,400]);gain(n,n>200?'What a voice':'Brave');if(n<100)later(4,()=>radio('dot','That was something, honey. I’ll be turning that down now.'))}],['Duet with me',()=>{light(-5);gain(240,'Duet');mood(w,4)}],['Please don’t',()=>{gain(40);mood(w,-2);later(3,()=>radio('dot','The chat says boo. I say thank you.'))}]],f:0},
 {id:'pie',w:()=>{const l=G.len-G.t;return l<75&&l>30?one():null},t:w=>w==='sisters'?'Bev: Light’s nearly gone. | Tess: One more storm, or PIE?':'Light’s nearly gone. One more storm, or do we get pie?',o:w=>[['One more storm',()=>{light(20);mood(w,-2)}],['Pie',()=>{all(6);gain(120,'Pie on air');later(4,()=>radio('dot','Bring me a slice of the cherry, honey.'))}]],f:1,late:1},
 {id:'ditch',w:()=>one('cole','june','sisters','wendell'),t:w=>VO.ditch[w],o:w=>[['Go help',()=>{light(-3);mood(w,10);gain(120,'Good friend');talk(w,'thanks')}],here('nell')&&!isOut('nell')?['Send Nell',()=>{mood(w,4);mood('nell',4);use('nell',2);hail('nell','On my way. Nobody touch the gas pedal.')}]:['Call a tow',()=>{owe('Tow for '+BY[w].c,-40);mood(w,1)}],['Good luck!',()=>{mood(w,-6);hail(w,w==='sisters'?'Bev: Wow. | Tess: Wow!':'Oh. Okay. I’ll dig.')}]],f:1},
 {id:'post',w:()=>lastGreat>0?one('june','sisters'):null,t:w=>w==='june'?'Can I show your last shot on my stream? Please? PLEASE?':'Bev: Can we run your last shot on our show? | Tess: Ten times?',o:w=>[['Share it',()=>{gain(210,'Shared');mood(w,3)}],['Dot gets it first',()=>{nextShot(1.2,'Dot is happy');radio('dot','That’s why I like you.')}]],f:0},
 {id:'quiz',w:()=>one('wendell'),t(){this.q=QUIZ[quizAt++%QUIZ.length];return this.q[0]},o(w){const q=this.q;return[0,1].map(i=>[q[1+i],()=>{if(i===q[3]){gain(200,'Correct');Snd.win(4);learn(w,1)}else{gain(50,'Good try')}hail(w,q[4])}])},f(w){hail(w,this.q[4])},s:14,again:1}];
let askT=45,askSeen={},lastGreat=0;
function askSome(){
  const t=team();t.a??={};const L=[];for(const a of ASKLIST){if(askSeen[a.id]&&!(a.again&&askSeen[a.id]<2))continue;const w=a.w();if(w)L.push([a,w])}if(!L.length)return false;
  const v=q=>(t.a[q[0].id]|0)+(q[0].late||q[0].id==='fix'?-9:0)+Math.random()*.9,[a,w]=L.reduce((x,y)=>v(y)<v(x)?y:x);askSeen[a.id]=(askSeen[a.id]|0)+1;t.a[a.id]=(t.a[a.id]|0)+1;
  const text=a.t(w),opts=a.o(w).map(([l,f])=>[l,no=>{if(!no){use(w);mood(w,1)}else mood(w,-1);f(no)}]);BY[w]&&rec(w)&&(rec(w).said=text);quiet=0;
  return ask({who:w,text,options:opts,seconds:a.s||12,fallback:typeof a.f==='function'?()=>a.f(w):a.f})}

// ===== Trips: send somebody to another storm =====
let out=[],rest={},pics=[],cars={};
const tripTime=(f,p,D)=>Math.max(11,Math.min(30,D/62))*(p.tone==='push'?.85:1)*(f.id==='june'?1-.08*lvl(p):1);
const spotOf=s=>{const o=s.tor||s;return[o.x+(s.vx*.7-s.vz*.72)*420,o.z+(s.vz*.7+s.vx*.72)*420]}; // ahead and to the south of the storm, with a clear view
function send(id,k){const f=BY[id],p=rec(id),s=storms[k];if(!f||!here(id)||!s||isOut(id)||out.length>1||rest[id]>0)return false;
  const c=cars[id],x=c?c.x:P0.x-Math.sin(P0.yaw)*70,z=c?c.z:P0.z+Math.cos(P0.yaw)*70,[tx,tz]=spotOf(s),T=tripTime(f,p,Math.hypot(tx-x,tz-z));out.push({f,k,cy:s.cy,id:s.id,x0:x,z0:z,x,z,t:0,T,film:7,st:'go',q:0,turned:0});if(c)c.goal=k;p.trips++;use(id,1);mood(f,1);talk(id,'go',s);return true}
// what comes back: depends on the storm, on skill, on mood, and on how things went
function outcome(f,p,s,bonus=0,D=G.day){const L=lvl(p),ok=s&&s.g>.4&&s.st!=='die';if(!ok||Math.random()<.17-.025*L-(p.mood-60)/500+.015*(DAYS[D].n-2)-bonus*.2)return{kind:'lost',hype:40,cash:0,q:0,n:1};
  const q=cl(.30+.07*L+(p.mood-50)/400+Math.random()*.38+(p.tone==='care'?.07:0)+bonus),tor=s.tor&&s.tor.d>=1,v=tor?320:s.tor?250:s.st==='rot'?165:95,h=Math.round(v*(.55+.85*q)*(f.id==='cole'?1+.1*L:1)/5)*5;
  return{kind:q>.55?'won':'meh',q,hype:h,cash:tor&&q>.68?5+Math.round(q*6)*5:0,n:Math.max(1,Math.min(5,Math.round(q*3.2+(tor?1.6:s.st==='rot'?.8:.2)))),s}}
function stepTrips(d){
  for(const k in rest)rest[k]-=d;
  for(let i=out.length-1;i>=0;i--){const m=out[i],p=rec(m.f.id),s=storms[m.k],same=s&&s.cy===m.cy;m.t+=d;const c=cars[m.f.id];
    if(m.st==='go'){const[tx,tz]=same?spotOf(s):[m.x,m.z],u=cl(m.t/m.T);m.x=c?c.x:mix(m.x0,tx,u);m.z=c?c.z:mix(m.z0,tz,u);if(!same||m.t>=m.T){m.st='film';m.t=0;if(same&&Math.random()<.5)react('there',s,{id:m.f.id,pri:1,keep:4})}}
    else{if(!m.turned&&!asking&&same&&s.tor&&s.tor.d>=1&&m.t>2&&G.mode==='drive'&&msg.q.length<2){m.turned=1;const f=m.f;if(Math.random()<.5&&ask({who:f.id,text:VO.turn[f.id],seconds:9,options:[['Pull back',()=>{m.q-=.05;m.safe=1;mood(f,3);use(f);m.t=m.film-1.5}],['One more shot',()=>{use(f);if(luck(f.id,.55)){m.q+=.3}else m.bad=1;m.t=m.film-3}]],fallback:0}))m.film+=9}
      if(m.t>=m.film&&!(asking&&asking.who===m.f.id)){out.splice(i,1);rest[m.f.id]=32;if(c)c.goal='player';finishTrip(m,p,same?s:null)}}}}
function finishTrip(m,p,s,quick){const f=m.f,r=m.bad?{kind:'lost',hype:60,cash:0,q:0,n:1}:outcome(f,p,s,m.q);if(m.bad){bank.push(['Dents on '+(f.pl?'Relish':f.c+'’s car'),-45]);if(!quick)hail(f.id,f.pl?'Bev: It rolled Relish into a ditch. | Tess: We’re fine! My hat is GONE!':'It pushed me sideways into a field. I’m fine. The car needs a hug.')}
  hype(r.hype);if(r.cash)bank.push([(f.pl?'The sisters’':f.c+'’s')+' picture on TV',r.cash]);learn(f,r.kind==='won'?2:1);mood(f,r.kind==='won'?2:r.kind==='meh'?1:-1);p.best=Math.max(p.best|0,r.hype);
  if(quick)return;if(!m.bad)react(r.kind,s,{id:f.id,pri:2,keep:12,name:m.id});picture(m,{...r,s})}
// ----- the picture they send -----
let want=null,picT=0,shown=null,asks0=0;
function picture(m,r){if(r.kind==='lost'||!r.s||G.mode!=='drive'){if(r.kind!=='lost'&&r.s)want={m,r,c:0};else if(r.kind==='lost')postcard(m,r,null);return}want={m,r,c:0}}
const HOW={cole:{y:3,D:560,f:44,a:.55},june:{y:120,D:620,f:56,a:.2},sisters:{y:2.6,D:430,f:62,a:-.35},nell:{y:5,D:640,f:46,a:.9},wendell:{y:3.5,D:790,f:56,a:.4}};
const rainAt=(x,z)=>{let m=0;for(const s of storms)if(s)m=Math.max(m,sm(620,330,Math.hypot(x-s.x-340,z-s.z+290))*cl(s.g*1.4-.4));return m};
// Draw the world once from where they stand, copy it, and put the camera back. Costs one extra frame, and nobody sees it.
function still(m,r){const c=document.createElement('canvas');c.width=480;c.height=300;const s=r.s,x=c.getContext('2d');
  if(!Crew.live||document.hidden||Media.rec||storms[s.k]!==s){sketch(x,s);return c}
  const p0=cam.position.clone(),q0=cam.quaternion.clone(),f0=cam.fov,mode=G.mode,vis=rig.visible,wet=K.rain,H0_=HOW[m.f.id],t=s.tor&&s.tor.d>.3,o=t?s.tor:s,far=t?Math.max(1,(o.o.f[1]||60)/110)*H0_.D:H0_.D*1.55;
  // stand where no rain hangs between the lens and the storm
  let a=0,lo=1e9;for(const q of[0,.4,-.4,.8,-.8,1.2,-1.2,1.8,2.5,3.2]){const b=Math.atan2(s.vz,s.vx)+Math.PI/2*.8+H0_.a+q;let v=Math.abs(q)*.3;const cx=o.x+Math.cos(b)*far,cz=o.z+Math.sin(b)*far;for(const w of solids)if(Math.hypot(w.x-cx,w.z-cz)<w.r+16){v+=1;break}for(let i=1;i<10;i++)v+=rainAt(o.x+Math.cos(b)*far*i/9,o.z+Math.sin(b)*far*i/9);if(v<lo){lo=v;a=b}}
  const X=o.x+Math.cos(a)*far,Z=o.z+Math.sin(a)*far,Y=hgt(X,Z)+(r.drone||H0_.y),h=t?CLOUD*.46:s.st==='rot'?300:520,cw=Math.min(W,H*1.6),ch=cw/1.6;
  try{G.mode='still';K.rain=0;rig.visible=false;cam.position.set(X,Y,Z);cam.fov=Math.min(118,2*Math.atan(Math.tan(H0_.f/114.6*(r.drone?.8:1))*H/ch)*57.3);const dx=o.x-X,dz=o.z-Z,D=Math.hypot(dx,dz);cam.rotation.set(Math.atan2(h-Y,D),-Math.atan2(dx,-dz)+(1-r.q)*.22-.05,r.kind==='meh'?.09:0,'YXZ');cam.updateProjectionMatrix();cam.updateMatrixWorld();const v=Post.view;v.p.set(0,0,0);v.q.identity();
    render();const w=R.domElement,kx=w.width/W;x.drawImage(w,(W-cw)/2*kx,(H-ch)/2*kx,cw*kx,ch*kx,0,0,480,300)}
  catch(e){sketch(x,s)}
  G.mode=mode;K.rain=wet;rig.visible=vis;cam.position.copy(p0);cam.quaternion.copy(q0);cam.fov=f0;cam.updateProjectionMatrix();cam.updateMatrixWorld();return c}
// a plain painted stand-in, for when the storm has already gone or the page is hidden
function sketch(x,s){const n=DAYS[G.day].night,g=x.createLinearGradient(0,0,0,300);(n>.6?['#0c1220','#26324a','#5a5560','#20221c']:['#39454d','#6d7672','#e0b878','#7a6a3a']).forEach((c,i)=>g.addColorStop([0,.45,.74,.76][i],c));x.fillStyle=g;x.fillRect(0,0,480,300);x.fillStyle=n>.6?'#121826':'#2e383e';x.beginPath();x.moveTo(0,0);x.lineTo(480,0);x.lineTo(480,84);for(let i=0;i<=24;i++)x.lineTo(480-i*20,92+22*Math.sin(i*.9)+16*Math.sin(i*2.3));x.fill();
  if(s&&s.tor){const w=Math.min(90,s.tor.o.f[1]*.6+12);x.beginPath();x.moveTo(240-w,96);x.bezierCurveTo(230-w*.3,150,232,190,236,228);x.lineTo(236+s.tor.o.f[0]*.5+4,228);x.bezierCurveTo(262,180,250+w*.4,150,240+w,96);x.fill()}x.fillStyle='#0004';x.fillRect(0,226,480,3)}
function postcard(m,r,c){const f=m.f,b=$('crewPic');shown={f,r};if(c){pics.push({c,n:r.n,pts:r.hype,t:(r.s.tor?r.s.tor.o.n:r.s.st==='rot'?'Wall cloud':'Storm')+' by '+(f.pl?'the sisters':f.c)});if(pics.length>4)pics.shift()}
  $('cpC').replaceChildren(...(c?[c]:[]));b.classList.toggle('none',!c);$('cpT').innerHTML=`${esc(f.pl?'The sisters':f.c)}<span>+${num(r.hype)} hype${r.cash?', '+money(r.cash):''}</span>`;b.classList.add('on');picT=5.5;
  const Q=c&&!r.drone&&{sisters:['Bev: What do you think? | Tess: Be nice!','Tess: Fridge or trash? | Bev: Fridge, obviously.'],cole:['Well? Is it any good?','Be honest. But kindly.'],june:['Do you love it? Tell me you love it!','Good? Good, right?'],nell:['How’d I do, sweetheart?','Will that one sell?'],wendell:['Your verdict, please.','Would you hang it up?']}[f.id].filter(t=>!said.has(t));
  if(Q&&Q.length&&asks0<3&&!asking&&G.mode==='drive'){const t=PICK(Q);said.add(t);asks0++;ask({who:f.id,soft:1,pic:1,text:t,seconds:7,
    options:[['Great work!',()=>{mood(f,5);use(f,0);if(Math.random()<.6)talk(f.id,'thanks')}],['Closer next time',()=>{learn(f,2);use(f,0);mood(f,-1);radio('dot',PICK(['That one’s picky. I like it.','A little coaching never hurt, honey.']))}]],fallback:()=>{}})}}
const hidePic=()=>{$('crewPic').classList.remove('on');picT=0};

// ===== Watching the chase =====
let was={},look=0,behind={};
function step(d){
  if(!Career.on||!active().length)return;
  stepTrips(d);if(lastGreat>0)lastGreat-=d;
  const p=P0;if(here('nell')&&p.hp<1&&!(p.hail>.1)&&p.air<=0)p.hp=Math.min(1,p.hp+d*.0012*lvl(rec('nell')));if(here('sisters')&&G.streakT>0)G.streakT+=d*.08*lvl(rec('sisters'));
  if((G.tows|0)>was.tows){was.tows=G.tows;react('stuck',null,{pri:3,wait:2})}
  if(p.air>0&&!was.air)react('toss',null,{pri:3,wait:2.8});was.air=p.air>0;
  if(p.hail>.2&&!was.hail){react('hail',null,{pri:2,wait:2});was.hail=1}else if(!p.hail)was.hail=0;
  if(p.park&&!was.park&&Math.random()<.4)react('park');was.park=p.park;
  if(G.late&&!was.late){was.late=1;react('late',null,{pri:2,wait:3})}
  look-=d;if(look<0){look=1;const w=here('wendell')?rec('wendell'):null;let two=0;
    for(const s of storms){if(!s)continue;const n=near(s);if(s.tor&&s.tor.d>=1&&n.D<2600)two++;
      if(w&&s.st==='rot'&&!s.called&&s.dur-s.t<3+3*lvl(w)&&n.D<2600){s.called=1;learn('wendell',.5);radio('wendell',`${s.id}, ${n.w}! It drops one in about ${Math.max(2,Math.round(s.dur-s.t))} seconds!`,{urgent:1,d:4})}
      const hot=s.tor||s.st==='rot'&&s.dur-s.t<14,key=s.id+(s.tor?'t':'r');if(hot&&Math.abs(n.a)>2.25&&n.D<2300&&p.sp>9&&!behind[key]){behind[key+'n']=(behind[key+'n']|0)+1;if(behind[key+'n']>2&&quiet>8){behind[key]=1;react('behind',s,{pri:3})}}}
    if(two>1&&!was.two){was.two=1;react('two',null,{pri:3})}else if(two<2&&was.two)was.two=0;
    if(p.near<95&&p.near>-50&&!was.close&&p.air<=0){was.close=1;react('close',null,{pri:2})}else if(p.near>500)was.close=0}
  chatter(d);
  askT-=d;if(askT<0){const okay=G.mode==='drive'&&!asking&&!Media.rec&&!want&&picT<=0&&p.air<=0&&p.near>260&&!pend&&!scene&&msg.q.length<1&&G.len-G.t>22&&quiet>4;if(okay)askT=askSome()?rnd(62,90):9;else askT=2}}
function tick(dt){
  if(asking&&!['drive','pause','radar'].includes(G.mode)&&(asking.t-=dt)<=0)answer(null);
  if(msg.cur!==seenMsg){seenMsg=msg.cur;const m=msg.cur,w=m&&m.who;$('dotF').innerHTML=w?faceOf(w):DOT;if(m&&m.html)$('dotT').innerHTML=m.html}
  if(want&&G.mode==='drive'&&!Media.rec&&++want.c>1){const w=want;want=null;postcard(w.m,w.r,still(w.m,w.r))}
  if(G.mode==='radar'){const k=active().map(f=>f.id+isOut(f.id)+(rest[f.id]>0)).join();if(sending&&k!==sendKey){sendKey=k;drawSend()}}}
const H1={};const set1=(k,v,f)=>{if(H1[k]!==v){H1[k]=v;f(v)}};
function hudStep(dt){
  if(asking){asking.t-=dt;set1('ask',Math.ceil(asking.t/asking.T*60),v=>$('caI').style.transform=`scaleX(${Math.max(0,v/60)})`);if(asking.t<=0)answer(null)}
  if(picT>0){picT-=dt;if(picT<=0&&!(asking&&asking.pic))hidePic()}
  const A=active(),m=out[0],f=m?m.f:A.find(q=>!(rest[q.id]>0))||A[0];set1('mb',f?f.id:'',v=>{$('bMate').hidden=!v;if(v)$('mbF').innerHTML=faceOf(v)});
  if(f)set1('mp',m?Math.round(cl((m.st==='go'?m.t/m.T*.8:.8+.2*m.t/m.film))*40)/40:rest[f.id]>0?0:1,v=>$('bMate').style.setProperty('--m',v));if(f)set1('mo',m?1:0,v=>$('bMate').classList.toggle('out',!!v))}
function begin(){
  said.clear();pend=null;scene=null;calls=[];bank=[];busy={};out=[];rest={};pics=[];want=null;askSeen={};asks0=0;buff=null;behind={};was={tows:0};look=2;quiet=0;idle=rnd(24,34);askT=rnd(34,46);lastGreat=0;lastWho='';if(asking){asking=null}$('crewAsk').classList.remove('on');$('hud').classList.remove('asking');hidePic();
  for(const k in cars){try{cars[k].remove()}catch(e){}}cars={};const A=active();if(!A.length)return;
  if(typeof Pack!=='undefined'&&Pack.add)A.slice(0,3).forEach((f,i)=>{const b=55+i*34;try{const c=Pack.add({name:f.n,kind:'crew',veh:f.veh,col:f.car,skill:.45+.1*lvl(rec(f.id)),x:P0.x-Math.sin(P0.yaw)*b,z:P0.z+Math.cos(P0.yaw)*b});if(c){c.goal='player';cars[f.id]=c}}catch(e){}});
  const sad=A.find(f=>rec(f.id).mood<LOW);react(sad?'low':'start',null,{id:sad&&sad.id,wait:6,keep:20,pri:2})}
function onStorm(k,s){if(!Career.on||!active().length||near(s).D>3000)return;if(k==='down')react('down',s,{pri:2,wait:1,keep:9});else if(k==='spawn'){if(Math.random()<.5)react('rot',s)}else if(Math.random()<.45)react('lift',s,{wait:1})}
function onDeliver(o){if(!Career.on)return;if(buff&&o.n&&o.pts){const p=Math.round(o.pts*(buff.m-1)/5)*5;o.pts+=p;o.tags.push({t:buff.t,p,c:'new'});buff=null}
  if(!active().length)return;const dull=o.tags[0]&&o.tags[0].c==='dull';if(!o.n)react('miss',null,{pri:2,keep:9});else if(o.e&&o.e.tors.length>1&&!said.has('2'))said.add('2'),react('two',null,{pri:3,keep:9});else if(dull)react('copy',null,{pri:2,keep:9});else if(o.n>3){all(1);lastGreat=40;react('great',null,{pri:2,keep:9})}else if(o.e&&o.e.bolt&&Math.random()<.6)react('bolt',null,{keep:9});else if(o.n===3&&Math.random()<.6)react('good',null,{keep:9})}
function onFinish(){if(asking)answer(null);for(const m of out)if(m.st==='film'||m.t>m.T*.5)finishTrip(m,rec(m.f.id),storms[m.k]&&storms[m.k].cy===m.cy?storms[m.k]:null,true);out=[];want=null;if(G.shots.length)G.shots.push(...pics);pics=[];cheer()}

// ===== Radar: where they are, and who goes where =====
let sending=false,sendKey='',who=null;
function onRadar(x,pt,big,u,N){if(!Career.on)return;for(const m of out){let[a,b]=pt(m.x,m.z);const q=(big?10:6.5)*u;a=Math.max(q,Math.min(N-q,a));b=Math.max(q,Math.min(N-q,b));x.beginPath();x.arc(a,b,q,0,7);x.fillStyle=m.f.col;x.fill();x.lineWidth=2*u;x.strokeStyle='#0a0d0e';x.stroke();if(big){x.fillStyle='#14191b';x.font=`700 ${12*u}px B612,Overpass,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(m.f.pl?'M':m.f.c[0],a,b+u*.6)}}}
function openSend(on){sending=on&&active().length>0;$('radar').classList.toggle('send',sending);$('radar').querySelector('h2').textContent=sending?'Send your crew':'Pick a storm to chase';if(sending){const F=idleFolk();who=F.length?F[0].id:null;drawSend()}}
function drawSend(){const A=active();if(who&&(isOut(who)||rest[who]>0))who=null;const full=out.length>1;$('sWho').innerHTML=A.map(f=>{const o=isOut(f.id),r=rest[f.id]>0;return`<button data-w="${f.id}" aria-pressed="${who===f.id}" ${o||r?'disabled':''} aria-label="${f.n}">${faceOf(f.id)}<small>${o?'On a trip':r?'Resting':'Free'}</small></button>`}).join('');
  $('sTo').innerHTML=storms.filter(Boolean).map(s=>{const n=near(s),t=out.find(m=>m.k===s.k),v=s.tor?'Best picture':s.st==='rot'?'Good picture':s.st==='die'?'Fading':'Okay picture';return`<button class="sign" data-k="${s.k}" ${!who||full||t||s.st==='die'?'disabled':''}><em>${s.id[0]}</em><span>${stText(s)}, ${mi(n.D)}</span><span>${t?(t.f.pl?'Sisters':t.f.c)+' is there':v}</span></button>`}).join('');
  $('sHint').textContent=full?'Two trips at a time is the limit.':who?`Where should ${BY[who].c} go?`:'Everyone is busy. Try again soon.'}
function mateButton(){if(!active().length)return;openRadar();if(G.mode==='radar')openSend(true)}

// ===== Meeting somebody =====
let meetF=null,meetFrom='shop';
function goMeet(f,from){meetF=f;meetFrom=from;G.mode='meet';show('meet');const L=t=>parts(f.id,t).map(([a,b])=>`<p>${f.pl?`<b>${a}</b> `:''}${esc(b)}</p>`).join('');
  $('meetF').innerHTML=faceOf(f.id);$('meetN').textContent=f.n;$('meetR').textContent=f.role;$('meetT').innerHTML=`<p class="sc">${f.scene}</p>${L(f.hi)}${L(f.want)}`;$('meetQ').textContent='What do you say?';
  $('meetB').innerHTML=f.say.map((q,i)=>`<button class="alt" data-i="${i}">${q[0]}</button>`).join('');$('meet').scrollTop=0}
function meetSay(i){const f=meetF,q=f.say[i],p=rec(f.id);if(!q)return;if(p.met){leaveMeet();return}p.met=1;p.tone=q[1];mood(f,q[1]==='fun'?12:5);if(q[1]==='care')learn(f,2);p.said=q[2];save();Snd.win(3);
  $('meetT').innerHTML=parts(f.id,q[2]).map(([a,b])=>`<p>${f.pl?`<b>${a}</b> `:''}${esc(b)}</p>`).join('')+`<p class="tone">${TONE[q[1]]}</p><p class="tone">${f.perk}: ${lower(f.pf(1))}.</p>`;$('meetQ').textContent=`${f.pl?'Bev and Tess are':f.c+' is'} on your team.`;$('meetB').innerHTML='<button class="go" data-i="0">Welcome aboard</button>';$('meet').scrollTop=0}
const lower=t=>t[0].toLowerCase()+t.slice(1);
function leaveMeet(){if(meetFrom==='mates')goMates(meetF.id);else if(meetFrom==='hub')goHub();else goShop()}

// ===== The crew screen =====
let tab='cole';
function goMates(id){Snd.init();if(id)tab=id;else{const A=active(),n=A.find(f=>news(f));tab=n?n.id:A[0]?A[0].id:(CREWFOLK.filter(f=>!hired(f)&&nextOne(f)).sort((a,b)=>a.c$-b.c$)[0]||CREWFOLK[0]).id}G.mode='mates';show('mates');drawMates();$('mates').scrollTop=0}
const beats=p=>[1,3,6,9,13].filter(n=>p.n>=n).length,news=f=>{const p=rec(f.id);return p&&(!p.met||!p.gone&&(p.mood<LOW||beats(p)>p.read)||p.gone&&p.sawGone!==p.gone)};
function drawMates(){const s=Career.s,f=BY[tab],p=rec(tab);$('mCash').textContent=money(s.cash);
  $('mTabs').innerHTML=CREWFOLK.map(q=>`<button data-w="${q.id}" aria-pressed="${q.id===tab}" class="${here(q.id)?'':'no'}" aria-label="${q.n}">${faceOf(q.id)}${hired(q)&&news(q)?'<i></i>':''}</button>`).join('');
  let h=`<div class="who">${faceOf(f.id)}<div><h3>${f.n}</h3><p>${f.role}</p>${p&&p.said&&!p.gone?`<p class="said">“${esc(plain(f.id,p.said))}”</p>`:`<p class="said">${f.d}</p>`}</div></div>`;const act=(k,t,d,c,off)=>`<button class="sign item" data-a="${k}" ${off?'disabled':''}><span><strong>${t}</strong>${d}</span><b>${c}</b></button>`;
  if(!p){const can=s.cash>=f.c$,turn=nextOne(f),b=CREWFOLK[s.hires];h+=`<p class="mt">${f.perk}: ${lower(f.pf(1))}, and more as ${f.pl?'they learn':f.his==='his'?'he learns':'she learns'}.</p><p class="mt"><strong>Adds ${pct(upOf(f.id,1,70))} to the hype of every show, up to ${pct(upMax(f))} with skill and a good mood.</strong> Earns about ${money(f.m*.6)} a show, talks to you on the radio, and can cover a second storm.</p>`+act('hire',turn?'Say hello':'Not yet',turn?can?'Meet and hire':`You need ${money(f.c$-s.cash)} more`:`${b.pl?b.n:b.c} wants to join first`,money(f.c$),!turn||!can)}
  else if(p.gone){p.sawGone=p.gone;const c=backPrice(f);h+=`<p class="mt">${f.pl?'They work':f.his==='his'?'He works':'She works'} for ${p.boss} now, but still ${f.pl?'listen':'listens'} to your show. An honest talk over supper could fix this.</p>`+act('back',f.pl?'Ask them back':`Ask ${f.c} back`,'Supper, and a promise to use the team more',money(c),s.cash<c)}
  else{const l=lvl(p),a=XP[l-1],b=XP[l]||60,ate=p.ate===s.show,tr=p.tr===s.show;
    h+=`<div class="mbar"><span>Skill</span><i><u style="width:${l>4?100:Math.round((p.x-a)/(b-a)*100)}%"></u></i><b>Level ${l}</b><span>Mood</span><i class="md"><u style="width:${Math.max(4,Math.round(p.mood))}%;--h:${Math.round(p.mood*1.2)}"></u></i><b>${moodWord(p.mood)}</b></div><p class="mt"><strong>${f.perk}.</strong> ${f.pf(l)}. ${TONE[p.tone]||''}</p><p class="mt"><strong>Team hype.</strong> ${f.pl?'They add':f.his==='his'?'He adds':'She adds'} ${pct(upNow(f))} to every show ${f.pl?'they come':f.his==='his'?'he comes':'she comes'} along to, and up to ${pct(upMax(f))} with more skill and a better mood.</p>${p.mood<LOW?`<p class="mt bad">${esc(plain(f.id,PICK(LINE[f.id].low)))}</p>`:''}`;
    if(!p.met)h+=act('meet','Say hello','You have never really talked','Free');
    h+=act('eat',ate?'Supper was great':'Buy supper',ate?'Again after the next show':'Mood goes up',ate?'Done':money(dinner(f)),ate||s.cash<dinner(f))+act('train',tr?'Good lesson':'Train together',l>4?'Knows it all':tr?'Again after the next show':'Skill goes up',l>4?'Maxed':tr?'Done':money(lesson(f,p)),l>4||tr||s.cash<lesson(f,p))+act('raise','Give a raise',p.raise>1?`${f.pl?'They earn':f.his==='his'?'He earns':'She earns'} a fair wage`:`Mood way up. ${f.pl?'They keep':f.his==='his'?'He keeps':'She keeps'} ${money(f.m*.08)} more a show`,p.raise>1?'Done':'Free',p.raise>1)}
  if(p){const n=beats(p);p.read=Math.max(p.read,n);h+=`<div class="mst"><h3>${f.pl?'Their':f.his==='his'?'His':'Her'} story</h3>${f.story.slice(0,n).map(t=>`<p>${t}</p>`).join('')}${n<5&&!p.gone?`<p class="nx">More after ${[1,3,6,9,13][n]-p.n===1?'one more show':([1,3,6,9,13][n]-p.n)+' more shows'} together.</p>`:''}</div>`}
  $('mCard').innerHTML=h;save()}
function doMate(a){const s=Career.s,f=BY[tab],p=rec(tab),pay=c=>{if(s.cash<c)return false;s.cash-=c;return true};
  if(a==='hire'){hire(CREWFOLK.indexOf(f),'mates');return}if(!p)return;if(a==='meet'){goMeet(f,'mates');return}
  if(a==='eat'&&!p.gone&&p.ate!==s.show&&pay(dinner(f))){p.ate=s.show;mood(f,16);p.said=PICK(LINE[f.id].thanks)}else if(a==='train'&&lvl(p)<5&&p.tr!==s.show&&pay(lesson(f,p))){p.tr=s.show;learn(f,4);mood(f,2)}else if(a==='raise'&&p.raise<2){p.raise++;mood(f,25);p.said=PICK(LINE[f.id].thanks)}
  else if(a==='back'&&p.gone&&pay(backPrice(f))){p.gone=0;p.warn=0;p.mood=62;p.boss='';p.said=f.pl?'Bev: We missed you. | Tess: I missed you MORE!':{cole:'I left a mug here. That’s why I’m back. Okay, that’s not why.',june:'I’m BACK! Their snacks were terrible! I missed you!',nell:'Their trucks were too clean. Didn’t trust it.',wendell:'Nobody there laughed twice at the same joke. I’m home.'}[f.id];Snd.win(5)}else return;
  if(p.mood>=LOW)p.warn=0;Snd.win(3);const y=$('mates').scrollTop;drawMates();$('mates').scrollTop=y}
function onHub(s){const A=active(),h=CREWFOLK.filter(f=>hired(f)),first=CREWFOLK.filter(f=>!hired(f)&&nextOne(f)).sort((a,b)=>a.c$-b.c$)[0],b=$('hubMates');$('hubCrewB').textContent=h.length?'Your crew':'Hire a crew';
  const gone=h.find(f=>news(f)&&rec(f.id).gone),sad=A.find(f=>rec(f.id).mood<LOW),un=A.find(f=>!rec(f.id).met),story=A.find(f=>beats(rec(f.id))>rec(f.id).read),f=gone||sad||un||story;let t='';
  if(gone)t=`${gone.n} left for ${rec(gone.id).boss}. ${gone.pl?'They':gone.his==='his'?'He':'She'} might come back if you ask.`;else if(sad)t=`${sad.pl?'The sisters feel':sad.c+' feels'} left out${rec(sad.id).warn>2?' and may quit after the next show':''}. Send ${sad.pl?'them':sad.his==='his'?'him':'her'} on a trip, or buy supper.`;else if(un)t=`${un.pl?'The sisters':un.c} would like to say hello.`;else if(story)t=`${story.pl?'The sisters have':story.c+' has'} something to tell you.`;
  else if(A.length){const q=A[s.show%A.length];t=`${q.pl?'The sisters':q.c}: “${plain(q.id,rec(q.id).said||LINE[q.id].idle[0])}”`}else if(first)t=s.cash>=first.c$?`${first.n} wants to work with you. ${first.d}.`:s.co?`Save ${money(first.c$)} and you can hire ${first.n}. ${first.d}.`:`Save ${money(first.c$+Firm.FEE)} to start your own company and hire ${first.n}. ${first.d}.`;
  b.hidden=!t;b.innerHTML=`${faceOf((f||(A.length?A[s.show%A.length]:first)||CREWFOLK[0]).id)}<p>${esc(t)}</p>`;b.dataset.w=(f||(A.length?A[s.show%A.length]:first)||CREWFOLK[0]).id;b.classList.toggle('hot',!!(gone||sad))}
function onShop(s){$('team').innerHTML=CREWFOLK.map((f,i)=>{const p=rec(f.id),can=!p&&nextOne(f)&&s.cash>=f.c$;return`<button class="sign item mate" data-h="${i}" ${p||can?'':'disabled'}>${faceOf(f.id)}<span><strong>${f.n}</strong>${f.d}<small>${p?p.gone?'Left for '+p.boss:`Level ${lvl(p)}, ${moodWord(p.mood).toLowerCase()}. Adds ${pct(upNow(f))} hype`:`Adds ${pct(upOf(f.id,1,70))} hype to every show, up to ${pct(upMax(f))}. ${f.pf(1)}`}</small></span><b>${p?p.gone?'Ask back':'Hired':nextOne(f)?money(f.c$):'Later'}</b></button>`}).join('')}
function onBuy(kind,i){if(kind!=='h')return false;const f=CREWFOLK[i];if(f&&hired(f))goMates(f.id);else hire(i,'shop');return true}
const back=()=>{if(G.mode==='mates'){save();goHub()}};
function onKey(k,e,m){
  if(m==='drive'){if(e.repeat)return false;if(asking&&/^[123]$/.test(k)){if(+k<=asking.options.length)answer(+k-1);return true}if(k==='e'&&Career.on&&active().length){mateButton();return true}return false}
  if(m==='radar'){if(k==='e'&&active().length){openSend(!sending);return true}if((k==='Escape'||k==='r')&&sending){openSend(false);if(k==='r')return false;return true}return false}
  if(m==='mates'){if(k==='Escape'){back();return true}if(k==='ArrowLeft'||k==='ArrowRight'){const i=CREWFOLK.indexOf(BY[tab]);tab=CREWFOLK[(i+(k==='ArrowLeft'?4:1))%5].id;Snd.tick2();drawMates();return true}}
  if(m==='meet'&&/^[123]$/.test(k)){meetSay(+k-1);return true}return false}
// for tools/career.py: the trips and answers a player would get from the crew in one show
function simulate(n=3){const A=active();for(let i=0;i<Math.min(n,A.length*2);i++){const f=A[i%A.length],p=rec(f.id),tor=Math.random()<.45,r=outcome(f,p,{g:1,st:tor?'tor':'rot',tor:tor?{d:1}:null},0,1);hype(r.hype);if(r.cash)bank.push(['Picture on TV',r.cash]);use(f,2);mood(f,3)}if(A.length)for(let i=0;i<3;i++)hype(PICK([90,110,180,50,160]))}
Mods.html(`<style>
#crewBox{grid-column:1/-1;grid-row:5;display:grid;gap:8px;justify-items:start;pointer-events:none;width:calc(100% + 7px);margin-left:-7px;max-width:480px;justify-self:center}
#crewAsk{display:none;width:100%;padding:8px 9px 9px;border-radius:11px;background:linear-gradient(#ffffff14,#fff0 2px),#11171af0;box-shadow:0 0 0 1px #000c,0 0 0 2.500px #7fb3ea,0 8px 18px #0008}
#crewAsk.on{display:grid;gap:8px;animation:dotA .25s ease-out}
#caQ{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;align-items:center;font-weight:700;font-size:16px;line-height:1.18}#caQ .face{width:44px;height:44px;border-radius:7px}#caT b,#dotT b{font-weight:900}#caT b{color:#9fcbf7}
#caB{display:grid;grid-template-columns:repeat(var(--n,2),minmax(0,1fr));gap:7px}#caB .alt{min-height:50px;padding:7px 10px 4px;font-size:15.500px;line-height:1.06;border-radius:10px;font-weight:900}#caB kbd{left:5px;top:-7px}
#crewAsk>i{display:block;height:4px;border-radius:2px;background:#ffffff26;overflow:hidden}#caI{display:block;height:100%;background:#7fb3ea;transform-origin:0 50%}
#crewPic{display:none;width:148px;background:linear-gradient(160deg,#fffefa,#e9e5d8);color:var(--ink);padding:6px 6px 5px;border-radius:2px;box-shadow:0 1px 2px #0008,0 9px 16px #0009;transform:rotate(-2deg);font-weight:900;font-size:14.500px;line-height:1.15}
#crewPic.on{display:block;animation:drop .34s cubic-bezier(.2,1.250,.4,1)}#crewPic canvas{display:block;width:100%;aspect-ratio:16/10;margin-bottom:6px}#crewPic span{display:block;font-weight:700}#crewPic.none{transform:none;padding:9px 11px 6px}
#dot.radio{--c:#2b3f55;--tex:var(--hex);--c1:#3d5876;--c2:#213246;--line:#cfe4f8;color:#f4f8fc}#dot.radio .face{box-shadow:0 0 0 2px #cfe4f8}#dot.radio{animation:dotA .3s ease-out}#dot.radio p{padding:6px 0 4px}#dot.radio b{color:#ffd76a;font-size:inherit;white-space:normal}
.crewMono{display:grid!important;place-items:center;background:#5b6c74;color:#fff;font-weight:900;font-size:22px;padding-top:3px;width:100%;height:100%}
#hud.asking #pop{top:calc(312px + var(--st))}
#bMate{position:relative;width:46px;height:46px;border-radius:50%;filter:drop-shadow(0 4px 5px #0009);background:conic-gradient(#7fb3ea calc(var(--m,1)*360deg),#2a3338 0)}#bMate.out{background:conic-gradient(var(--yel) calc(var(--m,1)*360deg),#2a3338 0)}#bMate[hidden]{display:none}
#bMate .face{position:absolute;inset:4px;border-radius:50%}#bMate kbd{right:-5px;bottom:-5px}
#radar .rowS{display:grid;grid-template-columns:auto 1fr;gap:12px;width:100%;justify-content:center}#radar .rowS .go{padding-left:30px;padding-right:30px}#bSend{padding:9px 15px 5px;min-height:60px}#bSend[hidden]+.go{grid-column:1/3;justify-self:center}
#sendP{display:none;gap:10px;width:100%;justify-items:center}#radar.send #sendP{display:grid}#radar.send .seg,#radar.send #cells,#radar.send .rowS{display:none}
#sWho{display:flex;gap:9px;justify-content:center}#sWho button{width:58px;font-size:13px;line-height:1.1;text-align:center}#sWho .face{width:54px;height:54px;margin:2px auto 4px;box-shadow:0 0 0 2px #fff7}#sWho [aria-pressed=true] .face{box-shadow:0 0 0 3.500px var(--yel)}#sWho [disabled]{opacity:.55}#sWho small{font-size:13px}
#sTo{display:grid;gap:9px;width:100%}#sTo button{display:grid;grid-template-columns:36px 1fr auto;gap:11px;align-items:center;text-align:left;min-height:50px;padding:7px 16px 5px 9px;font-weight:700;font-size:16px;line-height:1.15}#sTo em{font-style:normal;background:var(--paper);color:var(--ink);width:34px;height:34px;display:grid;place-items:center;border-radius:6px;font-weight:900;font-size:19px;padding-top:4px}#sTo span:last-child{font-size:14.500px}#sTo [disabled]{--c:#59615f;--c1:#6b7371;--c2:#474e4c;--line:#c9cdc8}
#sHint{font-weight:700;font-size:16px;text-align:center}
#hubMates{display:grid;grid-template-columns:52px 1fr;gap:12px;align-items:center;text-align:left;background:#0c0f10d9;border-radius:12px;padding:10px 14px 9px 10px;font-weight:700;font-size:16px;line-height:1.25;box-shadow:inset 0 0 0 1px #7fb3ea80}#hubMates .face{width:52px;height:52px}#hubMates.hot{box-shadow:inset 0 0 0 2px var(--yel)}
.item.mate{grid-template-columns:58px 1fr auto;padding-left:13px}.item.mate .face{width:58px;height:58px}.item.mate[disabled] .face,#mTabs .no .face{filter:saturate(.25) brightness(.8)}
#mates,#meet{flex-direction:column;align-items:center;gap:14px;overflow-y:auto;touch-action:pan-y;background:linear-gradient(#ffffff0a,#fff0 300px),var(--leather) 0 0/96px,#181c1e}#mates>*,#meet>*{width:min(560px,100%);flex:none}
#mTabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}#mTabs button{position:relative;min-height:48px}#mTabs .face{aspect-ratio:1;max-width:84px;margin:0 auto;box-shadow:0 0 0 2px #ffffff40}#mTabs [aria-pressed=true] .face{box-shadow:0 0 0 3.500px var(--yel)}#mTabs i{position:absolute;right:0;top:-4px;width:15px;height:15px;border-radius:50%;background:var(--red);box-shadow:0 0 0 2px #181c1e}
#mCard{display:grid;gap:12px;align-content:start}#mCard .who p{font-size:16px}#mCard .said{padding-top:7px;font-weight:700;line-height:1.24}#mCard .who{align-items:start}
.mt{font-size:16px;line-height:1.36}.mt.bad{color:#ffd76a;font-weight:700}.mbar{display:grid;grid-template-columns:auto 1fr auto;gap:9px 12px;align-items:center;font-weight:700;font-size:16px;line-height:1;background:#0c0f10d9;border-radius:12px;padding:14px 15px 11px}.mbar i{display:block;height:13px;border-radius:4px;background:#000;box-shadow:inset 0 0 0 1px #ffffff40;overflow:hidden;margin-top:-3px}.mbar u{display:block;height:100%;background:linear-gradient(#ffe27a,#ffb900 60%,#d98a00)}.mbar .md u{background:linear-gradient(#fff5,#fff0),hsl(var(--h) 70% 45%)}.mbar b{font-weight:900;min-width:66px;text-align:right}
.mst{background:#0c0f10d9;border-radius:12px;padding:15px 16px 13px}.mst h3{font-size:18px;font-weight:900;margin-bottom:6px}.mst p{font-size:16px;line-height:1.42;padding:5px 0}.mst .nx{color:#b9c2be}
#meet{justify-content:safe center;gap:18px}.mw{display:grid;grid-template-columns:132px 1fr;gap:16px;align-items:end}.mw .face{width:132px;height:132px;box-shadow:0 0 0 3px var(--paper),0 6px 16px #000a}.mw h2{font-size:29px;line-height:1.04;font-weight:900}.mw p{font-size:17px;padding:4px 0 3px}
#meetT{display:grid;gap:9px;font-size:17.500px;line-height:1.38;font-weight:700}#meetT .sc{font-weight:400;color:#d5dbd7}#meetT .tone{font-weight:400;color:#ffd76a}#meetQ{font-size:18px;font-weight:900}#meetB{display:grid;gap:10px}
@media (max-width:359px){#caQ{font-size:15px}#caB .alt{font-size:14px;min-height:46px}#crewPic{width:98px;font-size:12.500px;padding:5px 5px 3px}#crewPic canvas{margin-bottom:4px}#hud.asking #pop{top:calc(290px + var(--st))}#hud .left{position:relative}#bMate{position:absolute;left:4px;bottom:calc(100% + 7px);width:46px;height:46px}#crewBox{justify-items:center}#crewBox:has(#crewPic.on) #caQ{display:none}.mw{grid-template-columns:84px 1fr;align-items:center}.mw .face{width:84px;height:84px}.mw h2{font-size:23px}#meetT{font-size:15.500px;line-height:1.3;gap:7px}#mates .bar2 h2{font-size:22px}#sTo button{font-size:15px;padding-right:11px}#sTo span:last-child{font-size:13.500px}#bSend{font-size:15px;padding:9px 10px 5px}#radar .rowS .go{padding-left:24px;padding-right:24px;font-size:18px}.item.mate{grid-template-columns:48px 1fr auto}.item.mate .face{width:48px;height:48px}}
@media (orientation:landscape){#crewBox{grid-column:3;grid-row:1/3;width:auto;margin:-7px 2px 0;max-width:none;justify-self:stretch;align-self:start;justify-items:center}#caQ{font-size:14.500px;grid-template-columns:38px 1fr}#caQ .face{width:38px;height:38px}#caB .alt{font-size:14px;min-height:46px;padding:7px 9px 4px}#crewPic{width:124px}#hud.asking #pop{top:calc(150px + var(--st))}#crewBox:has(#crewPic.on) #caQ{display:none}
#meet.on{display:grid;grid-template-columns:min(30vw,270px) minmax(0,540px);justify-content:center;align-content:safe center;gap:12px 28px}#meet>*{width:auto}.mw{grid-row:1/4;grid-template-columns:1fr;align-self:center}.mw .face{width:100%;height:auto;aspect-ratio:1}#meetT,#meetQ,#meetB{grid-column:2}#meetT{font-size:16px;gap:7px}#meetB .alt{min-height:46px}
#mates>*{width:min(860px,100%)}#hub .acts{grid-template-columns:repeat(4,1fr)}#hub .acts .go{grid-column:1/5}#mTabs{grid-template-columns:repeat(5,64px);justify-content:start}#mCard{grid-template-columns:repeat(6,1fr);gap:12px 14px}#mCard>*{grid-column:span 3}#mCard>.item{grid-column:span 2;align-self:stretch}#mCard .who,#mCard .mst,#mCard .bad{grid-column:1/7}}
@media (orientation:landscape) and (max-height:520px){#hub .acts{grid-template-columns:1.5fr repeat(4,1fr);gap:9px;padding-top:10px}#hub .acts .go{grid-column:auto;min-height:52px;font-size:18px;padding:8px 9px 4px}#hub .acts .go::before,#hub .acts .go::after{display:none}#hub .acts .alt{font-size:15px;padding:8px 9px 4px}}
@media (max-height:640px) and (orientation:portrait){#radar.send h2{display:none}#radar.send #bigBox{width:31vh}#meet{gap:11px}}
@media (orientation:landscape) and (max-width:700px){#crewBox{position:fixed;left:calc(186px + var(--sl));right:calc(206px + var(--sr));bottom:calc(12px + var(--sb));margin:0}#caB{grid-template-columns:1fr}#caQ .face{display:none}#caQ{grid-template-columns:1fr}#caB .alt{min-height:44px}}
@media (orientation:landscape) and (min-height:521px){#crewBox{grid-column:4/6;grid-row:3;width:361px;justify-self:end;margin:4px 0 0;justify-items:start}#caQ{font-size:17px;grid-template-columns:52px 1fr}#caQ .face{width:52px;height:52px}#caB .alt{font-size:16px;min-height:54px}#crewPic{width:196px;font-size:16px}#crewBox:has(#crewPic.on) #caQ{display:grid}#hud.asking #pop{top:calc(18px + var(--st))}#bMate{width:54px;height:54px}#meetT{font-size:19px;line-height:1.42;gap:11px}.mw h2{font-size:36px}#mTabs{grid-template-columns:repeat(5,84px)}}
</style>
<section id="mates" class="scr"><div class="bar2"><h2>Your crew</h2><b id="mCash"></b><button class="alt" id="matesX">Back</button></div><div id="mTabs"></div><div id="mCard"></div></section>
<section id="meet" class="scr"><div class="mw"><span id="meetF"></span><div><h2 id="meetN"></h2><p id="meetR"></p></div></div><div id="meetT"></div><h3 id="meetQ"></h3><div id="meetB"></div></section>`);
Mods.add({init(){
  document.querySelector('#hud .head').insertAdjacentHTML('beforeend','<div id="crewBox"><div id="crewAsk" role="group" aria-label="Question from your crew"><div id="caQ"><span id="caF"></span><p id="caT"></p></div><i><u id="caI"></u></i><div id="caB"></div></div><div id="crewPic"><div id="cpC"></div><div id="cpT"></div></div></div>');
  $('wheel').insertAdjacentHTML('beforeend','<button id="bMate" aria-label="Send your crew" hidden><span id="mbF"></span><kbd>E</kbd></button>');
  const go=$('bRX'),row=document.createElement('div');row.className='rowS';go.before(row);row.innerHTML='<button class="alt" id="bSend">Send crew</button>';row.append(go);row.insertAdjacentHTML('afterend','<div id="sendP"><div id="sWho"></div><p id="sHint"></p><div id="sTo"></div><button class="alt" id="sX">Never mind</button></div>');
  $('hubSay').insertAdjacentHTML('afterend','<button id="hubMates" hidden></button>');$('hubShop').insertAdjacentHTML('afterend','<button class="alt" id="hubCrewB">Your crew</button>');
  // pointerdown, because a second finger on the screen never makes a click
  const press=(el,f)=>{el.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();f(b)}});el.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail===0)f(b)})};
  press($('caB'),b=>{if(asking&&performance.now()-asking.at>300)answer(+b.dataset.i)});press($('bMate'),mateButton);
  tap('bSend',()=>openSend(true));tap('sX',()=>openSend(false));tap('bRadar',()=>openSend(false));tap('bRX',()=>openSend(false));
  $('sWho').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){who=b.dataset.w;Snd.tick2();drawSend()}});$('sTo').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&who&&send(who,+b.dataset.k)){Snd.tick2();openSend(false);closeRadar()}});
  tap('hubCrewB',()=>goMates());tap('hubMates',()=>goMates($('hubMates').dataset.w));tap('matesX',back);$('mTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=b.dataset.w;Snd.tick2();drawMates()}});$('mCard').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)doMate(b.dataset.a)});
  $('meetB').addEventListener('click',e=>{const b=e.target.closest('button');if(b)meetSay(+b.dataset.i)});setTimeout(()=>{if(window.dryline)dryline.Crew=Crew},0)},
  begin,step,tick,hud:hudStep,finish:onFinish,storm:onStorm,deliver:onDeliver,radar:onRadar,hub:onHub,shop:onShop,buy:onBuy,key:onKey});
Mods.slow={...Mods.slow,still:0};
return{live:!window.dryStop,shotTest:(id,k,n)=>shot(id,k,.95,45,gain(n,'Drone shot')),still,open:()=>CREWFOLK.map((f,i)=>[i,f.c$]).filter(([i])=>!hired(CREWFOLK[i])&&nextOne(CREWFOLK[i])),folk:id=>BY[id],demo:(id,k)=>picture({f:BY[id],k,cy:storms[k].cy},{kind:'won',q:.9,s:storms[k],n:5,hype:420,cash:45}),list,ask,answer,pay,payday,cheer,face:faceOf,upNow,pct,teamUp,get team(){return team5},hire,send,simulate,outcome,goMates,goMeet,meetSay,doMate,openSend,rec,lvl,active,LINE,ASKLIST,askSome,wage,get asking(){return asking},get out(){return out},get pics(){return pics},get said(){return said},get bank(){return bank},get busy(){return busy},tryAsk(id,w){const a=ASKLIST.find(q=>q.id===id);w=w||a.w();if(!w)return null;const t=a.t(w);return{w,t,o:a.o(w),f:a.f}}}})();
