import {nodes,road} from './ring.mjs'
import assert from 'node:assert/strict'
for(const n of nodes)for(const deg of [30,45,60,120,135,150,210,225,240,300,315,330]){
 const a=deg*Math.PI/180
 assert(road(n.x+(n.r+7.4)*Math.cos(a),n.z+(n.r+7.4)*Math.sin(a)),'visible asphalt rejected')
}
import {followEdge} from './ring.mjs'
let count=0
for(const n of nodes)for(let k=0;k<360;k+=5)for(const dir of [-1,1]){
 const t=k*Math.PI/180,c=Math.cos(t),s=Math.sin(t),x=n.x+(n.r+8)*c,z=n.z+(n.r+8)*s
 const p={x:x-dir*s*.04,z:z+dir*c*.04}
 assert(followEdge(p,x,z)&&Math.hypot(p.x-x,p.z-z)>.039)
 assert(!road(n.x,n.z))
 count++
}
console.log(count,'rim moves OK')
