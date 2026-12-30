import {warp} from './pilot.mjs'
const {abs,hypot,sin,cos,PI,atan2,max,min}=Math
export const nodes=[[0,-640],[640,-640],[640,0],[640,640],[0,640],[-640,640],[-640,0],[-640,-640]].map(([x,z],i)=>({x,z,i,r:[32,104,32,49,32,37,41,32][i],arms:[]}))
export const links=[]
function link(a,b){
 const angle=atan2(b.z-a.z,b.x-a.x)
 a.arms.push({to:b,angle})
 if(b.arms)b.arms.push({to:a,angle:angle+PI})
 links.push([a,b])
}
for(const a of nodes){
 link(a,nodes[(a.i+1)%8])
 if(a.i%2===0)link(a,{x:a.x/2,z:a.z/2,r:0,i:-1})
}
export const outside=(x,z)=>max(abs(x),abs(z))>326
export function road(x,z){
 for(const a of nodes)if(abs(hypot(a.x-x,a.z-z)-a.r)<6)return true
 for(const [a,b] of links){
 const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz),s=((x-a.x)*dx+(z-a.z)*dz)/l
 if(s>=a.r-1&&s<=l-b.r+1&&abs((x-a.x)*dz-(z-a.z)*dx)/l<6.65)return true
 }
 return false
}
export function approachRing(x,z,y){
 const a=nodes.find(n=>n.x===Math.sign(x)*640&&abs(x)>abs(z)&&!n.z||n.z===Math.sign(z)*640&&abs(z)>abs(x)&&!n.x)
 return {a,from:-1}
}
const wrap=a=>(a+PI*4)%(PI*2)
export function route(a,from,choice=0){
 const incoming=a.arms.find(b=>b.to.i===from),r=a.r,t=incoming.angle
 const exits=a.arms.filter(b=>b!==incoming).sort((u,v)=>wrap(t-u.angle)-wrap(t-v.angle))
 const exit=choice>0?exits[0]:choice<0?exits[exits.length-1]:exits.find(b=>b.to.i!==-1)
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
 add(point(t,incoming.to.i===-1?320:220,4))
 ramp(t,1)
 const length=t-end-2*d,n=Math.ceil(length*r*2)
 for(let k=1;k<=n;k++)add(point(t-d-length*k/n,r,0))
 const lock=pts[pts.length-1].s
 ramp(end,-1)
 add(point(end,b.i===-1?318:420,-4))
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
export function guideRing(p,ds){
 let g=p.ring
 if(!g){
 let best=Infinity
 for(const a of nodes)for(const arm of a.arms)for(const choice of [1,-1]){
 const q=route(a,arm.to.i,choice),{s,best:d}=nearest(q,p.x,p.z)
 const cost=d+6*(1-cos(sample(q,s).y-p.y))+(q.b.i===-1?.05:0)
 if(cost<best){best=cost;g={...q,s}}
 }
 }
 if(p.exit&&g.choice!==p.exit){
 const q=route(g.a,g.from,p.exit)
 if(g.s<min(g.lock,q.lock)-.2)g={...q,s:g.s}
 }
 let s=g.s+ds
 if(s>g.total&&g.b.i!==-1){s-=g.total;g=route(g.b,g.a.i);p.exit=0}
 if(s<0&&g.from!==-1){
 const a=nodes[g.from],routes=a.arms.filter(u=>u.to.i!==g.a.i).flatMap(u=>[1,-1].map(c=>route(a,u.to.i,c)))
 g=routes.find(u=>u.b===g.a);s+=g.total;p.exit=0
 }
 const next=sample(g,s)
 const dist=hypot(next.x-p.x,next.z-p.z)
 const f=min(1,abs(ds)*1.25/(dist||1))
 p.x+=(next.x-p.x)*f;p.z+=(next.z-p.z)*f
 p.y+=Math.max(-.04,min(.04,atan2(sin(next.y-p.y),cos(next.y-p.y))))
 p.ring={...g,s}
 if(!outside(p.x,p.z)){p.ring=null;p.exit=0;p.y=Math.round(p.y/(PI/2))*PI/2}
}
export function mapRing(m){
 m.strokeStyle='#69daca';m.lineWidth=17
 for(const [a,b] of links){
 const d=atan2(b.z-a.z,b.x-a.x),len=hypot(b.x-a.x,b.z-a.z)
 m.beginPath()
 for(let s=a.r;s<=len-b.r;s+=3)m.lineTo(...warp(a.x+s*cos(d),a.z+s*sin(d)))
 m.stroke()
 }
 for(const a of nodes){
 m.beginPath();m.arc(a.x,a.z,a.r,0,PI*2);m.stroke()
 m.fillStyle='#ffcb52';m.beginPath();m.arc(a.x,a.z,11,0,PI*2);m.fill()
 }
}
