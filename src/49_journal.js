
// Last five completed outings travel with the player's existing backup.
const ChaseJournal=(()=>{
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const miles=m=>KM()?(m/1000).toFixed(1)+' km':(m/1609.344).toFixed(1)+' mi';
  let trip=null,log,body;
  function begin(day){
    trip={day,n:DAYS[day].name,meters:0,gravel:0,rain:0,hail:0,elapsed:0};
    if(log)log.open=false;
  }
  function step(dt){
    if(!trip||G.went===0||dt<=0)return;
    if(P0.air<=0){
      const distance=Math.hypot(P0.vx,P0.vz)*dt;
      trip.meters+=distance;
      if(P0.road?.onAny&&P0.road.gravel)trip.gravel+=distance;
    }
    if(K.rain>.2)trip.rain+=dt;
    if(P0.hail>.1)trip.hail+=dt;
    trip.elapsed+=dt;
  }
  const valid=r=>r&&Number.isInteger(r.day)&&DAYS[r.day]&&
    ['meters','gravel','rain','hail','elapsed','hype','photos','clips'].every(k=>Number.isFinite(r[k])&&r[k]>=0);
  function finish(){
    if(!trip)return;
    const clips=G.shots.filter(s=>s.f||s.wasClip).length;
    const entry={...trip,hype:Math.round(G.hype),clips,photos:G.shots.length-clips};
    trip=null;
    const old=Array.isArray(SAVE.chaseLog)?SAVE.chaseLog.filter(valid):[];
    SAVE.chaseLog=[entry,...old.slice(0,4)];
  }
  function init(){
    log=document.createElement('details');
    log.id='chaseLog';
    const summary=document.createElement('summary');
    summary.style.cssText='cursor:pointer;font-weight:700;padding:14px 0 12px;touch-action:manipulation';
    body=document.createElement('div');
    log.append(summary,body);
    $('bCrew').after(log); // below the buttons, so that it never pushes Next day off a small screen
  }
  function ended(){
    if(!log)return;
    const entries=SAVE.chaseLog||[];
    log.hidden=!entries.length;
    if(log.hidden)return;
    log.firstElementChild.textContent='Chase log · '+miles(entries[0].meters)+' · '+clock(entries[0].elapsed);
    body.replaceChildren();
    entries.forEach((r,i)=>{
      const row=document.createElement('div'),title=document.createElement('strong');
      row.style.cssText='padding:8px 0;line-height:1.5;font-weight:500;text-align:left';
      title.textContent=(i?'':'Latest · ')+(typeof r.n==='string'?r.n:DAYS[r.day].name);
      const stats=[miles(r.meters),clock(r.elapsed),r.hype.toLocaleString('en-US')+' hype'];
      if(r.photos)stats.push(r.photos+(r.photos===1?' photo':' photos'));
      if(r.clips)stats.push(r.clips+(r.clips===1?' clip':' clips'));
      if(r.gravel>=81)stats.push(miles(r.gravel)+' gravel');
      if(r.rain>=1)stats.push(clock(r.rain)+' in rain');
      if(r.hail>=1)stats.push(clock(r.hail)+' in hail');
      row.append(title,document.createElement('br'),stats.join(' · '));body.append(row);
    });
  }
  Mods.add({init,begin,step,finish,ended});
  return {clock};
})();
