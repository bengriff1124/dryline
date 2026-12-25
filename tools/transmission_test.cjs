const assert=require('node:assert/strict'),src=require('fs').readFileSync(__dirname+'/../src/40_game.js','utf8')
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,angd=(a,b)=>b-a,crew=()=>({turn:1.2,v:50,off:.7,grip:10,ac:9}),G={mode:'drive'},inp={l:0,r:0,ana:0,go:1,drift:0},P0={},route={},storms=[],Roads={yaw:()=>0,ahead:()=>null,slope:()=>0,heading:()=>0,exit:()=>false},S=420,Snd={tick2(){}},Career={on:false},SAVE={},Touch={buzz(){},resetCruise(){G.cruise=0},cruise(v){G.cruise=v}},pop=()=>{},roadAt=(x,z,yaw)=>({onAny:true,d:x,lat:x,hw:9,a:0,e:yaw,ax:'z',k:0})
eval(src.slice(src.indexOf('const gripOf'),src.indexOf('// tornado inflow'))+'k.sp=f;k.slip=l;k.x+=k.vx*dt;k.z+=k.vz*dt;}\n'+src.slice(src.indexOf('function brakeDown'),src.indexOf('function toRoad'))+`
for(SAVE.advancedDrive of [0,1])for(const hz of [30,60,120]){
 Object.assign(P0,{x:4,z:0,yaw:0,air:0,steer:0,sp:0,vx:0,vz:0,slip:0,drift:0,hold:0,calm:0,assist:1,park:0,reverse:0})
 const run=t=>{for(let i=0;i<t*hz;i++)stepCar(1/hz)}
 inp.go=1;run(3);assert(P0.sp>15&&Math.abs(P0.x)<9)
 inp.go=0;G.cruise=1
 assert(shiftRange('R'));assert(shiftRange('P'));assert.equal(driveRange(),'D')
 assert.equal(shiftRange('N'),'');assert(!G.cruise)
 const v=P0.sp;inp.go=1;run(.3);assert(P0.sp>0&&P0.sp<v)
 inp.go=0;brakeDown();run(3);assert(Math.abs(P0.sp)<1e-6)
 assert.equal(shiftRange('P'),'');inp.drift=0;inp.go=1;run(1)
 assert(Math.abs(P0.sp)<1e-6);assert(shiftRange('R'));inp.go=0;assert(shiftRange('D'))
 brakeDown();assert.equal(shiftRange('R'),'');inp.drift=0
 inp.go=1;run(2);assert(Math.abs(P0.sp+9)<.01)
 inp.r=1;let a=P0.yaw;run(.25);assert(P0.yaw<a);inp.r=0
 inp.go=0;assert(shiftRange('D'));brakeDown();run(2)
 assert.equal(shiftRange('D'),'');inp.drift=0
 if(advancedDrive()){
   inp.go=1;run(3);inp.r=1;brakeDown();run(.2);assert(!P0.drift&&P0.braking)
   inp.drift=0;inp.hand=1;run(.2);assert(P0.drift>0&&!P0.assist)
   inp.r=inp.hand=0
 }
 console.log(hz,advancedDrive()?'Advanced':'Beginner','passed')
}`)
