import {nearCircle} from './circles.mjs'
import {warp,heading} from './pilot.mjs'
const {abs,round,sin,cos,hypot}=Math
// Test a 5.2 x 2.4 m footprint in rendered space, including both ends.
export function bay(axis,road,dir,t,occupied){
 if(abs(t)>299||abs(t-round(t/160)*160)<21)return
 const horizontal=axis==='x',sign=horizontal?dir:-dir
 const point=(s,r)=>horizontal?[s,road+sign*r]:[road+sign*r,s]
 const [x,z]=point(t,8.55),[u,w]=warp(x,z)
 if(nearCircle(x,z,20))return
 if(occupied.some(b=>hypot(b.u-u,b.w-w)<6.2))return
 const y=heading(x,z,horizontal?Math.PI/2:0)
 const a=sin(y),b=-cos(y)
 // Keep road edge, travel lanes and sidewalk outside the parking envelope.
 for(let i=-22;i<=22;i+=.5){
 for(const [offset,width] of [[6.5,1.52],[4,2.95],[11.25,1.62],[-4,2.95]]){
 const [p,q]=warp(...point(t+i,offset)),dx=p-u,dz=q-w
 if(hypot(Math.max(0,abs(dx*a+dz*b)-2.6),dx*b-dz*a)<width)return
 }}
 return {x,z,u,w}
}
export function findBay(axis,road,dir,t,occupied,radius=320){
 for(let n=0;n<=radius*2;n++){
 const pos=bay(axis,road,dir,t+(n%2?1:-1)*Math.ceil(n/2),occupied)
 if(pos)return pos
 }
}
