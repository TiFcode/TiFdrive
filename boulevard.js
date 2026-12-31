import {passMove} from './overtake.mjs'
import {nearCircle} from './circles.mjs'
import * as T from 'three'
import {warp,move} from './pilot.mjs'
import {outside,guideRing} from './ring.mjs'
import {rejoin} from './comfort.mjs'
export function gardens(scene,box){
 let seed=8123
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const groups=new Map(),obj=new T.Object3D()
 const crown=new T.IcosahedronGeometry(1,1),p=crown.attributes.position
 for(let i=0;i<p.count;i++){
 const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.13*Math.sin(a*21+b*14+c*9)
 p.setXYZ(i,a*k,b*k,c*k)
 }
 crown.computeVertexNormals()
 const trunk=new T.CylinderGeometry(.65,1,1,7),disc=new T.CircleGeometry(1,15).rotateX(-Math.PI/2)
 function put(geo,x,y,z,w,h,d,color,r=0){
 if(nearCircle(x,z,25)||Math.abs(x)<151&&z>9&&z<151)return
 const key=[Math.floor(x/96),Math.floor(z/96),geo.id].join()
 if(!groups.has(key))groups.set(key,{geo,rows:[]})
 groups.get(key).rows.push([x,y,z,w,h,d,color,r])
 }
 for(let street=-320;street<=320;street+=160)for(let start=-320;start<320;start+=160)for(let side of [-1,1])for(let across of [0,1]){
 const at=(s,d)=>across?[start+s,street+side*d]:[street+side*d,start+s]
 for(const s of [25,41,61,78,94,119,135]){
 const [x,z]=warp(...at(s+rand()*3,16.9)),h=4.8+rand()*3.5,w=2.1+rand()*1.7
 const hue=.187+rand()*.125
 put(trunk,x,h*.4,z,.24,h*.8,.24,0x684630)
 for(let n=0;n<9;n++){
 const a=n*2.4,r=n===0?0:w*.6
 put(crown,x+r*Math.cos(a),h+(n===0?w*.68:rand()*1.6-.9),z+r*Math.sin(a),w*.72,w*(.76+rand()*.45),w*.71,new T.Color().setHSL(hue+rand()*.03,.4+rand()*.3,.19+rand()*.16),a)
 }
 for(let j=0;j<4;j++)put(disc,x+h*1.14+rand()*2,.24,z-h*.63+rand()*2,w*(1.55+rand()*.55),1,w*(.7+rand()*.29),0x111f36,.65)
 }
 for(let s=18;s<144;s+=2.4){
 if(s%31<6)continue
 const [x,z]=warp(...at(s,15))
 put(crown,x,.62,z,1.63,.65+rand()*.76,1.53,new T.Color().setHSL(.21+rand()*.08,.55,.21+rand()*.12),s)
 }
 for(const s of [19,69,105,141]){
 const [x,z]=at(s,10.45)
 box(x,2.95,z,.13,5.9,.13,0x273440)
 box(x,5.93,z,.56,.27,.56,0xfff8cf)
 box(x,6.12,z,.68,.11,.68,0x293449)
 }
 }
 const shade=new T.MeshBasicMaterial({color:0xffffff,opacity:.18,transparent:true,depthWrite:false})
 const mat=new T.MeshLambertMaterial()
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 leaf;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nleaf=(instanceMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader=`varying vec3 leaf;
 float speck(vec3 v){return fract(sin(dot(floor(v),vec3(73.1,42.7,125.3)))*4156.23);}
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float detail=.50+.34*speck(leaf*2.7)+.42*speck(leaf*7.)+.24*speck(leaf*16.);
 diffuseColor.rgb*=mix(detail,1.,smoothstep(25.,80.,length(vViewPosition)));`)
 }
 for(const {geo,rows} of groups.values()){
 const mesh=new T.InstancedMesh(geo,geo===disc?shade:mat,rows.length)
 rows.forEach(([x,y,z,w,h,d,c,r],n)=>{
 obj.position.set(x,y,z);obj.rotation.y=r;obj.scale.set(w,h,d);obj.updateMatrix()
 mesh.setMatrixAt(n,obj.matrix);mesh.setColorAt(n,new T.Color(c))
 })
 mesh.computeBoundingSphere();mesh.userData.garden=true;scene.add(mesh)
 }
}
export function pathRibbon(scene){
 const geo=new T.BufferGeometry(),buf=new T.BufferAttribute(new Float32Array(66*3),3),idx=[],colors=[]
 for(let i=0;i<33;i++){
 const k=i*2
 if(i<32)idx.push(k,k+1,k+2,k+1,k+3,k+2)
 for(let j=0;j<2;j++)colors.push(.02,.42,1,.72*(1-i/33))
 }
 geo.setIndex(idx);geo.setAttribute('position',buf);geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 const strip=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}))
 scene.add(strip);strip.frustumCulled=false;strip.name="guidance"
 return (x,z,y,pilot,v,enabled,manual,steer,back,pull)=>{
 strip.visible=enabled
 if(!enabled)return
 const q={...pilot,x,z,y,arc:pilot.arc&&{...pilot.arc},ring:pilot.ring&&{...pilot.ring}}
 const ds=back?-1:1
 let count=0
 for(let i=0;i<=32;i++){
 if(Math.max(Math.abs(q.x),Math.abs(q.z))>809)break
 for(let j=0;j<2;j++){
 const t=(j?1:-1)*1.12,[a,b]=warp(q.x+t*Math.cos(q.y),q.z+t*Math.sin(q.y))
 buf.setXYZ(2*i+j,a,.105,b)
 }
 count=i
 if(pull?.path){
 const p=pull.path[Math.floor(pull.cursor)+(i+1)*6]
 if(p){q.x=p.a;q.z=p.z;q.y=p.y;continue}
 move(q,.5,0);continue
 }
 if(q.pass)passMove(q,1)
 else if(manual&&!pull){
 q.y+=ds*Math.tan(steer)/2.875;move(q,ds,0)
 }else if(outside(q.x,q.z)||q.ring){
 q.align=null
 for(let k=0;k<5;k++)guideRing(q,ds*.2)
 }else if(q.align)rejoin(q,ds)
 else move(q,ds,0)
 }
 geo.setDrawRange(0,count*6);buf.needsUpdate=true
 }
}
// Cluster the imported Highland's vertices once in vehicle space for distant traffic.
export function distantCars(model,palette){
 model.updateMatrixWorld(true)
 const v=new T.Vector3(),pos=[],col=[],idx=[]
 model.traverse(o=>{
 if(!o.isMesh)return
 const geo=o.geometry,points=geo.attributes.position,cache=new Map(),ids=[]
 const body=/doorl2sub11|hoodsub00021/i.test(o.material.name)
 const color=body?new T.Color(1,1,1):new T.Color(/window|cockpit/i.test(o.material.name)?0x172b3b:0x242934)
 for(let i=0;i<points.count;i++){
 v.fromBufferAttribute(points,i).applyMatrix4(o.matrixWorld)
 const key=[v.x,v.y,v.z].map(t=>Math.round(t*6)).join()
 if(!cache.has(key)){cache.set(key,pos.length/3);pos.push(v.x,v.y,v.z);col.push(...color.toArray())}
 ids.push(cache.get(key))
 }
 const indices=geo.index?.array||ids.map((_,i)=>i)
 for(let k=0;k<indices.length;k+=3){
 const a=ids[indices[k]],b=ids[indices[k+1]],c=ids[indices[k+2]]
 if(a!==b&&b!==c&&a!==c)idx.push(a,b,c)
 }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals()
 return palette.map(color=>new T.Mesh(geo,new T.MeshLambertMaterial({color,vertexColors:true,side:T.DoubleSide})))
}
