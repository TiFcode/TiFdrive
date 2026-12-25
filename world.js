import {building,skyline} from './buildings.js'
import * as T from 'three'
import regions from './regions.cjs'
import atlas from './atlas.png'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {signal,warp} from './pilot.mjs'
export function district(x,z){return regions[Math.min(7,Math.max(0,Math.floor((x+320)/80)))*8+Math.min(7,Math.max(0,Math.floor((z+320)/80)))][0]}
export function world(S,box,rnd){
 skyline(S)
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
 const extra=Array(64).fill(4)
 function place(x,z,id,slot){
 const [code,,wall,trim]=regions[id]
 building(S,id,x,z,wall,trim,code,slot)
 }
 function outside(x,z){
 const cell=t=>Math.max(0,Math.min(7,Math.floor((t+320)/80)))
 const a=cell(x),b=cell(z),id=Math.floor(a/2)*16+Math.floor(b/2)*4+a%2*2+b%2
 place(x,z,id,extra[id]++)
 }
 for(let side of [-1,1])for(let t=-304;t<=304;t+=32){
 outside(side*350,t);outside(t,side*350)
 }
 for(let i=-240,id=0;i<=240;i+=160)for(let j=-240;j<=240;j+=160){
 box(i,.09,j,140,.2,140,0xc3b5a4)
 box(i,.19,j,124,.05,124,0x72a249)
 for(let a of [-1,1])for(let b of [-1,1]){
 const x=i+a*33,z=j+b*33
 let slot=0;for(let u of [45,15])for(let v of [45,15])place(i+a*u,j+b*v,id,slot++)
 for(const [u,w,angle] of [[x,j+b*61,b===1?0:Math.PI],[i+a*61,z,a*Math.PI/2]]){
 box(u,4,w,.22,8,.22,0x343a4b)
 flag(u,6,w,angle,id)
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
