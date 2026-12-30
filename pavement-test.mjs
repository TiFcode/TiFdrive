import {patrol} from './pavement.mjs'
import {warp} from './pilot.mjs'
import assert from 'node:assert/strict'
let n=0,hits=0,maxStep=0
for(let cx=-240;cx<=240;cx+=160)for(let cz=-240;cz<=240;cz+=160)
for(let vel of [-1,1]){
 const b={cx,cz,vel}
 let prev
 for(let s=0;s<=544;s+=.25){
 b.s=s
 const q=s%136-68,k=Math.floor(s/136)%4
 const x=cx+[q,68,-q,-68][k],z=cz+[-68,q,68,-q][k]
 const [a,c]=patrol(b,x,z,.05),[u,w]=warp(a,c)
 if(prev)maxStep=Math.max(maxStep,Math.hypot(u-prev[0],w-prev[1]))
 prev=[u,w]
 for(let offset=-4;offset<=4;offset+=.25){
 const g=(s+offset+544)%544,j=Math.floor(g/136),v=g%136-68
 const [px,pz]=warp(cx+[v,68,-v,-68][j],cz+[-68,v,68,-v][j])
 n++;if(Math.max(Math.abs(px-u),Math.abs(pz-w))<.88)hits++
 }
 }}
console.log({n,hits,maxStep})
assert(hits===0&&maxStep<.5)
