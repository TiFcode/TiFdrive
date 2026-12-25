import {building} from './buildings.js'
import * as T from 'three'
import regions from './regions.cjs'
import atlas from './atlas.png'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {signal,warp} from './pilot.mjs'
export function district(x,z){return regions[Math.min(7,Math.max(0,Math.floor((x+320)/80)))*8+Math.min(7,Math.max(0,Math.floor((z+320)/80)))][0]}
export function world(S,box,rnd){
 const flags=[],lights=[]
 function flag(x,y,z,angle,id){
 const g=new T.PlaneGeometry(7.6,5.7,4,1).rotateY(angle).translate(x,y,z),uv=g.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setXY(k,(id%8+.006+.988*uv.getX(k))/8,(7-Math.floor(id/8)+.006+.988*uv.getY(k))/8)
 flags.push(g)
 }
 for(let x=-320;x<=320;x+=160)for(let z=-320;z<=320;z+=160){
 for(let side of [-1,1])for(let across of [0,1]){
 const at=(l,y,d,w,h,b,c)=>across?box(x+d*side,y,z-l*side,b,h,w,c):box(x+l*side,y,z+d*side,w,h,b,c)
 for(let k=-7;k<=7;k+=2)at(k,.026,12,1.1,.02,3.3,0xf4efe7)
 at(4,.03,15,7.8,.025,.42,0xffffff)
 at(9.4,2.9,10,.21,5.8,.21,0x243245);at(7,5.65,10,5,.2,.2,0x172236)
 at(5,5,10,1.03,2.7,.58,0x111627)
 lights.push({x,z,across,a:x+(across?10.33:5)*side,b:z+(across?-5:10.33)*side})
 }}
 const lamps=new T.InstancedMesh(new T.SphereGeometry(.355,8,6),new T.MeshBasicMaterial(),lights.length*3)
 lamps.frustumCulled=false;S.add(lamps)
 lights.forEach(({a,b},i)=>{let [x,z]=warp(a,b);for(let n=0;n<3;n++)lamps.setMatrixAt(3*i+n,new T.Matrix4().makeTranslation(x,5.81-n*.81,z))})
 const colors=[0xff2137,0xffb000,0x17ff80,0x30313e].map(c=>new T.Color(c))
 let serial=0
 function place(x,z){
 const k=serial++*107%336
 building(S,k,x,z,regions[k%64][2],regions[k%64][3])
 }
 for(let side of [-1,1])for(let t=-304;t<=304;t+=32){
 place(side*350,t);place(t,side*350)
 }
 for(let i=-240,id=0;i<=240;i+=160)for(let j=-240;j<=240;j+=160){
 box(i,.09,j,140,.2,140,0xb1aaa3)
 box(i,.19,j,124,.05,124,0x699661)
 for(let a of [-1,1])for(let b of [-1,1]){
 const x=i+a*33,z=j+b*33
 for(let u of [15,45])for(let v of [15,45])place(i+a*u,j+b*v)
 for(const [u,w,angle] of [[x,j+b*61,b===1?0:Math.PI],[i+a*61,z,a*Math.PI/2]]){
 box(u,4,w,.22,8,.22,0x343a4b)
 flag(u,6,w,angle,id)
 }
 for(let n of [-3]){
 box(x+n,2,j+b*58,.6,4,.6,0x644231);box(x+n,5,j+b*58,4,5,4,0x307043)
 }
 id++
 }}
 const tex=new T.TextureLoader().load(atlas);tex.colorSpace=T.SRGBColorSpace
 for(let [geos,mat] of [[flags,new T.MeshBasicMaterial({map:tex})]]){
 const geom=mergeGeometries(geos),p=geom.attributes.position
 for(let k=0;k<p.count;k++){const [x,z]=warp(p.getX(k),p.getZ(k));p.setXYZ(k,x,p.getY(k),z)}
 S.add(new T.Mesh(geom,mat))}
 return time=>{
 lights.forEach(({x,z,across},i)=>{let s=signal(x,z,across,time);for(let n=0;n<3;n++)lamps.setColorAt(i*3+n,colors[n===s?n:3])})
 lamps.instanceColor.needsUpdate=true
 }
}
