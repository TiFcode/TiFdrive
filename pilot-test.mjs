import {canShift,move,hazard,signal,turnPlan,warp} from './pilot.mjs'
import assert from 'node:assert/strict'
for(const k of [-1,1]){
 assert(canShift(k*6.99/3.6));assert(!canShift(k*7/3.6))
 for(let i=0;i<4;i++){
 let y=i*Math.PI/2,x=4*Math.cos(y)-40*Math.sin(y),z=4*Math.sin(y)+40*Math.cos(y)
 for(let speed of [5,13]){
 let p={x,z,y,plan:turnPlan(x,z,y,k)}
 for(let j=0;j<600;j++)move(p,.1,speed)
 if(speed===13)assert(p.missed&&p.y===y)
 else{assert(!p.arc&&!p.plan);assert(Math.abs(p.y-y-k*Math.PI/2)<.001);assert(Math.abs(p.x*Math.cos(p.y)+p.z*Math.sin(p.y)-4)<.001)}
 }}}
for(let t=0;t<20;t+=.1)assert(signal(0,0,true,t)*signal(0,0,false,t)===0)
let p={x:4,z:40,y:0}
assert(hazard(p,16,false,[{x:4,z:22,vx:0,vz:0}],0).brake)
assert(hazard(p,20,false,[{x:-16,z:20,vx:20,vz:0}],0).reason==='TRAFIC LATERAL')
assert(hazard({x:4,z:-310,y:0},20,false,[],0).brake)
assert(hazard(p,20,false,[],12).reason==='SEMAFOR')
console.log('pilot tests passed')
import {state,drive} from './dynamics.mjs'
for(let kind of ['edge','vehicle','red']){
 const p={x:4,z:kind==='edge'?-250:60,y:0},car=kind==='vehicle'?[{x:4,z:20,vx:0,vz:0}]:[]
 let v=19,s=state(),braked=false
 for(let n=0;n<800&&v>.01;n++){
  let h=hazard(p,v,false,car,kind==='red'?12:0)
  braked||=h.brake
  v=drive(s,v,.01,false,h.brake,false,0,false)
  if(h.brake&&h.distance<.36)v=0
  move(p,v*.01,v)
 }
 console.log(kind,p.z,v)
 assert(braked&&v<=.01&&p.z>=({edge:-327,red:18,vehicle:25.8})[kind])
}
