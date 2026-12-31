import * as T from 'three'
export function orbit(enabled,inside,delay,pov=()=>false){
 const contacts=new Map(),clamp=T.MathUtils.clamp
 const delta=new T.Vector3(),s=new T.Spherical(),focus=new T.Vector3()
 let reset=null
 let dx=0,dy=0,radius=12,heading=0,paired=false
 let pan=0,tilt=0,az=0,el=0,zoom=1,last=0,blend=0
 const distance=()=>{const [a,b]=contacts.values();return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}
 const surface=e=>enabled()&&!e.target.closest('button,#reverse,dialog,#panel,a,input')
 document.addEventListener('pointerdown',e=>{
 if(!surface(e)||e.button!==0||contacts.size>=2)return
 reset=null
 contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(contacts.size===2)paired=true
 e.target.setPointerCapture?.(e.pointerId)
 last=performance.now()
 })
 document.addEventListener('pointermove',e=>{
 const p=contacts.get(e.pointerId)
 if(!p)return
 const size=contacts.size===2?distance():0
 if(size){
 const mx=(e.clientX-p.x)/2,my=(e.clientY-p.y)/2
 if(inside()){
 pan-=mx*.008;tilt=clamp(tilt-my*.006,pov()?-.97:0,pov()?1.02:Math.PI*.15)
 }else{
 const scale=radius*1.25/Math.max(1,innerHeight)
 dx-=scale*(mx*Math.cos(heading)+my*Math.sin(heading))
 dy+=scale*(mx*Math.sin(heading)-my*Math.cos(heading))
 const limit=Math.max(1,Math.hypot(dx,dy)/145)
 dx/=limit;dy/=limit
 }
 }else if(paired){p.x=e.clientX;p.y=e.clientY;return}
 else if(inside()){
 pan-=(e.clientX-p.x)*.008
 tilt=clamp(tilt-(e.clientY-p.y)*.006,pov()?-.97:0,pov()?1.02:Math.PI*.15)
 }else if(!size){
 az-=(e.clientX-p.x)*.008
 el=clamp(el-(e.clientY-p.y)*.006,-1.05,.65)
 }
 p.x=e.clientX;p.y=e.clientY
 if(size&&!inside())zoom=clamp(zoom*Math.pow(size/distance(),1.45),.36,52)
 last=performance.now()
 })
 const release=e=>{if(contacts.delete(e.pointerId))last=performance.now();if(!contacts.size)paired=false}
 for(const k of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(k,release)
 window.addEventListener('blur',()=>{contacts.clear();paired=false})
 document.addEventListener('wheel',e=>{
 if(!surface(e))return
 reset=null;e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0015),.36,52);last=performance.now()
 },{passive:false})
 for(const k of ['gesturestart','gesturechange','gestureend'])document.addEventListener(k,e=>{if(surface(e))e.preventDefault()},{passive:false})
 document.getElementById('centerView').onclick=()=>{
 contacts.clear();paired=false
 reset={elapsed:0,dx,dy,pan:Math.atan2(Math.sin(pan),Math.cos(pan)),tilt,az:Math.atan2(Math.sin(az),Math.cos(az)),el,zoom}

 }
 function apply(camera,center,dt,walk){
 if(reset){
 reset.elapsed+=dt
 const u=clamp(reset.elapsed/2,0,1),k=1-u*u*(3-2*u)
 dx=reset.dx*k;dy=reset.dy*k;pan=reset.pan*k;tilt=reset.tilt*k;az=reset.az*k;el=reset.el*k;zoom=reset.zoom**k
 if(u===1){reset=null;blend=0;return}
 }
 const held=reset||contacts.size||delay()===0||performance.now()-last<delay()*1000
 if(!held){
 const decay=Math.exp(-3*dt)
 pan=Math.atan2(Math.sin(pan),Math.cos(pan))*decay
 az=Math.atan2(Math.sin(az),Math.cos(az))*decay
 }
 if(!reset)blend+=((held?1:0)-blend)*(1-Math.exp(-(held?14:3)*dt))
 if(!held&&blend<.002){dx=dy=pan=tilt=az=el=blend=0;zoom=1;return}
 if(inside()){
 camera.rotateY(pan)
 camera.rotateX(tilt*blend)
 return
 }
 if(!az&&!el&&!dx&&!dy&&zoom===1){
 radius=camera.position.distanceTo(center)
 heading=Math.atan2(camera.position.x-center.x,camera.position.z-center.z)
 return
 }
 focus.copy(center);focus.y=walk?1.12:.94
 s.setFromVector3(delta.copy(camera.position).sub(focus))
 s.theta+=az;s.phi=clamp(s.phi+el*blend,Math.PI/4,1.56)
 s.radius=clamp(s.radius*Math.pow(zoom,blend),walk?1.6:3.4,180)
 radius=s.radius;heading=s.theta
 const wide=clamp((radius-18)/105,0,1)
 s.phi=clamp(s.phi-.85*wide,.21,1.56)
 const aim=camera.getWorldDirection(new T.Vector3()).multiplyScalar(camera.position.distanceTo(focus)+4).add(camera.position)
 camera.position.copy(focus).add(delta.setFromSpherical(s))
 const offset=new T.Vector3(dx*blend,0,dy*blend)
 camera.position.add(offset)
 camera.lookAt(aim.lerp(focus,blend*(reset?Math.min(1,(2-reset.elapsed)*1.5):1)).add(offset))
 }
 apply.home=()=>{contacts.clear();paired=false;reset=null;dx=dy=pan=tilt=az=el=blend=last=0;zoom=1}
 return apply
}
