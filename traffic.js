import * as T from 'three'
import {warp} from './pilot.mjs'
import {bay} from './parking.mjs'
const {abs,round,min,max,hypot,PI}=Math
const smooth=x=>x*x*(3-2*x)
export function requestSpace(g,fleet,backup,reserved){
 if(g.bike||g.curb||g.bend||g.pull||g.park)return false
 const k=g.axis,h=k==='x',side=h?'z':'x',dir=g.dir,sign=h?dir:-dir
 const road=round(g.position[side]/160)*160,origin=g.position[k]*dir
 const busy=[]
 for(const o of fleet){
 const spot=o.pull?.spot||(o.curb?o.position:null)
 if(spot){const [u,w]=warp(spot.x,spot.z);busy.push({u,w})}
 }
 if(reserved)busy.push(reserved)
 for(let d=Math.max(backup?3:12,g.v*g.v/13-(backup?10:0));d<165;d+=1.25){
 const t=origin+d
 if(t>299)break
 const spot=bay(k,road,dir,t*dir,busy)
 if(!spot)continue
 if(backup&&busy.some(b=>hypot(spot.u-b.u,spot.w-b.w)<7.2))continue
 if(!backup&&fleet.some(o=>o.curb&&abs(o.position[side]-spot[side])<1&&t-o.position[k]*dir>0&&t-o.position[k]*dir<11))continue
 g.pull={spot,k,dir,side,sign,road,t,backup,stage:0,clock:0,base:-g.rotation.y}
 return true
 }
 return false
}
export function parkingTraffic(g,dt,fleet){
 const p=g.pull
 if(!p)return false
 const {k,side,dir,sign,road,spot,t,backup,base}=p
 const pos=g.position,along=pos[k]*dir
 if(p.stage===0){
 const left=t+(backup?10:-10)-along
 if(left>.08){
 if(pos[k]*dir>=306){g.pull=null;return false}
 g.cruiseLimit=Math.sqrt(10*left)
 return false
 }
 p.stage=1;g.cruiseLimit=null;g.v=0
 }
 if(p.stage===2){
 p.clock+=dt
 if(p.clock<5||p.retry>p.clock)return true
 p.retry=p.clock+.28
 if(fleet.some(o=>o!==g&&!o.curb&&(o.position[k]-pos[k])*dir<15&&(o.position[k]-pos[k])*dir>-(o.v>1?17:5)&&abs(o.position[side]-road-sign*4)<3))return true
 p.clock=0;p.stage=3;g.curb=g.park=false
 }
 p.clock+=dt
 const out=p.stage===3,span=out?3.3:backup?5:3.8
 const progress=min(1,p.clock/span),u=smooth(progress)
 const shift=out?1-smooth(u):smooth(u)
 pos[k]=dir*(t+(out?9*u:(backup?10:-10)*(1-u)))
 pos[side]=road+sign*(4+4.55*shift)
 g.rotation.y=-base+(out||backup?1:-1)*Math.atan(2.73*u*(1-u))
 g.v=(backup&&!out?-1:1)*10*6*progress*(1-progress)/span
 if(progress>=1){
 g.rotation.y=-base
 if(out){g.pull=null;g.v=0;g.trip=0}
 else{pos.set(spot.x,0,spot.z);g.curb=g.park=true;p.stage=2;p.clock=0;g.v=0}
 }
 return true
}
const amber=new T.MeshBasicMaterial({color:0xffa009,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
let lens
// Drape narrow luminous strips onto the actual Highland body in vehicle coordinates.
function lenses(shell){
 const model=shell.clone()
 model.updateMatrixWorld(true)
 const ray=new T.Raycaster(),verts=[]
 for(const end of [-1,1]){
 const rows=[]
 for(let i=0;i<=24;i++){
 const t=i/24,x=end>0?.49+.27*t:.49+.31*t
 const y=end>0?.958-.034*t:.669+.062*t*t
 const row=[]
 for(const sign of [-1,1]){
 ray.set(new T.Vector3(x,y+sign*.026,end*3),new T.Vector3(0,0,-end))
 const hit=ray.intersectObject(model,true)[0]
 if(hit&&Math.abs(hit.point.z)>1.65)row.push([x,hit.point.y,hit.point.z+end*.004])
 }
 const prev=rows.at(-1)
 if(prev?.length===2&&row.length===2)verts.push(...prev[0],...prev[1],...row[0],...prev[1],...row[1],...row[0])
 rows.push(row)
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 return geo
}
export function indicate(g,side,time){
 if(g.bulbs)g.bulbs.visible=false
 if(!side||time%.76>.39)return
 if(!g.bulbs){
 lens??=lenses(g.shell)
 g.bulbs=new T.Mesh(lens,amber)
 g.add(g.bulbs)
 }
 g.bulbs.scale.x=side;g.bulbs.visible=true
}

export function prepareExit(g){
 const k=g.axis,side=k==='x'?'z':'x',dir=g.dir,sign=k==='x'?dir:-dir
 g.pull={stage:2,clock:0,k,side,dir,sign,road:round(g.position[side]/160)*160,spot:g.position.clone(),t:g.position[k]*dir,base:-g.rotation.y}
}
