import {accelerate,segment} from './walk.mjs'
import {signal,prioritize,protect} from './pilot.mjs'
import assert from 'node:assert/strict'
for(let a of [0,1]){
 prioritize({i:0,j:0,a});let red=0
 for(let k=0;k<480;k++){
 const s=signal(0,0,a,k/10)
 if(!s)red++
 assert(!s||!signal(0,0,!a,k/10))
 }
 assert.equal(red,30)
}
protect({i:0,j:0});for(let a of [0,1])assert.equal(signal(0,0,a,0),0)
let v=accelerate(0,true,false,1)
assert.equal(accelerate(v,false,false,5),v);assert.equal(accelerate(v,false,true,1),0)
let s=segment(12,40,0);assert.equal(s.w,12);assert(segment(12,12,0,-1).cross);assert.equal(segment(12,12,0,1).u,68)
console.log('priority signals, walking and crossings OK')
