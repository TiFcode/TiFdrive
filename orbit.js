import * as T from 'three'
export function orbit(enabled,inside,delay){
 const contacts=new Map(),clamp=T.MathUtils.clamp
 const delta=new T.Vector3(),s=new T.Spherical(),focus=new T.Vector3()
 let pan=0,tilt=0,az=0,el=0,zoom=1,last=0,blend=0
 const distance=()=>{const [a,b]=contacts.values();return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}
 const surface=e=>enabled()&&!e.target.closest('button,#reverse,dialog,#panel,a,input')
 document.addEventListener('pointerdown',e=>{
 if(!surface(e)||e.button!==0||contacts.size>=2)return
 contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
 e.target.setPointerCapture?.(e.pointerId)
 last=performance.now()
 })
 document.addEventListener('pointermove',e=>{
 const p=contacts.get(e.pointerId)
 if(!p)return
 const size=contacts.size===2?distance():0
 if(!size&&inside()){
 pan-=(e.clientX-p.x)*.008
 tilt=clamp(tilt-(e.clientY-p.y)*.006,0,Math.PI*.15)
 }else if(!size){
 az=clamp(az-(e.clientX-p.x)*.008,-Math.PI,Math.PI)
 el=clamp(el-(e.clientY-p.y)*.006,-1.05,.65)
 }
 p.x=e.clientX;p.y=e.clientY
 if(size)zoom=clamp(zoom*size/distance(),.36,3.8)
 last=performance.now()
 })
 const release=e=>{if(contacts.delete(e.pointerId))last=performance.now()}
 for(const k of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(k,release)
 window.addEventListener('blur',()=>contacts.clear())
 document.addEventListener('wheel',e=>{
 if(!surface(e))return
 e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0015),.36,3.8);last=performance.now()
 },{passive:false})
 for(const k of ['gesturestart','gesturechange','gestureend'])document.addEventListener(k,e=>{if(surface(e))e.preventDefault()},{passive:false})
 return (camera,center,dt,walk)=>{
 const held=contacts.size||delay()===0||performance.now()-last<delay()*1000
 blend+=((held?1:0)-blend)*(1-Math.exp(-(held?14:3)*dt))
 if(!held&&blend<.002){pan=tilt=az=el=blend=0;zoom=1;return}
 if(inside()){
 camera.rotateY(Math.atan2(Math.sin(pan),Math.cos(pan))*blend)
 camera.rotateX(tilt*blend)
 return
 }
 if(!az&&!el&&zoom===1)return
 focus.copy(center);focus.y=walk?1.12:.94
 s.setFromVector3(delta.copy(camera.position).sub(focus))
 s.theta+=az*blend;s.phi=clamp(s.phi+el*blend,Math.PI/4,1.56)
 s.radius=clamp(s.radius*Math.pow(zoom,blend),walk?1.6:3.4,42)
 const aim=camera.getWorldDirection(new T.Vector3()).multiplyScalar(camera.position.distanceTo(focus)+4).add(camera.position)
 camera.position.copy(focus).add(delta.setFromSpherical(s))
 camera.lookAt(aim.lerp(focus,blend))
 }
}
