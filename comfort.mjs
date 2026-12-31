import {warp,move} from './pilot.mjs'
const {abs,sin,cos,round,min,max,hypot,sqrt,PI}=Math
export function plan(x,z,y,side,back){
 const f=y+(back?PI:0),a=round(sin(f)),b=-round(cos(f))
 const s=x*a+z*b,k=Math.ceil((s-10.00001)/160)*160
 const i=a?k*a:round(x/160)*160,j=b?k*b:round(z/160)*160
 if(max(abs(i),abs(j),abs(i-side*b*160),abs(j+side*a*160))>800)return null
 // Largest tangent arc still available; recover only to the tightest viable entry.
 const offset=back?-4:4,d=k-s,start=max(4+side*offset,min(13,d))
 return {i,j,side,y:f,offset,start,r:start-side*offset,limit:Infinity,late:d<start-.0001}
}
export const remaining=(p,q)=>(q.i-p.x)*sin(q.y)-(q.j-p.z)*cos(q.y)-q.start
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
 if(k>.0002){
 const lateral=1.35+1.55*min(1,max(0,(1/k-12)/23))
 limit=min(limit,sqrt(lateral/k+7*max(0,dist-2)))
 }
 dist+=hypot(u,v);a=b
 }
 b=c
 }
 return limit
}

// Recover guidance after a driver override without snapping the vehicle sideways.
export function alignment(x,z,y){
 const angle=round(y/(PI/2))*PI/2,h=abs(sin(angle))>.5
 const cross=h?z:x,sign=round(h?sin(angle):cos(angle))
 const offset=(cross-round(cross/160)*160)*sign-4
 return {angle,h,sign,offset}
}
export function rejoin(p,ds){
 const {angle,h,sign,offset}=p.align
 const d=abs(ds),turn=Math.atan2(sin(angle-p.y),cos(angle-p.y))
 const shift=min(abs(offset),d*.46)*Math.sign(offset)
 const forward=Math.sign(ds)*sqrt(max(0,d*d-shift*shift))
 p.x+=sin(angle)*forward-(h?0:shift*sign)
 p.z-=cos(angle)*forward+(h?shift*sign:0)
 p.y+=Math.sign(turn)*min(abs(turn),d*.18)
 p.align=abs(offset-shift)<.001&&abs(angle-p.y)<.001?null:{...p.align,offset:offset-shift}
}
