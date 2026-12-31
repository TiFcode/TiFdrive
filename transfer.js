import {nearCircle} from './circles.mjs'
import * as T from 'three'
import {warp} from './pilot.mjs'
const {abs,hypot,round}=Math
export function robotBox(x,z){
 const [u,w]=warp(x,z)
 return {x:u,z:w,width:.44,length:.44,c:1,s:0,pedestrian:true}
}
export function selectVehicle(camera,cars,choose,other){
 let touch=null
 const ray=new T.Raycaster(),inv=new T.Matrix4(),local=new T.Ray(),hit=new T.Vector3()
 const body=new T.Box3(new T.Vector3(-1,0,-2.36),new T.Vector3(1,1.52,2.36))
 document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button,input,dialog,#map,#panel,#reverse,header,nav')){touch=null;return}
 touch={x:e.clientX,y:e.clientY,id:e.pointerId}
 })
 document.addEventListener('pointermove',e=>{if(touch&&hypot(touch.x-e.clientX,touch.y-e.clientY)>8)touch=null})
 document.addEventListener('pointercancel',()=>touch=null)
 document.addEventListener('pointerup',e=>{
 if(!touch||touch.id!==e.pointerId)return
 touch=null
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 let best=Infinity,car
 for(const g of cars()){
 if(!g.visible||g.bike)continue
 local.copy(ray.ray).applyMatrix4(inv.copy(g.matrixWorld).invert())
 if(body.containsPoint(local.origin)||!local.intersectBox(body,hit))continue
 const d=hit.distanceTo(local.origin)
 if(d<best){best=d;car=g}
 }
 if(!other?.(ray.ray,best)&&car)choose(car)
 })
}
export function doors(g,free=()=>true,seat=-1){
 const result=[],b=g.bounds
 const rear=seat>=1
 const sides=seat===2?[-1,1]:[seat===-1||seat===1?-1:1]
 for(const side of sides)for(const offset of (rear?[-.82,-.63,-1]:[.38,.2,.56])){
 let {x,z}=g.position
 const u=b.x+side*b.c*1.91+offset*b.s,w=b.z+side*b.s*1.91-offset*b.c
 // Invert the street warp near the rendered door.
 for(let n=0;n<9;n++){
 const [a,c]=warp(x,z),[r,s]=warp(x+.01,z),[m,k]=warp(x,z+.01)
 const det=(r-a)*(k-c)-(m-a)*(s-c)
 if(abs(det)<1e-6)break
 x+=.01*((u-a)*(k-c)-(w-c)*(m-a))/det
 z+=.01*((w-c)*(r-a)-(u-a)*(s-c))/det
 }
 const [a,c]=warp(x,z)
 if(hypot(a-u,c-w)<.08&&free(x,z))result.push({x,z})
 }
 return result
}
export function runPath(grid,from,to,start,skip,goals,visitor=false,seat=-1){
 const free=(x,z)=>{
 if(abs(x)>814||abs(z)>814)return false
 const n=nearCircle(x,z,19)
 const road=n?hypot(x-n.x,z-n.z)>n.r-6:Math.min(abs(x-round(x/160)*160),abs(z-round(z/160)*160))<18.5
 return road&&!grid.hit(robotBox(x,z),skip)
 }
 function clear(a,b){
 for(let i=1;i<8;i++){
 const t=i/8,box=robotBox(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)
 box.width=box.length=.46
 if(grid.hit(box,skip))return false
 }
 return true
 }
 const ends=goals?goals.filter(p=>free(p.x,p.z)):doors(to,free,seat),starts=start?[start]:doors(from,free)
 if(!ends.length||!starts.length)return
 const queue=[],seen=new Map()
 const add=(x,z,parent,cost)=>{
 const key=round(x*2)*4096+round(z*2)
 if((seen.get(key)??Infinity)<=cost||!free(x,z))return
 if(parent&&!clear(parent,{x,z}))return
 seen.set(key,cost)
 const f=cost+1.24*hypot(ends[0].x-x,ends[0].z-z)
 let lo=0,hi=queue.length
 while(lo<hi){const m=(lo+hi)>>1;if(queue[m].f>f)lo=m+1;else hi=m}
 queue.splice(lo,0,{x,z,parent,f,cost})
 }
 for(const a of starts)add(a.x,a.z,null,0)
 for(let n=0;queue.length&&n<(visitor?3500:18000);n++){
 const p=queue.pop()
 for(const end of ends)if(hypot(p.x-end.x,p.z-end.z)<.65&&clear(p,end)){
 const path=[end]
 for(let a=p;a;a=a.parent)path.push({x:a.x,z:a.z})
 return path.reverse()
 }
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)add(p.x+i*.5,p.z+j*.5,p,p.cost+hypot(i,j)*.5)
 }
}
