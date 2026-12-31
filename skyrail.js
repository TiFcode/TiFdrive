import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import stone from './surfaces/marble_01.jpg'
import {warp} from './pilot.mjs'
const ceramic=new T.TextureLoader().load(stone)
ceramic.wrapS=ceramic.wrapT=T.RepeatWrapping;ceramic.repeat.set(3,5);ceramic.colorSpace=T.SRGBColorSpace
const materials=[
 new T.MeshStandardMaterial({map:ceramic,color:0xfff9e9}),
 new T.MeshStandardMaterial({color:0x183352,metalness:.45,roughness:.27}),
 new T.MeshStandardMaterial({color:0x378ca9,metalness:.52,roughness:.19}),
 ...[0xf5b73f,0x24eeeb,0xfef5d0,0xe64240,0x1aa496].map(color=>new T.MeshBasicMaterial({color}))
]
const transitPaint=new T.MeshLambertMaterial({vertexColors:true})
function kit(parent){
 const parts=materials.map(()=>[])
 function put(i,x,y,z,w,h,d,angle=0,geo=new T.BoxGeometry()){
 geo.scale(w,h,d);geo.rotateZ(angle);geo.translate(x,y,z);parts[i].push(geo)
 }
 function build(){
 const batch=[]
 parts.forEach((list,k)=>{
 if(!list.length)return
 const geo=mergeGeometries(list)
 if(k===0&&parent.parent){
 const skin=new T.Mesh(geo,materials[0]);skin.updateMatrix();skin.matrixAutoUpdate=false;parent.add(skin)
 for(const item of list)item.dispose()
 return
 }
 const rgb=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3)
 const {r,g,b}=materials[k].color
 for(let i=0;i<rgb.count;i++)rgb.setXYZ(i,r,g,b)
 geo.setAttribute("color",rgb);batch.push(geo)
 for(const item of list)item.dispose()
 })
 if(batch.length){
 const mesh=new T.Mesh(mergeGeometries(batch),transitPaint)
 mesh.updateMatrix();mesh.matrixAutoUpdate=false;parent.add(mesh)
 for(const geo of batch)geo.dispose()
 }
 }
 return {put,build}
}
function shuttle(color){
 const root=new T.Group(),{put,build}=kit(root)
 for(const x of [-12,0,12]){
 put(0,x,0,0,11.65,3,3.1)
 put(1,x,0,0,11.77,1.74,3.18)
 put(color,x,-1.06,0,11.7,.37,3.22)
 put(1,x,2.1,0,6,1.3,1)
 for(const side of [-1,1]){
 for(let i=-2;i<=2;i++)put(2,x+i*2.15,.06,side*1.61,1.87,1.33,.06)
 put(4,x,-1.51,side*1.3,11.3,.09,.19)
 put(5,x+5.88,-1,side*1.1,.12,.33,.41)
 }
 }
 build();return root
}
export function skyrail(scene){
 const trains=[],lines=[]
 for(const [across,line,h,color] of [[true,-400,21,6],[true,400,21,3],[false,-400,32,7],[false,400,32,6],[true,560,54,7]]){
 const root=new T.Group();scene.add(root);lines.push({root,across,line})
 root.position.set(across?0:line,h,across?line:0)
 root.rotation.y=across?0:-Math.PI/2
 const {put,build}=kit(root)
 for(const side of [-1,1]){
 put(1,0,3.15,side*2.45,1640,1.2,1.8)
 put(4,0,2.56,side*2.45,1640,.09,1.52)
 const sample=shuttle(color)
 for(let n=0;n<5;n++){
 const train=sample.clone();train.rotation.y=side<0?Math.PI:0;root.add(train)
 trains.push({train,side,n,line,across})
 }
 }
 for(let t=-720;t<=720;t+=160){
 // A clear central slot suspends the carriages under a covered station.
 if(Math.abs(line)===80&&Math.abs(t)<320)continue
 for(const sign of [-1,1]){
 put(0,t,-h/2+2,sign*7.8,9,h+4,4)
 put(2,t,-h/2+2,sign*7.8,9.3,h+3,3.3)
 for(let f=4;f<h;f+=4)put(0,t,f-h,sign*7.8,9.7,.23,4.4)
 }
 put(0,t,5,0,14,2.5,22)
 put(color,t,5,0,14.2,.43,22.4)
 // Offset stacked glass galleries hang out over the rail corridor.
 for(let j=0;j<4;j++){
 const u=t+Math.sin(j*1.6+t)*5
 put(2,u,8+j*4,0,18,3.95,21)
 put(0,u,10+j*4,0,19,.48,22)
 for(let k=-2;k<=2;k++)put(1,u+k*4,8+j*4,0,.26,3.8,21.2)
 }
 put(color,t,27,0,1,1,1,0,new T.TorusGeometry(4,.42,6,32))
 }
 build()
 }
 return (time,camera,wide)=>{
 const limit=285+wide*240
 for(const {root,line,across} of lines)root.visible=Math.abs((across?camera.z:camera.x)-line)<limit
 for(const {train,side,n,line,across} of trains){
 const t=((time*17+line+1600+n*320)%1600-800)*side
 train.visible=Math.abs(t-(across?camera.x:camera.z))<limit
 if(train.visible)train.position.set(t,0,side*2.45)
 }
 }
}
// Street-spanning sky lounges at the centres of blocks, never at junctions.
export function bridges(scene){
 for(const axis of [0,1])for(const line of [-640,-320,0,320,640])for(const t of [-560,-240,240,560]){
 if(line===0&&t===-240)continue
 const [x,z]=warp(axis?t:line,axis?line:t)
 const root=new T.Group();scene.add(root);root.position.set(x,0,z);root.rotation.y=axis?Math.PI/2:0
 const {put,build}=kit(root),h=19+Math.abs(line+t)%9
 for(const side of [-1,1]){
 put(0,side*20,h/2,0,4,h,6)
 put(1,side*20,h/2,0,2.4,h,6.2)
 put(3,side*20,h/2,0,.34,h,6.3)
 put(0,side*14,h-3,0,14,1.5,4,side*-.52)
 }
 put(2,0,h+2,0,45,6,7)
 for(let i=-10;i<=10;i++)put(1,i*2,h+2,0,.18,6,7.15)
 for(const v of [-1,1]){
 put(0,0,h+2+v*3,0,46,.6,8)
 put(4,0,h+2+v*3,0,46.1,.14,8.1)
 }
 build()
 }
}

