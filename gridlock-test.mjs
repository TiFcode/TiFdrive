import assert from 'node:assert/strict'
import {cooperate,passStep} from './gridlock.mjs'
import {Streets,footprint} from './collision.mjs'
import {Vector3} from 'three'
import {move} from './pilot.mjs'
const grid=new Streets()
const arc={i:0,j:-320,y:0,side:1,r:9,s:0}
const g={axis:'z',dir:-1,position:new Vector3(4,0,-307),rotation:{y:0},bend:{x:4,z:-307,y:0,arc},idleAt:0,idleX:4,idleZ:-307}
assert(grid.accept(g))
const ghost={...g.bend,arc:{...arc}}
move(ghost,8,3)
const trap=footprint(ghost.x,ghost.z,ghost.y,true)
grid.add(trap)
cooperate([g],9,null,null,grid)
assert(!g.detour)
cooperate([g],10.1,null,null,grid)
assert(g.detour)
for(let i=0;i<1300&&g.detour;i++){passStep(g,.01);assert(grid.accept(g))}
assert(!g.detour)
assert.equal(g.axis,'x')
