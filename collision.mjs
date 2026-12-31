import {nearCircle} from './circles.mjs'
import {warp,heading} from './pilot.mjs'
const {abs,sin,cos,floor,hypot}=Math
// Ground projections of upright vehicle boxes. The street network has no overpasses.
export function footprint(x,z,y,bike=false){
 const [u,w]=warp(x,z),a=heading(x,z,y)
 return {x:u,z:w,c:cos(a),s:sin(a),width:bike?.65:1.15,length:bike?1.55:2.48}
}
// SAT: both local axes of both rectangles must overlap.
export function overlaps(a,b){
 const x=b.x-a.x,z=b.z-a.z
 const c=abs(a.c*b.c+a.s*b.s),s=abs(a.s*b.c-a.c*b.s)
 return abs(x*a.c+z*a.s)<a.width+c*b.width+s*b.length &&
 abs(z*a.c-x*a.s)<a.length+c*b.length+s*b.width &&
 abs(x*b.c+z*b.s)<b.width+c*a.width+s*a.length &&
 abs(z*b.c-x*b.s)<b.length+c*a.length+s*a.width
}
const key=b=>floor(b.x/10)*1024+floor(b.z/10)
export class Streets{
 cells=new Map()
 add(b){
 const k=key(b)
 if(!this.cells.has(k))this.cells.set(k,new Set())
 this.cells.get(k).add(b)
 return b
 }
 wall(x,z,u,w){
 if(nearCircle((x+u)/2,(z+w)/2,11))return
 const [a,b]=warp(x,z),[p,q]=warp(u,w),d=hypot(p-a,q-b)
 this.add({curb:true,x:(p+a)/2,z:(q+b)/2,c:(p-a)/d,s:(q-b)/d,width:d/2+.01,length:.035})
 }
 constructor(){
 // Match the four-metre mesh subdivisions of the sidewalk and perimeter.
 for(let i=-720;i<=720;i+=160)for(let j=-720;j<=720;j+=160)
 for(let t=-70;t<70;t+=4)for(const d of [-70,70]){
 this.wall(i+t,j+d,i+t+4,j+d)
 this.wall(i+d,j+t,i+d,j+t+4)
 }
 for(let t=-812;t<812;t+=4)for(const d of [-810,810]){

 this.wall(t,d,t+4,d);this.wall(d,t,d,t+4)
 }
 }
 hit(b,skip){
 const k=key(b)
 for(let i=k-1024;i<=k+1024;i+=1024)for(let j=i-1;j<=i+1;j++){
 const list=this.cells.get(j)
 if(list)for(const other of list)if(other!==skip&&!(b.pedestrian&&other.curb)&&overlaps(b,other))return other
 }
 }
 remove(b){if(b)this.cells.get(key(b))?.delete(b)}
 accept(g){
 const {x,z}=g.position,y=-g.rotation.y,old=g.bounds
 if(old&&old.px===x&&old.pz===z&&old.y===y)return true
 const b=footprint(x,z,y,g.bike)
 if(this.hit(b,old))return false
 if(old)this.cells.get(key(old)).delete(old)
 b.px=x;b.pz=z;b.y=y
 g.bounds=this.add(b)
 return true
 }
}
