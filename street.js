import * as T from 'three'
import {warp,heading} from './pilot.mjs'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function crowdRenderer(scene){
 const mesh=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshLambertMaterial(),6000)
 mesh.frustumCulled=false;scene.add(mesh)
 const root=new T.Object3D(),part=new T.Object3D();root.add(part)
 return people=>{
 let n=0
 function pod(x,y,z,a,b,c,r,color){
 part.position.set(x,y,z);part.scale.set(a,b,c);part.rotation.x=r;part.updateMatrixWorld()
 mesh.setMatrixAt(n,part.matrixWorld);mesh.setColorAt(n++,color)
 }
 for(let {a,c,r,b,step,lift=0} of people.slice(0,480)){
 const [x,z]=warp(a,c),s=step??(b.pair!=null?0:Math.sin(b.s*4))
 root.position.set(x,.19+lift,z);root.rotation.y=-heading(a,c,r);root.updateMatrixWorld()
 let [light,dark]=b.colors
 pod(0,1.66,0,.135,.17,.15,0,light);pod(0,1.66,-.064,.127,.148,.118,0,dark)
 pod(0,1.32,0,.231,.25,.145,0,light);pod(0,1.06,0,.18,.18,.11,0,dark)
 for(let k of [-1,1]){
 pod(k*.24,1.25,-k*s*.07,.069,.22,.076,k*s*.34,dark)
 pod(k*.24,.94,-k*s*.19,.067,.2,.08,k*s*.36,light)
 pod(k*.105,.73,k*s*.09,.093,.265,.094,-k*s*.36,light)
 pod(k*.105,.29,k*s*.22,.078,.274,.087,-k*s*.29,dark)}
 }
 mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(n)mesh.instanceColor.needsUpdate=true
 }}
export function bikeModel(rider){
 const parts=[]
 function piece(g,x,y,z,c,r=0,rx=0){
 g=g.toNonIndexed().rotateZ(r).rotateX(rx).translate(x,y,z)
 let color=new T.Color(c),cols=[]
 for(let i=0;i<g.attributes.position.count;i++)cols.push(...color.toArray())
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));parts.push(g)
 }
 const dark=0x171f2a,red=0xe63c24,metal=0xaac0ca
 const box=(x,y,z,w,h,d,c,rx)=>piece(new T.BoxGeometry(w,h,d),x,y,z,c,0,rx)
 for(let s of [-1,1]){
 piece(new T.TorusGeometry(.245,.083,7,16).rotateY(Math.PI/2),0,.34,s*.75,dark)
 piece(new T.CylinderGeometry(.18,.18,.14,14),0,.34,s*.75,metal,Math.PI/2)
 box(0,.52,s*.59,.12,.58,.1,metal,s>0?-.63:.32)
 }
 box(0,.58,0,.42,.49,.8,dark);box(0,.87,-.2,.46,.34,.73,red,.14)
 box(0,.87,.4,.42,.14,.66,dark,-.12);box(0,.93,.73,.32,.11,.08,0xff1523)
 box(0,1.01,-.65,.32,.2,.17,0xffffbf);box(0,1.12,-.57,.82,.055,.09,dark)
 if(rider){
 box(0,1.27,.05,.47,.65,.31,0x195397,-.32)
 piece(new T.SphereGeometry(.21,12,10),0,1.75,-.12,0xffc143)
 box(0,1.76,-.266,.36,.15,.15,dark)
 for(let s of [-1,1]){
 box(.26*s,1.29,-.34,.14,.14,.69,dark,-.45)
 box(.26*s,.85,.05,.16,.17,.56,dark,.24)
 box(.26*s,.6,-.08,.14,.51,.18,dark,-.35)}
 }else box(.18,.28,.1,.06,.65,.06,metal)
 return new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}))
}
