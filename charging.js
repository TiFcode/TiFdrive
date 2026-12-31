import {onZebra,nearCircle} from './circles.mjs'
import * as T from 'three'
import {warp,heading} from './pilot.mjs'
import {footprint} from './collision.mjs'
import {bay} from './parking.mjs'

// Check the same reverse and forward curves that the parking controller uses.
export function clearBay(grid,axis,line,dir,t,skip,front=false,depth=8.55,entry=10){
 const h=axis==='x',normal=h?dir:-dir,base=h?dir*Math.PI/2:dir<0?0:Math.PI
 for(const span of [front?-entry:entry,9])for(let n=0;n<=50;n++){
 const k=n/50,a=(t+span*(1-k))*dir,b=line+normal*(4+(depth-4)*k*k*(3-2*k))
 const box=footprint(h?a:b,h?b:a,base-Math.sign(span)*Math.atan(3.6*k*(1-k)**2))
 box.width+=.035;box.length+=.035
 if(grid.hit(box,skip))return false
 }
 return true
}
export function stations(scene,grid){
 const sites=[]
 for(const goal of [235,-55])for(const line of [0,-160,160,-320,320])for(const axis of ['z','x'])for(const dir of [-1,1]){
 const h=axis==='x',side=h?dir:-dir
 if(Math.abs(line+side*12)>320||sites.length>=30)continue
 const target=goal<0&&line===0&&!h&&dir===-1?-53:goal
 for(let i=0;i<500;i++){
 const t=target+(i%2?1:-1)*Math.ceil(i/2)
 if(t>292||t< -292)continue
 const pos=bay(axis,line,dir,t*dir,sites)
 if(!pos||!clearBay(grid,axis,line,dir,t))continue
 const along=(t-2.9)*dir,lateral=line+side*10.4
 const [x,z]=h?warp(along,lateral):warp(lateral,along)
 sites.push({...pos,axis,line,dir,t,post:new T.Vector3(x,1.35,z),angle:heading(pos.x,pos.z,h?dir*Math.PI/2:dir<0?0:Math.PI)})
 break
 }
 }
 // Repeated station details share draw calls.
 for(const [w,h,d,y,color] of [[.46,1.75,.48,.875,0xf2f7ff],[.48,1.05,.5,1.01,0x12304a],[.5,.23,.52,1.45,0x24ffbd],[.58,.12,.6,.06,0x293547]]){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}),sites.length)
 sites.forEach(({post,angle},i)=>mesh.setMatrixAt(i,new T.Matrix4().makeRotationY(-angle).setPosition(post.x,y,post.z)))
 scene.add(mesh)
 }
 return sites
}
export function cable(scene){
 const cord=new T.InstancedMesh(new T.CylinderGeometry(.038,.038,1,8),new T.MeshBasicMaterial({color:0x21ffca}),24)
 const plug=new T.Mesh(new T.SphereGeometry(.102),new T.MeshStandardMaterial({color:0x202530}))
 scene.add(cord,plug)
 const part=new T.Object3D(),up=new T.Vector3(0,1,0)
 return (q,player)=>{
 cord.visible=plug.visible=!!q?.station&&q.phase>=5&&q.phase<=7
 if(!cord.visible)return
 const a=q.station.post,b=new T.Vector3(-.91,.91,1.94).applyQuaternion(player.quaternion).add(player.position)
 const f=q.phase===6?1:q.phase===5?q.elapsed/q.duration:1-q.elapsed/q.duration
 const tip=plug.position.lerpVectors(a,b,f)
 tip.y+=Math.sin(Math.PI*f)*.9
 const mid=a.clone().lerp(tip,.5);mid.y+=f*2.7
 const curve=new T.QuadraticBezierCurve3(a,mid,tip)
 let prev=a
 for(let i=1;i<=24;i++){
 const p=curve.getPoint(i/24)
 part.position.lerpVectors(prev,p,.5)
 part.scale.y=p.distanceTo(prev)+.01
 part.quaternion.setFromUnitVectors(up,p.clone().sub(prev).normalize())
 part.updateMatrix();cord.setMatrixAt(i-1,part.matrix);prev=p
 }
 cord.instanceMatrix.needsUpdate=true;cord.frustumCulled=false
 }
}

// Prefer an immediate maneuver. The actual collision grid, not a second
// hypothetical strip along the curb, determines whether the car fits.
export function nearbyBay(grid,axis,line,dir,stop,skip,behind,reserved=[]){
 const h=axis==='x',normal=h?dir:-dir,y=h?dir*Math.PI/2:dir<0?0:Math.PI
 for(let d=0;d<=30;d+=.5){
 const a=(stop+d)*dir,b=line+normal*4
 if(grid.hit(footprint(h?a:b,h?b:a,y),skip))break
 for(const entry of [10,7])for(const front of behind?[true]:[false,true]){
 const t=stop+d+(front?entry:-entry),along=t*dir
 if(Math.abs(t)>779||Math.abs(t-Math.round(t/160)*160)<21)continue
 for(const depth of [8.4,8.15,7.9,8.6,7.75]){
 const lateral=line+normal*depth,x=h?along:lateral,z=h?lateral:along
 const [u,w]=warp(x,z)
 if(onZebra(x,z)||nearCircle(x,z,15))continue
 if(reserved.some(p=>Math.hypot(p.u-u,p.w-w)<5.4))continue
 if(grid.hit(footprint(x,z,y),skip))continue
 if(clearBay(grid,axis,line,dir,t,skip,front,depth,entry))return {x,z,u,w,front,depth,d,entry}
 }
 }
 }
}
