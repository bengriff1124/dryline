
// ===== Pace: how often to draw, and how much detail a device can keep up with =====
// Draws at up to 60 a second (30 on the title and crew screens, and in battery saver). On "auto" it watches the real
// frame times while a chase runs and moves along LADDER in both directions, slowly, so that a warm phone can recover.
const Pace=(()=>{
  const LADDER=[[2,1.75],[2,1.45],[1,1.45],[1,1.2],[0,1.2],[0,1]];
  const PHONE=matchMedia('(pointer:coarse)').matches,top=PHONE?2:0;const raws=[];let stale=0,hz=60,n=0,lastRaf=0,lastDraw=0,i=0,win=[],wt=0,bad=0,good=0,skip=3,hold=0,ceil=0,ceilT=0,trial=null,stable=0,mode='';
  const guess=()=>{let s='';try{const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');s=x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):''}catch(e){}
    if(/Adreno[^0-9]*[78]\d\d|NVIDIA|GeForce|Radeon RX|Apple M\d/i.test(s))return 0;if(/Adreno[^0-9]*[3-6]\d\d|Mali-(G5|G6|T|4)|PowerVR|SwiftShader/i.test(s))return 3;return 1};
  const apply=q=>{i=Math.max(0,Math.min(LADDER.length-1,q));const[t,d]=LADDER[i];K.dpr=d;Post.lock=true;if(Q.tier!==t)setTier(t);Post.lock=false;resize();skip=3;win=[];wt=0;bad=good=0;stable=0};
  function judge(ms){ // ms between two drawn frames
    if(skip>0){skip-=ms/1000;return}win.push(ms);wt+=ms;stable+=ms/1000;if(ceilT>0)ceilT-=ms/1000;if(hold>0)hold-=ms/1000;if(wt<2000)return;
    const T0=1000/hz*div(),late=win.filter(v=>v>T0*1.35).length/win.length,med=win.slice().sort((a,b)=>a-b)[win.length>>1];win=[];wt=0;
    if(trial&&trial.t==='down'){const was=trial.med;trial=null;if(med>was*.92&&med>T0*1.35){hold=60;apply(i-1);return}} // less detail did not help, so the browser is the limit: take the detail back
    if(trial&&trial.t==='up'){if(late>.3){ceil=i;ceilT=300;trial=null;apply(i+1);return}if(--trial.n<0)trial=null}
    bad=late>.3?bad+1:0;good=late<.03?good+1:0;
    if(bad>=2&&i<LADDER.length-1&&hold<=0){trial={t:'down',med};apply(i+1)}
    else if(good>=15&&i>top&&!Boot.fall&&!(ceilT>0&&i-1<=ceil)){trial={t:'up',n:10};apply(i-1)}
    else if(stable>60&&SAVE.q2!==i){SAVE.q2=i;save()}}
  const div=()=>Math.max(1,Math.floor(hz/((SAVE.gfx==='light'||G.mode==='title'||G.mode==='crew')?29:59)));
  return{LADDER,get i(){return i},get hz(){return hz},judge,div,
    start(){apply(Boot.fall?LADDER.length-1:PHONE?Math.max(top,3,SAVE.q2??3):SAVE.q2??guess())}, // phones begin light and earn detail: a heavy first minute can make them drop the 3D picture
    fell(){hold=0;ceil=i;ceilT=1e9;apply(LADDER.length-1)},pin(t,d){K.dpr=d;Post.lock=true;if(Q.tier!==t)setTier(t);Post.lock=false;resize()},
    // called on every screen refresh: false means leave this one out, otherwise the time since the last drawn frame in ms
    tick(t){const r=t-lastRaf;lastRaf=t;if(r>3&&r<60){raws.push(r);if(raws.length>=90){raws.sort((a,b)=>a-b);const h=1000/raws[18];raws.length=0;if(Math.abs(h-hz)>hz*.08)hz=h}}
      if(++n<div())return false;n=0;if(innerWidth<40||innerHeight<40)return false;if(W!==innerWidth||H!==innerHeight){if(++stale>12){stale=0;resize()}}else stale=0;const d=lastDraw?t-lastDraw:16;lastDraw=t;if(G.mode!==mode){mode=G.mode;skip=Math.max(skip,1);win=[];wt=0}
      if((SAVE.gfx||'auto')==='auto'&&d<250&&(mode==='drive'||mode==='cam'||mode==='fly'))judge(d);return d}}})();
// after the graphics chip drops everything (a call, too many tabs), rebuild what was drawn once and kept
if(R)$('view').addEventListener('webglcontextrestored',()=>setTimeout(()=>{Boot.lost=0;if((SAVE.gfx||'auto')!=='auto')SAVE.gfx='auto';Pace.fell();Vol.reset();Trees.snap();Env.reset();Shade.far.stale=true;Post.size();rT=0},0));
window.Pace_i=()=>`level ${Pace.i}, ${Math.round(Pace.hz)} Hz${window.dryVersion?', version '+window.dryVersion:''}`;
