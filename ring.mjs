import {warp} from './pilot.mjs'
const {abs,hypot,sin,cos,PI,atan2,max,min}=Math
import {nodes,nearCircle} from './circles.mjs'
export {nodes}
export const outside=(x,z)=>!!nearCircle(x,z,14)
for(const n of nodes)for(let i=0;i<4;i++){
 const angle=i*PI/2,x=n.x+160*Math.round(cos(angle)),z=n.z+160*Math.round(sin(angle))
 const to=nodes.find(o=>o.x===x&&o.z===z)||{x,z,i:-1-i}
 n.arms.push({to,angle,id:i})
}
export function road(x,z){
 const n=nearCircle(x,z,17)
 if(!n)return false
 const a=abs(x-n.x),b=abs(z-n.z),d=hypot(a,b)
 return d>=n.r-5.5&&(d<=n.r+8||min(a,b)<7.55)
}
// Keep motion along the visible rim. Never move a stopped vehicle or
// skip the subsequent oriented vehicle/obstacle collision check.
export function followEdge(p,x,z){
 if(road(p.x,p.z))return true
 const n=nearCircle(x,z,14)
 if(!n)return false
 const dx=p.x-n.x,dz=p.z-n.z,d=hypot(dx,dz)
 const old=hypot(x-n.x,z-n.z),step=hypot(p.x-x,p.z-z)
 const limit=d>n.r?n.r+8:n.r-5.5
 if(step<1e-9)return false
 if(old>n.r+8.000001||old<n.r-5.500001){
 return abs(d-limit)<abs(old-limit)
 }
 if(abs(d-limit)>step*.86)return false
 const r=limit+(d>n.r?-.00001:.00001)
 p.x=n.x+dx*r/d;p.z=n.z+dz*r/d
 return road(p.x,p.z)
}
const wrap=a=>(a+PI*4)%(PI*2)
export function route(a,from,choice=0){
 const incoming=a.arms.find(arm=>arm.to.i===from)||a.arms[0],r=a.r,t=incoming.angle
 const exits=a.arms.filter(b=>b!==incoming).sort((u,v)=>wrap(t-u.angle)-wrap(t-v.angle))
 const exit=choice>0?exits[0]:choice<0?exits[exits.length-1]:exits[1]
 const b=exit.to,d=13/r,end=t-wrap(t-exit.angle)
 const pts=[]
 function point(angle,h,w){return [a.x+h*cos(angle)+w*sin(angle),a.z+h*sin(angle)-w*cos(angle)]}
 function add(p){
 const prev=pts[pts.length-1]
 const dist=prev?hypot(p[0]-prev.x,p[1]-prev.z):0
 if(prev&&dist<.001)return
 pts.push({x:p[0],z:p[1],s:prev?prev.s+dist:0})
 }
 function ramp(theta,sign){
 const p=point(theta,r+13,4*sign),q=point(theta,r+1,4*sign),f=point(theta-d*sign,r,0)
 for(let i=0;i<=48;i++){
 const u=sign===1?i/48:1-i/48
 add(p.map((v,k)=>v*(1-u)**2+2*u*(1-u)*q[k]+f[k]*u*u))
 }}
 add(point(t,r+16,4))
 ramp(t,1)
 const length=t-end-2*d,n=Math.ceil(length*r*2)
 // Merge from the middle lane and return to it before the exit ramp.
 for(let k=1;k<=n;k++){
 const u=k/n,blend=min(1,min(u,1-u)*length*r/19)
 const offset=choice*4.25*blend*blend*(3-2*blend)
 add(point(t-d-length*u,r+offset,0))
 }
 const lock=pts[pts.length-1].s
 ramp(end,-1)
 add(point(end,r+16,-4))
 return {a,from,choice,pts,b,lock,total:pts[pts.length-1].s}
}
export function nearest(path,x,z){
 let best=Infinity,s=0
 for(let k=1;k<path.pts.length;k++){
 const a=path.pts[k-1],b=path.pts[k],l=b.s-a.s
 const t=min(1,max(0,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(l*l)))
 const d=hypot(x-a.x-t*(b.x-a.x),z-a.z-t*(b.z-a.z))
 if(d<best){best=d;s=a.s+l*t}
 }
 return {s,best}
}
export function sample(path,s){
 const p=path.pts
 let lo=1,hi=p.length-1
 while(lo<hi){const m=(lo+hi)>>1;if(p[m].s<s)lo=m+1;else hi=m}
 const a=p[lo-1],b=p[lo],t=(s-a.s)/(b.s-a.s)
 return {x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z),y:atan2(b.x-a.x,a.z-b.z)}
}
const paths=new Map()
function cached(n,id,c){
 const key=n.i+':'+id+':'+c
 if(!paths.has(key))paths.set(key,route(n,id,c))
 return paths.get(key)
}
export function guideRing(p,ds){
 if(!ds)return
 let g=p.ring
 if(!g){
 const a=nearCircle(p.x,p.z,14)
 if(!a)return
 let best=Infinity
 for(const arm of a.arms)for(const choice of p.exit?[p.exit]:[0,-1,1]){
 const q=cached(a,arm.to.i,choice),{s,best:d}=nearest(q,p.x,p.z)
 const cost=d+7*(1-cos(sample(q,s).y-p.y))
 if(cost<best-1e-5){best=cost;g={...q,s}}
 }
 }
 if(p.exit!=null&&g.choice!==p.exit){
 const q=cached(g.a,g.from,p.exit)
 if(g.s<min(g.lock,q.lock)-.2)g={...q,s:g.s}
 }
 const s=g.s+ds,next=sample(g,s)
 const dist=hypot(next.x-p.x,next.z-p.z)
 const f=min(1,abs(ds)*1.3/(dist||1))
 p.x+=(next.x-p.x)*f;p.z+=(next.z-p.z)*f
 p.y+=Math.max(-.055,min(.055,atan2(sin(next.y-p.y),cos(next.y-p.y))))
 p.ring={...g,s}
 if(!outside(p.x,p.z)){p.ring=null;p.exit=null;p.y=Math.round(p.y/(PI/2))*PI/2}
}
export function mapRing(m){
 for(const a of nodes){
 m.fillStyle='#111833';m.beginPath();m.arc(a.x,a.z,a.r,0,PI*2);m.fill()
 m.strokeStyle='#69daca';m.lineWidth=15;m.stroke()
 m.fillStyle='#ffcb52';m.beginPath();m.arc(a.x,a.z,7,0,PI*2);m.fill()
 }
}
