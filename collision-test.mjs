import assert from 'node:assert/strict'
import {Streets,overlaps} from './collision.mjs'
const box=(x,z,a=0)=>({x,z,c:Math.cos(a),s:Math.sin(a),width:1.15,length:2.48})
const car=box(0,0)
for(const [x,z,a,hit] of [[2.29,0,0,true],[2.31,0,0,false],[0,4.95,0,true],[0,4.97,0,false],[3.6,0,Math.PI/2,true],[3.7,0,Math.PI/2,false],[3.6,1,Math.PI/4,true]]){
 const other=box(x,z,a)
 assert.equal(overlaps(car,other),hit)
 assert.equal(overlaps(other,car),hit)
}
const grid=new Streets()
const vehicle=(x,z)=>({position:{x,z},rotation:{y:0}})
const a=vehicle(4,64),b=vehicle(4,74)
assert(grid.accept(a)&&grid.accept(b))
const old=b.bounds
b.position.z=65
assert(!grid.accept(b))
assert.equal(b.bounds,old)
assert(!grid.accept(vehicle(10,64)))
