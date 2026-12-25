import {warp,move,approach} from './pilot.mjs'
const {abs,sin,cos,round,min,max,hypot,sqrt,PI}=Math
export function plan(x,z,y,side,back){
 const f=y+(back?PI:0),a=round(sin(f)),b=-round(cos(f))
 const s=x*a+z*b,k=Math.ceil((s-10.00001)/160)*160
 const i=a?k*a:round(x/160)*160,j=b?k*b:round(z/160)*160
 if(max(abs(i),abs(j),abs(i-side*b*160),abs(j+side*a*160))>320)return null
 return {i,j,side,y:f,offset:back?-4:4,r:13-side*(back?-4:4),limit:Infinity,late:k-s<13}
}
export const remaining=(p,q)=>(q.i-p.x)*sin(q.y)-(q.j-p.z)*cos(q.y)-13
export function advance(p,ds,back){
 if(!back)return move(p,ds,0)
 p.y+=PI;move(p,-ds,0);p.y-=PI
}
// Three-point curvature in the rendered (warped) street, with a braking envelope.
export function ceiling(p,back,speed){
 const g={...p,arc:p.arc&&{...p.arc}},step=2
 let limit=60,dist=0,a=warp(g.x,g.z),b
 for(let n=0;n<min(100,12+speed*speed/9);n++){
 advance(g,back?-step:step,back)
 const c=warp(g.x,g.z)
 if(b){
 const u=b[0]-a[0],v=b[1]-a[1],x=c[0]-b[0],z=c[1]-b[1]
 const k=2*abs(u*z-v*x)/max(.001,hypot(u,v)*hypot(x,z)*hypot(u+x,v+z))
 if(k>.0002)limit=min(limit,sqrt(1.05/k+5*max(0,dist-4)))
 dist+=hypot(u,v);a=b
 }
 b=c
 }
 return limit
}