import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {nearCircle} from './circles.mjs'
const ids=[9,63,65,108,225,226,227,252,253,259,278,306]
export const corridor=(x,z)=>Math.abs(Math.abs(x)-400)<24||Math.abs(Math.abs(z)-400)<24||Math.abs(z-560)<24
export function heritage(scene){
 const lots=[],assets=new Map(),loader=new GLTFLoader()
 for(let i=-720;i<=720;i+=160)for(let j=-720;j<=720;j+=160){
 const [x,z]=warp(i,j)
 if(corridor(x,z)||nearCircle(i,j,32)||Math.max(Math.abs(i),Math.abs(j))<320)continue
 lots.push({x,z,id:ids[(lots.length*7)%ids.length]})
 }
 let next=-1,loading=false
 return (time,x,z)=>{
 if(time<next&&time>next-1)return
 next=time+.35
 lots.sort((a,b)=>(a.x-x)**2+(a.z-z)**2-(b.x-x)**2-(b.z-z)**2)
 for(const lot of lots){
 const d=Math.hypot(x-lot.x,z-lot.z)
 if(lot.model){lot.model.visible=d<360;continue}
 if(d>225||lot.pending||loading||time<lot.retry)continue
 loading=true
 lot.pending=true
 if(!assets.has(lot.id))assets.set(lot.id,loader.loadAsync('places/scan'+lot.id+'.glb'))
 assets.get(lot.id).then(({scene:m})=>{
 const model=m.clone(),bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 model.position.sub(new T.Vector3(center.x,bounds.min.y,center.z))
 const root=new T.Group();root.add(model);root.scale.setScalar(44/Math.max(size.x,size.z))
 root.position.set(lot.x,.19,lot.z);root.name='heritage-'+lot.id;scene.add(root);lot.model=root
 }).catch(e=>{assets.delete(lot.id);lot.pending=false;lot.retry=time+20;console.warn(e)}).finally(()=>{loading=false})
 }
 }
}
