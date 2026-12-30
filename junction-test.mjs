import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Streets} from './collision.mjs'
import {cooperate,passStep} from './gridlock.mjs'
const grid=new Streets()
function car(idNo,x,z,y){
 const g={idNo,axis:Math.abs(Math.sin(y))>.7?'x':'z',dir:Math.sign(Math.sin(y)||-Math.cos(y)),rotation:{y:-y},position:new Vector3(x,0,z),v:0}
 assert(grid.accept(g))
 return g
}
const first=car(1,0,4,Math.PI/2),queue=[first,car(2,-7,4,Math.PI/2),car(3,4,-3,0),car(4,4,11,0)]
for(let i=0;i<=40;i++){
 queue[1].position.x=-7-Math.sin(i*.4)
 assert(grid.accept(queue[1]))
 cooperate(queue,i/4,null,null,grid)
}
assert(first.detour)
for(let i=0;first.detour&&i<1200;i++){passStep(first,.01);assert(grid.accept(first))}
assert(first.position.x>14)
console.log('clear',first.position.x)
