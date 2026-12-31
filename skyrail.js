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
export const corridor=(x,z)=>Math.abs(Math.abs(x)-400)<65&&Math.abs(z-400)<65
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
