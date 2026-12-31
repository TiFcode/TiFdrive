import {footprint} from './collision.mjs'
import {nearCircle} from './circles.mjs'
const {abs,sin,cos,round,min,max,atan}=Math
export function passPose(q,t){
 const s=t-q.back,u=max(0,min(1,s/8,(q.length-s)/8))
 const offset=q.offset*u*u*(3-2*u),a=t<q.back?-t:s-q.back
 return {x:q.x+q.dx*a+q.rx*offset,z:q.z+q.dz*a+q.rz*offset,y:q.y+atan(q.offset*6*u*(1-u)/8)*(s<q.length/2?1:-1)}
}
export function findPass(p,car,fleet,grid){
 const {x,z,y}=p,dx=round(sin(y)),dz=-round(cos(y)),rx=-dz,rz=dx
 if(abs(dx)+abs(dz)!==1||abs(sin(y*2))>.03)return
 const along=x*dx+z*dz,side=x*rx+z*rz
 const edge=side-round(side/160)*160
 if(abs(edge-4)>.3)return
 let gap=19
 for(const o of fleet){
 if(o===car||abs(o.v)>.45)continue
 const a=o.position.x-x,b=o.position.z-z,d=a*dx+b*dz
 if(abs(a*rx+b*rz)<2.5&&d>4.8&&d<gap)gap=d
 }
 if(gap>=19)return
 const back=max(0,12-gap),length=gap+back+13
 if(abs(along-round(along/160)*160)<15||Math.ceil(along/160)*160-along<length-back+17)return
 for(const offset of [-3.6,-4.8,-6.8,-8]){
 const q={x,z,y,dx,dz,rx,rz,offset,back,length,t:0}
 let safe=true
 for(let t=0;t<=back+length;t+=.25){
 const a=passPose(q,t),box=footprint(a.x,a.z,a.y)
 box.width+=.08;box.length+=.1
 if(nearCircle(a.x,a.z,15)||grid.hit(box,car.bounds)){safe=false;break}
 }
 if(!safe)continue
 if(fleet.some(o=>{
 if(o===car||abs(o.v)<.1)return false
 const a=o.position.x-x,b=o.position.z-z,d=a*dx+b*dz,l=a*rx+b*rz
 const closing=o.v*(sin(o.rotation.y)*dx+cos(o.rotation.y)*dz)
 return closing>0&&d>0&&d<length+closing*(length+back)/3+9&&l>=-11&&l<3||
 back>0&&d<0&&d>-back-8&&abs(l)<2.8
 }))continue
 return q
 }
}
export function passMove(p,ds){
 const q=p.pass,t=min(q.back+q.length,q.t+ds)
 Object.assign(p,passPose(q,t))
 p.pass=t>=q.back+q.length?null:{...q,t}
}
