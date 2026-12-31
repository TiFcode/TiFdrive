import {outside,guideRing} from './ring.mjs'
import {warp,move,approach} from './pilot.mjs'
const {abs,round,PI,sin,cos,hypot,min,max}=Math
export function launch(x,z,yaw,cruise){
 let y=round(yaw/(PI/2))*PI/2
 if(abs(x-round(x/160)*160)>14)y=sin(yaw)>0?PI/2:-PI/2
 if(abs(z-round(z/160)*160)>14)y=cos(yaw)>0?0:PI
 const a=round(sin(y)),b=-round(cos(y)),road=round((-b*x+a*z)/160)*160
 let s=x*a+z*b-24
 if(s< -784)s=-784
 const next=Math.ceil((s-.01)/160)*160
 if(next-s<14)s=next-14
 while(outside(a*s-b*(road+4),b*s+a*(road+4)))s-=1
 return {x:a*s-b*(road+4),z:b*s+a*(road+4),y,cruise,v:cruise,turns:0}
}
export function tickFlight(p,dt){
 if(p.ring||outside(p.x,p.z)){
 p.arc=p.plan=null;p.exit=0
 guideRing(p,p.v*dt)
 if(!p.ring)p.turns++
 return
 }
 if(!p.arc&&!p.plan){
 const {a,b,i,j}=approach(p.x,p.z,p.y)
 let side=p.turns%3===0?1:-1
 if(max(abs(i-side*b*160),abs(j+side*a*160))>800)side=-side
 p.plan={i,j,y:p.y,side,r:13-side*4,limit:Infinity}
 }
 const q=p.arc||p.plan
 const dist=p.arc?0:max(0,(q.i-p.x)*sin(p.y)-(q.j-p.z)*cos(p.y)-13)
 const desired=min(p.cruise,Math.sqrt(4*q.r+8*dist))
 p.v+=max(-5*dt,min(3*dt,desired-p.v))
 const [x,z]=warp(p.x,p.z),[u,w]=warp(p.x+.05*sin(p.y),p.z-.05*cos(p.y))
 const was=p.arc
 move(p,p.v*dt*.05/max(.01,hypot(u-x,w-z)),p.v)
 if(was&&!p.arc)p.turns++
}
