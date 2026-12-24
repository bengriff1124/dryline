
// ===== The crew and the host: drawn portraits =====
const star=f=>`<svg viewBox="0 0 24 24"><path d="m12 2 3 6.6 7.200.8-5.400 4.800 1.600 7.100L12 17.600l-6.400 3.700 1.600-7.100L1.800 9.400 9 8.600z" fill="${f?'#ffcf1a':'#0000'}" stroke="${f?'#121a18':'#8a938f'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const stars=(n,of=5)=>[...Array(of)].map((_,i)=>star(i<n)).join('');
const face=o=>`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${o.bg}"/>${o.back||''}
<path d="M12 104c2-20 16-27 38-27s36 7 38 27z" fill="${o.shirt}"/><path d="M41 62h18v15c0 6-18 6-18 0z" fill="${o.sk2}"/>
<ellipse cx="50" cy="45" rx="20" ry="24" fill="${o.sk}"/><path d="M50 21c11 0 20 10 20 24s-9 24-20 24c9-4 12-13 12-24s-3-20-12-24z" fill="${o.sk2}" opacity=".55"/>
<ellipse cx="30" cy="47" rx="3.500" ry="5" fill="${o.sk}"/><ellipse cx="70" cy="47" rx="3.500" ry="5" fill="${o.sk2}"/>
<path d="M50 46l-3 8h5" fill="none" stroke="${o.ln}" stroke-width="1.800" stroke-linecap="round"/>
<ellipse cx="42" cy="44" rx="2.300" ry="2.900" fill="#1a1715"/><ellipse cx="58" cy="44" rx="2.300" ry="2.900" fill="#1a1715"/>
<path d="M37 37.500q5-3 9 0M54 37.500q5-3 9 0" fill="none" stroke="${o.brow}" stroke-width="2.600" stroke-linecap="round"/>
${o.front||''}<path d="${o.mouth||'M42 59q8 6 16 0'}" fill="${o.mf||'none'}" stroke="${o.lip||o.ln}" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>${o.over||''}</svg>`;
const DOT=face({bg:'#1a8c93',sk:'#e9b999',sk2:'#d39c7b',ln:'#9a5f45',brow:'#b9b4ad',shirt:'#d42a1e',lip:'#b3203a',mouth:'M40 57q10 11 20 0z',mf:'#fff',
  back:'<path d="M50 12c-22 0-29 17-28 36 0 9-2 15-4 19 8 3 15 2 20-1h24c5 3 12 4 20 1-2-4-4-10-4-19 1-19-6-36-28-36z" fill="#dfe3e4"/>',
  front:'<path d="M29 44c0-15 8-22 17-21 8 0 17 3 25 17-2-15-9-24-21-24-13 0-22 11-21 28z" fill="#eef1f1"/><circle cx="41" cy="45" r="8.500" fill="#ffffff30" stroke="#ffcf1a" stroke-width="3"/><circle cx="59" cy="45" r="8.500" fill="#ffffff30" stroke="#ffcf1a" stroke-width="3"/><path d="M49 44h2" stroke="#ffcf1a" stroke-width="3"/>',
  over:'<path d="M24 46C22 6 78 6 76 46" fill="none" stroke="#1b2422" stroke-width="4"/><rect x="19" y="40" width="9" height="16" rx="4" fill="#1b2422"/><rect x="72" y="40" width="9" height="16" rx="4" fill="#1b2422"/><path d="M23 55c0 10 7 13 15 12" fill="none" stroke="#1b2422" stroke-width="2.500"/><circle cx="39" cy="67" r="3" fill="#1b2422"/><path d="M36 78l14 14 14-14" fill="none" stroke="#fff" stroke-width="3"/>'});
const CREW=[
 {id:'mudcat',name:'Gus Tanaka',rig:'Mudcat',perk:'Best on dirt, and keeps moving in the fields.',v:62,ac:17,turn:1.24,grip:5.4,off:.56,arm:.25,lens:1,st:[.7,.65,.5,.5],
  hi:'Dirt road’s faster. Trust me.',pic:face({bg:'#c9803a',sk:'#dba878',sk2:'#c08a5c',ln:'#85552f',brow:'#3b332d',shirt:'#4b6b3f',mouth:'M43 60q7 3 14-1',
   back:'<path d="M29 48c-3-18 3-30 21-30s24 12 21 30z" fill="#4a4440"/>',front:'<path d="M30 49c1 16 9 22 20 22s19-6 20-22c-3 7-8 7-20 7s-17 0-20-7z" fill="#6d655f" opacity=".75"/>',
   over:'<path d="M28 34c0-16 9-23 22-23s22 7 22 23c-14-5-30-5-44 0z" fill="#ffcf1a"/><path d="M25 36c14-9 36-9 50 0 3 2 1 5-2 4-14-5-32-5-46 0-3 1-5-2-2-4z" fill="#d6a400"/><path d="M43 27l7-9 7 9z" fill="#121a18"/>'})},
 {id:'hopper',name:'Mika Sandoval',rig:'Hopper',perk:'Fastest rig on the road, and drifts fill boost quicker.',v:74,ac:21,turn:1.42,grip:4.6,off:.33,arm:.05,lens:1,st:[1,.95,.2,.5],
  hi:'Blink and we’re there.',pic:face({bg:'#2b4f73',sk:'#c98d62',sk2:'#ad7148',ln:'#743f22',brow:'#1d1614',shirt:'#e2401f',lip:'#8b2f2a',
   back:'<path d="M50 14c-20 0-27 14-26 32 0 8-1 13-3 16l14 2h30l14-2c-2-3-3-8-3-16 1-18-6-32-26-32z" fill="#201815"/>',
   front:'<path d="M29 45c-1-16 8-25 21-25s22 9 21 25c-4-7-7-11-10-13-9 3-24 3-32 13z" fill="#201815"/><path d="M61 24c7 5 10 13 10 24l5 14c3-18 0-34-15-38z" fill="#1a8c93"/>',
   over:'<path d="M29 33c12-7 30-7 42 0v-5c-12-7-30-7-42 0z" fill="#f8f6ee"/><path d="M34 27q7-6 14-2 2 2 4 0 7-4 14 2-1 8-8 7-5 0-7-5h-2q-2 5-7 5-7 1-8-7z" fill="#121a18"/>'})},
 {id:'skillet',name:'Big Lon Fitch',rig:'Skillet',perk:'Hail bounces off. Can park closest of anyone.',v:55,ac:13,turn:1.08,grip:6.2,off:.47,arm:.8,lens:1,st:[.45,.45,1,.5],
  hi:'She’s slow. She’s also bulletproof. Mostly.',pic:face({bg:'#6b7a56',sk:'#eebf9f',sk2:'#d79f7d',ln:'#a5613f',brow:'#8c4420',shirt:'#3b4448',mouth:'M42 60q8 5 16 0',lip:'#7c2c1a',
   back:'<path d="M26 104c0-20 6-30 24-30s24 10 24 30z" fill="#2e3639"/>',front:'<path d="M29 46c-1 24 6 39 21 39s22-15 21-39c-3 9-8 9-13 8-5-2-11-2-16 0-5 1-10 1-13-8z" fill="#b0562a"/><path d="M36 60c3 12 8 19 14 20-7 0-14-6-14-20z" fill="#8c4420"/><path d="M34 27q8-7 17-6" fill="none" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>',
   over:'<path d="M27 43C25 10 75 10 73 43" fill="none" stroke="#c23a22" stroke-width="4"/><rect x="22" y="38" width="10" height="17" rx="4.500" fill="#c23a22"/><rect x="68" y="38" width="10" height="17" rx="4.500" fill="#93291a"/>'})},
 {id:'kingfisher',name:'Priya Rao',rig:'Kingfisher',perk:'Long lens and big radar. Every shot earns 25% more.',v:60,ac:16,turn:1.2,grip:5.6,off:.37,arm:.3,lens:1.25,st:[.62,.6,.45,1],
  hi:'Radar’s up. Let’s not guess.',pic:face({bg:'#e0a21b',sk:'#a86f48',sk2:'#8b5633',ln:'#5b321a',brow:'#17110f',shirt:'#1a8c93',lip:'#7a2430',
   back:'<path d="M50 14c-19 0-27 13-26 31 0 9 1 15 4 20h44c3-5 4-11 4-20 1-18-7-31-26-31z" fill="#17110f"/><path d="M68 60c9 5 11 15 8 26l3 14-10-2c1-12-2-22-6-32z" fill="#17110f"/>',
   front:'<path d="M29 46c0-16 7-25 20-26-3 8-11 14-20 26zM71 46c0-16-8-25-22-26 4 8 13 14 22 26z" fill="#17110f"/>',
   over:'<rect x="29" y="19" width="42" height="14" rx="6" fill="#121a18"/><rect x="32" y="21.500" width="17" height="9" rx="4" fill="#8fd6db"/><rect x="51" y="21.500" width="17" height="9" rx="4" fill="#8fd6db"/><path d="M29 26l-5 3M71 26l5 3" stroke="#121a18" stroke-width="4"/><path d="M36 79l14 11 14-11" fill="none" stroke="#fff" stroke-width="3"/>'})}
];
const LINES={
 start:['You’re live with Dot Pruitt. Go find me some weather.','Cameras are rolling. Chase what the radar shows you.','Hello from the barn studio. Let’s go get it.'],
 spawn:[s=>`Rotation is tightening on ${s.id}. Get somebody over there.`,s=>`${s.id} has a lowering. Point the rig at it.`],
 down:[s=>`Tornado on the ground with ${s.id}. First shot pays extra.`,s=>`${s.id} just touched down. I need it on air.`],
 lift:[s=>`${s.id} lifted. Check the radar for the next one.`],
 s5:['Stop the show. That is the shot of the day.','I’m putting that one on the studio wall.','My phones just lit up like a switchboard.'],
 s4:['Now that’s how you frame a storm.','Beautiful work. Leaving it up on screen.','That’ll do very nicely.'],
 s3:['Good one. Running it now.','Solid shot. Closer pays better.','On air. Zoom until it fills the frame.'],
 s2:['I’ll take it, but fill the frame next time.','It’s a storm, all right. Way over there.'],
 s1:['Honey, that’s mostly field.','I’m squinting. Get closer or zoom in.'],
 none:['That’s a lovely picture of no storm.','Did the lens cap fall on?'],
 again:['Seen that angle. Bring me a new one.','Same storm, same spot. Move around on it.'],
 toss:['You are not supposed to be in it. You okay?'],hail:['Hail core. Mind the glass.'],tow:['Rig’s cooked. Tow truck’s coming. We lose some daylight.'],
 late:['One minute of light left. Make it count.'],fix:['Patched up and topped off.']
};
const RANKS=[[0,'Weekend spotter'],[6000,'Regular on the show'],[18000,'Lead chaser'],[42000,'Dot’s first call'],[90000,'Storm legend']];
const rankOf=h=>RANKS.filter(r=>h>=r[0]).pop()[1];
// what Dot asks for, one at a time
const ASKS=[
 {k:'tor',t:'Get me a tornado, ground to cloud',b:500},{k:'wide',t:'Wide shot of a whole storm from far away',b:350},{k:'bolt',t:'Catch lightning in the frame',b:450},
 {k:'mark',t:'Tornado with a barn, silo or turbine in the shot',b:700},{k:'close',t:'Tornado from under half a mile',b:700},{k:'hail',t:'Take a photo inside the hail core',b:450},{k:'wall',t:'Storm base before the tornado drops',b:400}
];
