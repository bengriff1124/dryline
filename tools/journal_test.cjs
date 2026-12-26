const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../src/49_journal.js','utf8');
const hooks={},G={shots:[{}, {wasClip:1}],hype:1250},P0={vx:3,vz:4,air:0,road:{onAny:true,gravel:true},hail:.4};
function el(){return {style:{},children:[],append(...items){this.children.push(...items);this.firstElementChild=this.children[0]},after(...items){this.append(...items)},replaceChildren(){this.children=[]}}}
const end=el(),ctx={G,P0,SAVE:{},DAYS:[{name:'Test day'}],K:{rain:.4},KM:()=>false,Mods:{add:m=>Object.assign(hooks,m)},document:{createElement:el},$:()=>end};
vm.runInNewContext(source,ctx);
hooks.init();
hooks.begin(0);hooks.step(60);hooks.step(0);P0.air=1;hooks.step(3);hooks.finish();hooks.ended();
const a=ctx.SAVE.chaseLog[0];
assert.deepEqual([a.meters,a.gravel,a.rain,a.hail,a.elapsed,a.photos,a.clips],[300,300,63,63,63,1,1]);
assert.match(end.firstElementChild.firstElementChild.textContent,/1:03/);
hooks.finish();assert.equal(ctx.SAVE.chaseLog.length,1);
const original=ctx.SAVE;ctx.SAVE={chaseLog:[{},null]};
for(let i=0;i<7;i++){G.hype=i;hooks.begin(0);hooks.step(1);hooks.finish();hooks.ended()}
assert.equal(ctx.SAVE.chaseLog.length,5);assert.equal(ctx.SAVE.chaseLog[4].hype,2);
assert.equal(original.chaseLog.length,1);
console.log('Journal timing, mileage, profile isolation, history cap and rendering passed');
