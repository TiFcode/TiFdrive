import {sample} from './ring.mjs'
import {footprint} from './collision.mjs'
// Give circulating vehicles a clear corridor before committing to a merge.
// A car past the yield line must finish merging, not stop across the lane.
export function circleSpeed(path,g,cars,grid){
 const {a,s}=path
 if(s<6){
 const entry=path.pts[0],x=entry.x-a.x,z=entry.z-a.z
 for(const o of cars){
 if(o===g||o.curb)continue
 const u=o.position.x-a.x,w=o.position.z-a.z,r=Math.hypot(u,w)
 if(Math.abs(r-a.r)>6.5)continue
 const behind=Math.atan2(x*w-z*u,x*u+z*w)*a.r
 if(behind> -11&&behind<Math.max(19,Math.abs(o.v)*2.65))return 0
 }
 }
 // Look around the curve rather than along the original approach axis.
 for(let d=1;d<=10;d+=1){
 const p=sample(path,s+d),box=footprint(p.x,p.z,p.y,g.bike)
 box.width+=.12;box.length+=.3
 if(grid.hit(box,g.bounds))return Math.sqrt(9*Math.max(0,d-2))
 }
 return 8
}
// Look ahead far enough to change lanes before stopping at a queue.
export function passInCircle(path,g,grid){
 const {a,s,lock}=path
 if(path.bypass||s<25||lock-s<42)return path
 const blocked=p=>grid.hit(footprint(p.x,p.z,p.y,g.bike),g.bounds)
 let d=1
 while(d<=20&&!blocked(sample(path,s+d)))d++
 if(d<9||d>20)return path
 for(const sign of [1,-1]){
 const pts=path.pts.map(p=>{
 const forward=p.s-s
 if(forward<=0||forward>=40)return p
 const u=Math.min(1,forward/10,(40-forward)/12),r=Math.hypot(p.x-a.x,p.z-a.z)
 const offset=sign*4.25*u*u*(3-2*u)/r
 return {...p,x:p.x+(p.x-a.x)*offset,z:p.z+(p.z-a.z)*offset}
 })
 const candidate={...path,pts,bypass:true}
 let ok=true
 for(let k=0;k<=40;k+=.4){
 const p=sample(candidate,s+k)
 if(Math.abs(Math.hypot(p.x-a.x,p.z-a.z)-a.r)>4.65||blocked(p)){ok=false;break}
 }
 if(ok)return candidate
 }
 return path
}

// Queue before the zebra, not between the crossing and the circular lanes.
// Wait for the whole entry corridor, including space for the rear bumper.
export function entryOpen(n,g,cars,grid){
 const {x,z}=g.position,dx=Math.sin(-g.rotation.y),dz=-Math.cos(g.rotation.y)
 const along=(n.x-x)*dx+(n.z-z)*dz
 if(along<n.r+20||along>n.r+22)return true
 for(const o of cars){
 if(o===g||o.curb)continue
 const a=o.position.x-n.x,b=o.position.z-n.z
 if(Math.abs(Math.hypot(a,b)-n.r)>6.6)continue
 const behind=Math.atan2(dz*a-dx*b,-dx*a-dz*b)*n.r
 if(behind> -11&&behind<Math.max(20,Math.abs(o.v)*3.2))return false
 }
 for(let d=1;d<=14;d+=.65){
 const box=footprint(x+d*dx,z+d*dz,-g.rotation.y,g.bike)
 if(grid.hit(box,g.bounds))return false
 }
 return true
}
