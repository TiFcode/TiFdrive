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
