import {airCorridor} from './gps.mjs'
import * as T from 'three'
import {rotorSound} from './sound.js'
const V=T.Vector3,up=new V(0,1,0),{sin,cos,PI}=Math
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
export function airlift(scene){
 const heli=new T.Group(),cables=new T.Group(),rig=new T.Group()
 rig.add(heli,cables);scene.add(rig);rig.visible=false
 const black=0x172233,red=0xe6381a,white=0xf6f5ea,glass=0x123348,gold=0xffbc22
 function part(parent,geo,x,y,z,color){
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.48}));parent.add(o);o.position.set(x,y,z);return o
 }
 const box=(p,x,y,z,w,h,d,c)=>part(p,new T.BoxGeometry(w,h,d),x,y,z,c)
 function oval(x,y,z,w,h,d,c){
 const m=part(heli,new T.SphereGeometry(1,24,14),x,y,z,c);m.scale.set(w,h,d);return m
 }
 box(heli,0,0,0,3,2.4,9,white)
 oval(0,0,-4.25,1.56,1.29,2.25,red)
 oval(0,.35,-4.63,1.52,1,1.91,glass)
 box(heli,0,.4,-6.27,.1,1.18,.5,white)
 oval(0,.1,4,1.53,1.29,1.8,red)
 box(heli,0,-.96,0,3.04,.55,9.2,red)
 box(heli,0,1.1,0,2.6,.6,9,red)
 const rotors=[],lines=[]
 for(const k of [-1,1]){
 for(let j=-3;j<=3;j+=1.2)oval(k*1.5,.4,j,.07,.35,.36,glass)
 box(heli,k*1.53,.1,0,.05,.35,9,red)
 box(heli,k*1.55,.18,2.9,.05,1.4,1.45,red)
 box(heli,k*1.59,.18,2.9,.05,.27,1.04,white)
 box(heli,k*1.59,.18,2.9,.05,1.04,.27,white)
 oval(k*1.55,.86,4.35,.49,.5,1.67,black)
 for(const j of [-1,1]){
 box(heli,k*1.25,-1.34,j*3,.13,.8,.14,black)
 part(heli,new T.CylinderGeometry(.34,.34,.25,14),k*1.25,-1.7,j*3,black).rotation.z=PI/2
 lines.push(part(cables,new T.CylinderGeometry(.05,.05,1,8),0,0,0,gold))
 }
 const y=k===1?3.5:2.35
 box(heli,0,y/2,k*4.85,1.28,y,1.3,red)
 const rotor=new T.Group();heli.add(rotor);rotor.position.set(0,y+.34,k*4.85);rotors.push(rotor)
 part(rotor,new T.CylinderGeometry(.32,.23,.7,12),0,-.18,0,black)
 for(let i=0;i<3;i++){
 const arm=new T.Group();rotor.add(arm);arm.rotation.y=i*PI*2/3
 box(arm,3.55,0,0,7,.1,.38,black);box(arm,6.85,0,0,.52,.11,.4,gold)
 }
 }
 let cargo,route,anchor
 function stop(){
 rig.visible=false;rotorSound(null)
 if(cargo){rig.remove(cargo);cargo=null}
 }
 function show(t,car,camera,heading,side,origin){
 if(!cargo){
 // Preserve the GLB pivot, scale and intrinsic orientation inside the sling.
 cargo=new T.Group();cargo.add(car.shell.clone());cargo.children[0].visible=true;rig.add(cargo)
 anchor=new V(car.bounds.x,0,car.bounds.z)
 route=airCorridor(anchor.x,anchor.z)
 rig.rotation.y=-car.bounds.y
 }
 const arrival=1-ease(t/5),rise=ease((t-8)/4),away=ease((t-12)/7)
 const distance=arrival*Math.min(140,route.total)+route.total*away
 const {u,w}=route.at(distance)
 rig.visible=true;rig.position.set(u,0,w)
 const y=rise*14+away*96
 heli.position.set(0,10+y+arrival*42,0)
 heli.rotation.x=0
 rotors.forEach((g,i)=>g.rotation.y=(i?1:-1)*t*9.5)
 cargo.visible=t>=8;car.visible=!cargo.visible
 cargo.position.set(0,y,0)
 cargo.rotation.set(0,0,0)
 cables.visible=t>5
 lines.forEach((m,i)=>{
 const k=i<2?-1:1,j=i%2?-1:1
 const a=heli.position.clone().add(new V(k*.6,-1.06,j*1.2))
 const b=new V(k*.9,.77,j*1.57).applyQuaternion(cargo.quaternion).add(cargo.position)
 b.lerp(a,1-ease((t-5)/3))
 m.position.lerpVectors(a,b,.5);m.scale.y=a.distanceTo(b);m.quaternion.setFromUnitVectors(up,b.sub(a).normalize())
 })
 const dist=Math.max(24,16/camera.aspect)
 const eye=new V(-side*6,7,dist).applyQuaternion(rig.quaternion).add(anchor)
 camera.position.copy(eye)
 camera.lookAt(anchor.x,5+rise*9+away*3,anchor.z)
 camera.fov=65;camera.updateProjectionMatrix()
 rotorSound(heli.getWorldPosition(new V()).distanceTo(camera.position))
 }
 return {show,stop}
}
