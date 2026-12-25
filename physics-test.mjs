import {drive,state,suspension} from './dynamics.mjs'
import assert from 'node:assert/strict'
for(let c of [false,true]){
 let s=state(),v=0,i=0
 while(v<100/3.6&&i++<4000)v=drive(s,v,.01,1,0,0,0,c)
 assert(c?i>1200:Math.abs(i-520)<6)
 let before=v
 for(let j=0;j<600;j++)v=drive(s,v,.01,0,0,0,0,c)
 assert.equal(before,v)
 let distance=0
 for(let j=0;j<500;j++){v=drive(s,v,.01,0,1,0,0,c);distance+=v*.01}
 assert.equal(v,0)
 console.log(c?'Chill':'Standard',i/100,'s to 100 km/h;',distance.toFixed(1),'m braking')
}
let s=state(),peak=0
for(let i=0;i<800;i++){suspension(s,4,i*.1,0,10,.01);peak=Math.max(peak,Math.abs(s.y))}
assert(peak>.005&&peak<.1);console.log('Suspension travel peak (m)',peak)
