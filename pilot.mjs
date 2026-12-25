const {abs,sin,cos,round,PI,min,max,hypot}=Math
export const warp=(x,z)=>[x+19*sin(z*.024)+6*sin(z*.063),z+17*sin(x*.027)-6*sin(x*.067)]
export function heading(x,z,y){
 const [a,b]=warp(x,z),[c,d]=warp(x+sin(y)*.1,z-cos(y)*.1)
 return Math.atan2(c-a,b-d)
}
export const canShift=v=>abs(v)*3.6<7
let preferred=null,protectedCrossing=null
export function prioritize(j){preferred=j}
export function protect(j){protectedCrossing=j}
export function signal(x,z,horizontal,time){
 if(protectedCrossing?.i===x&&protectedCrossing.j===z)return 0
 if(preferred?.i===x&&preferred.j===z){
 const t=(time+48+((x+z)/80%5)*4)%48
 return !!horizontal===!!preferred.a?(t<10||t>=14?2:t<11?1:0):(t>=11.2&&t<13.2?2:t>=13.2&&t<13.8?1:0)
 }
 let t=(time+80+((x+z)/80%4)*2+(horizontal?10:0))%20
 return t<7?2:t<9?1:0
}
export function approach(x,z,y){
 let a=round(sin(y)),b=-round(cos(y)),u=x*a+z*b,k=Math.ceil((u-.01)/80)*80
 return {a,b,d:k-u,i:a?k*a:round(x/80)*80,j:b?k*b:round(z/80)*80}
}
export function turnPlan(x,z,y,side){
 let {a,b,d,i,j}=approach(x,z,y)
 if(d<12.99){d+=80;i+=a*80;j+=b*80}
 if(abs(i)>320||abs(j)>320||abs(i-side*b*80)>320||abs(j+side*a*80)>320)return null
 return {i,j,side,y,r:13-side*4,limit:side>0?24:32}
}
export function move(p,ds,speed){
 if(p.arc){
 const q=p.arc
 q.s+=ds
 const t=max(0,min(PI/2,q.s/q.r)),f=q.y,u=q.side
 const along=-13+q.r*sin(t),right=4+u*q.r*(1-cos(t))
 p.x=q.i+sin(f)*along+cos(f)*right;p.z=q.j-cos(f)*along+sin(f)*right;p.y=f+u*t
 if(q.s>=PI/2*q.r||q.s<0){const extra=q.s<0?q.s:q.s-PI/2*q.r;p.arc=null;move(p,extra,speed)}
 return
 }
 const q=p.plan
 if(q&&ds>0){
 const d=(q.i-p.x)*sin(p.y)-(q.j-p.z)*cos(p.y)-13
 if(d<=ds){
 p.plan=null
 if(speed*3.6<=q.limit+.001){p.arc={...q,s:0};move(p,ds-d,speed);return}
 p.missed=true
 }}
 p.x+=sin(p.y)*ds;p.z-=cos(p.y)*ds
}
export function hazard(p,speed,back,others,time){
 const sign=back?-1:1,s=abs(speed),f=p.y+(back?PI:0),a=sin(f),b=-cos(f)
 let stop=s*s/15+1.1+s*.23,reason='',distance=Infinity
 function danger(d,what){if(d<distance){reason=what;distance=d}}
 let edge=min((327-Math.sign(a)*p.x)/max(.0001,abs(a)),(327-Math.sign(b)*p.z)/max(.0001,abs(b)))
 if(!p.arc)danger(edge,'LIMITĂ DRUM')
 if(!p.arc&&!back){
 let j=approach(p.x,p.z,f)
 if(j.d<15){j.i+=80*j.a;j.j+=80*j.b;j.d+=80}
 const phase=signal(j.i,j.j,j.a,time)
 if(abs(j.i)<=320&&abs(j.j)<=320&&phase!==2&&j.d>=15&&(phase===0||j.d-18>stop-1))danger(j.d-18,'SEMAFOR')
 }
 for(const g of others){
 let dx=g.x-p.x,dz=g.z-p.z,forward=dx*a+dz*b,side=abs(dx*b-dz*a)
 const closing=s-g.vx*a-g.vz*b
 if(forward>0&&side<2.6&&(closing>0||forward<7))danger(forward-5.8,'VEHICUL')
 if(forward>0&&forward<stop+12&&side>=2.6&&s>1){
 const t=forward/s
 if(t<4&&hypot(dx+g.vx*t-a*forward,dz+g.vz*t-b*forward)<4.4)danger(forward-6,'TRAFIC LATERAL')
 }}
 if(p.arc||p.plan&&speed*3.6<=p.plan.limit&&!back){
 let ghost={...p,arc:p.arc&&{...p.arc}}
 for(let n=1;n<min(32,stop+6);n++){
 move(ghost,sign,s)
 for(let g of others)if(hypot(ghost.x-g.x,ghost.z-g.z)<4.4&&hypot(g.x-p.x,g.z-p.z)>hypot(ghost.x-g.x,ghost.z-g.z))danger(n-1,'VEHICUL')
 }}
 return {reason,distance,brake:distance<=stop,alert:distance<stop+max(4,s*.9)}
}
