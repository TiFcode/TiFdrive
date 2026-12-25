import * as T from 'three'
import {warp,heading} from './pilot.mjs'
const {sin,cos,hypot,atan2,abs,min,max}=Math
const centers=[[-10.42881,-12.92115,1.28047],[-10.42881,-6.93762,1.28047],[.23224,-12.89475,1.28047],[.23236,-6.96954,1.28064]]
const cache=new WeakMap()
function split(geo){
 if(cache.has(geo))return cache.get(geo)
 const bins=[[],[],[],[],[]],idx=geo.index.array,p=geo.attributes.position
 for(let i=0;i<idx.length;i+=3){
 const j=idx[i],k=(p.getX(j)>-5?2:0)+(p.getY(j)>-9.93?1:0),[x,y,z]=centers[k]
 const tri=[j,idx[i+1],idx[i+2]]
 const wheel=tri.every(t=>abs(p.getY(t)-y)<.62&&hypot(p.getX(t)-x,p.getZ(t)-z)<1.296)
 bins[wheel?k:4].push(...tri)
 }
 const parts=bins.map(ids=>{
 if(!ids.length)return null
 const g=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(geo.attributes))g.setAttribute(name,attr)
 g.setIndex(ids);return g
 })
 cache.set(geo,parts);return parts
}
function rig(car){
 if(car.axles)return car.axles
 const axles=centers.map(c=>{const hub=new T.Group(),wheel=new T.Group()
 hub.position.set(...c);hub.add(wheel);return {hub,wheel}})
 const meshes=[]
 car.shell.traverse(m=>{if(m.isMesh&&/rimblur|tire/i.test(m.material.name))meshes.push(m)})
 for(const mesh of meshes){
 const pieces=split(mesh.geometry)
 axles.forEach(({hub,wheel},i)=>{
 if(!pieces[i])return
 if(!hub.parent)mesh.parent.add(hub)
 const part=new T.Mesh(pieces[i],mesh.material)
 part.position.copy(hub.position).negate();wheel.add(part)
 })
 if(pieces[4])mesh.geometry=pieces[4];else mesh.visible=false
 }
 car.axles=axles
 return axles
}
export function roll(car,prevX,prevZ,prevYaw,x,z,yaw){
 const [a,b]=warp(prevX,prevZ),[c,d]=warp(x,z),start=heading(prevX,prevZ,prevYaw),end=heading(x,z,yaw)
 const delta=atan2(sin(end-start),cos(end-start)),length=hypot(c-a,d-b)
 if(length<1e-7||length>2)return
 const distance=length*Math.sign((c-a)*sin(start+delta/2)-(d-b)*cos(start+delta/2))
 const scale=car.shell.scale.x
 rig(car).forEach(({hub,wheel},i)=>{
 const run=distance+(i%2?1:-1)*3*scale*delta,side=i>=2?10.661*scale*delta:0
 wheel.rotation.y+=Math.sign(run)*hypot(run,side)/(1.2805*scale)
 hub.rotation.z=max(-.54,min(.54,-Math.atan(side/(run||.001))))
 })
}
export class Tracking{
 constructor(){this.reset()}
 reset(){this.side=0;this.zoom=0;this.timer=11;this.close=false}
 manual(view){this.timer=20;this.close=view===2}
 update(dt,view,v,bend){
 if(abs(v)>.2)this.timer-=dt
 if(this.timer<=0){this.close=!this.close;view=this.close?2:0;this.timer=this.close?6+Math.random()*3:13+Math.random()*6}
 this.zoom+=(view===2?1-this.zoom:view===1?-1-this.zoom:-this.zoom)*(1-Math.exp(-.82*dt))
 this.side+=(max(-.66,min(.66,bend))-this.side)*(1-Math.exp(-1.85*dt))
 const t=max(0,this.zoom),wide=max(0,-this.zoom)
 return {view,side:this.side,d:11-5.7*t+wide*4+abs(this.side)*t*3.6,h:5.6-3.85*t+wide*3.4,aim:6-4.8*t-abs(this.side)*t*1.65}
 }
}

// Smooth the orbit separately from world translation: no extra lag at high speed.
export class Glide{
 constructor(){this.ready=false}
 follow(camera,focus,offset,aim,dt){
 if(!this.ready){
 this.offset=offset.clone();this.aim=aim.clone();this.center=focus.clone();this.ready=true
 }
 const k=1-Math.exp(-2.15*Math.min(dt,.06))
 this.offset.lerp(offset,k);this.aim.lerp(aim,k)
 this.center.lerp(focus,1-Math.exp(-12*dt))
 const pos=this.offset.clone()
 const r=Math.hypot(pos.x,pos.z)
 if(r<2.8){
 const angle=Math.atan2(pos.x,pos.z)
 pos.x=2.8*Math.sin(angle);pos.z=2.8*Math.cos(angle)
 }
 camera.position.copy(this.center).add(pos)
 camera.lookAt(this.center.clone().add(this.aim))
 }
}
