// Run node tools/steering_test.cjs. Exercise the game's actual input handlers.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const s=fs.readFileSync(__dirname+'/../src/50_play.js','utf8');
const start=s.indexOf("  const pad=$('pad');"),end=s.indexOf('  // viewfinder: drag',start);
assert(start>=0&&end>start);
const target=()=>({addEventListener(n,f){this[n]=f}});
const pad=target(),win=target(),document=target(),inp={go:1};
let width=176;
Object.assign(pad,{getBoundingClientRect:()=>({left:20,width}),setPointerCapture(){throw Error('unsupported')},setAttribute(){}});
vm.runInNewContext(s.slice(start,end),{$:()=>pad,document,inp,padDot(){},cl:(x,a,b)=>Math.min(b,Math.max(a,x)),addEventListener:win.addEventListener.bind(win)});
const point=(x,id=2)=>({target:pad,identifier:id,pointerId:id,clientX:20+width*x,preventDefault(){}});
for(width of [92,132,176,228]){
  pad.pointerdown(point(.32));assert(inp.ana<-.5);
  win.pointermove(point(.9));assert.equal(inp.ana,1);
  win.pointerup(point(.9,1));assert.equal(inp.ana,1);
  win.pointercancel(point(.9));assert.equal(inp.ana,0);
  pad.pointerdown(point(.5));assert.equal(inp.ana,0);
  pad.touchstart({changedTouches:[point(.5)]});
  win.lostpointercapture(point(.5));
  pad.touchmove({changedTouches:[point(.1)]});assert.equal(inp.ana,-1);
  pad.touchmove({changedTouches:[point(.9,1)]});assert.equal(inp.ana,-1);
  pad.touchend({touches:[point(.1)]});assert.equal(inp.ana,-1);
  pad.touchmove({changedTouches:[point(.9)]});assert.equal(inp.ana,1);
  pad.touchcancel({touches:[point(.9,1)]});assert.equal(inp.ana,0);
  pad.touchstart({changedTouches:[point(.2)]});assert.equal(inp.ana,-1);
  document.hidden=true;document.visibilitychange();assert.equal(inp.ana,0);
  assert.equal(inp.go,1);
}
console.log('Steering checks passed at four widths');
