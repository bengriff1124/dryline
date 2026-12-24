// ===== The crew and the host =====
// Portraits are modelled and painted offline (tools/art/faces.py) and arrive in data/data_faces.js. Everyone is invented.
const face=k=>{const f=window.FACES&&window.FACES[k];return`<span class="face">${f?`<img src="${f}" alt="" draggable="false">`:'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 18a20 22 0 0 1 0 46 20 22 0 0 1 0-46M12 104c2-24 16-32 38-32s36 8 38 32z" fill="#c9b79c"/></svg>'}</span>`};
// a struck metal star: ten facets lit from the upper left; an unearned one is just the stamped outline
const star=(()=>{const P=[...Array(10)].map((_,i)=>{const a=(i*36-90)/57.2958,r=i%2?4.6:11;return[12+Math.cos(a)*r,12.6+Math.sin(a)*r]}),pt=p=>p[0].toFixed(1)+' '+p[1].toFixed(1);
  const F=P.map((p,i)=>{const q=P[(i+1)%10],n=Math.atan2(p[1]+q[1]-25.2,p[0]+q[0]-24)+(i%2?.55:-.55),l=.5-.5*Math.cos(n-.82);return['M12 12.6 '+pt(p)+' '+pt(q)+'z',l]}),O='M'+P.map(pt).join(' ')+'z';
  const tone=(l,a,b)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*l)).join()+')';
  const on=`<svg viewBox="0 0 24 24"><path d="${O}" fill="#6b4300" stroke="#3a2400" stroke-width="1.8" stroke-linejoin="round"/>${F.map(f=>`<path d="${f[0]}" fill="${tone(f[1],[196,112,0],[255,232,128])}"/>`).join('')}</svg>`;
  const off=`<svg viewBox="0 0 24 24"><path d="${O}" fill="#0000004d" stroke="#8f9a95" stroke-width="1.500" stroke-linejoin="round"/></svg>`;return f=>f?on:off})();
const stars=(n,of=5)=>[...Array(of)].map((_,i)=>star(i<n)).join('');
const DOT=face('dot');
const CREW=[
 {id:'mudcat',name:'Gus Tanaka',rig:'Mudcat',perk:'Best on dirt, and keeps moving in the fields.',v:62,ac:17,turn:1.24,grip:5.4,off:.56,arm:.25,lens:1,st:[.7,.65,.5,.5],
  hi:'Dirt road’s faster. Trust me.',pic:face('gus')},
 {id:'hopper',name:'Mika Sandoval',rig:'Hopper',perk:'Fastest rig on the road, and quickest through corners.',v:74,ac:21,turn:1.42,grip:4.6,off:.33,arm:.05,lens:1,st:[1,.95,.2,.5],
  hi:'Blink and we’re there.',pic:face('mika')},
 {id:'skillet',name:'Big Lon Fitch',rig:'Skillet',perk:'Hail bounces off. Can park closest of anyone.',v:55,ac:13,turn:1.08,grip:6.2,off:.47,arm:.8,lens:1,st:[.45,.45,1,.5],
  hi:'She’s slow. She’s also bulletproof. Mostly.',pic:face('lon')},
 {id:'kingfisher',name:'Priya Rao',rig:'Kingfisher',perk:'Long lens and big radar. Every shot earns 25% more.',v:60,ac:16,turn:1.2,grip:5.6,off:.37,arm:.3,lens:1.25,st:[.62,.6,.45,1],
  hi:'Radar’s up. Let’s not guess.',pic:face('priya')}
];
const LINES={
 start:['You’re live with Dot Pruitt. Go find me some weather.','Cameras are rolling. Chase what the radar shows you.','Hello from the barn studio. Let’s go get it.'],
 spawn:[s=>`Rotation is tightening on ${s.id}. Get somebody over there.`,s=>`Storm ${s.id} has a low, dark cloud under it. That is a wall cloud. Point the rig at it.`],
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
