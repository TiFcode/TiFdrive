import {nearCircle,junction} from './circles.mjs'
import {building,skyline} from './buildings.js'
import * as T from 'three'
import regions from './regions.cjs'
import atlas from './atlas.png'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {signal,warp} from './pilot.mjs'
export function district(x,z){return regions[Math.min(7,Math.max(0,Math.floor((x+320)/80)))*8+Math.min(7,Math.max(0,Math.floor((z+320)/80)))][0]}
export function world(S,box,rnd){
 skyline(S)
 for(let i=-720;i<=720;i+=160)for(let j=-720;j<=720;j+=160)
 if(Math.max(Math.abs(i),Math.abs(j))>320){
 box(i,.09,j,140,.2,140,0xc3b5a4)
 box(i,.19,j,124,.05,124,0x72a249)
 }
 const flags=[],lights=[]
 function flag(x,y,z,angle,id){
 const g=new T.PlaneGeometry(7.6,5.7,4,1).rotateY(angle).translate(x,y,z),uv=g.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setXY(k,(id%8+.006+.988*uv.getX(k))/8,(7-Math.floor(id/8)+.006+.988*uv.getY(k))/8)
 flags.push(g)
 }
 for(let x=-800;x<=800;x+=160)for(let z=-800;z<=800;z+=160){
 if(junction(x,z))continue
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
 for(const light of lights){const [x,z]=warp(light.a,light.b);light.bulbs=[0,1,2].map(n=>new T.Matrix4().makeTranslation(x,5.81-n*.81,z))}
 const colors=[0xff2137,0xffb000,0x17ff80,0x30313e].map(c=>new T.Color(c))
 const extra=Array(64).fill(4)
 function place(x,z,id,slot){
 if(nearCircle(x,z,29))return
 const [code,,wall,trim]=regions[id]
 building(S,id,x,z,wall,trim,code,slot)
 }
 function outside(x,z){
 const cell=t=>Math.max(0,Math.min(7,Math.floor((t+320)/80)))
 const a=cell(x),b=cell(z),id=Math.floor(a/2)*16+Math.floor(b/2)*4+a%2*2+b%2
 place(x,z,id,extra[id]++%4)
 }
 for(let side of [-1,1])for(let t=-784;t<=784;t+=32){

 outside(side*830,t);outside(t,side*830)
 }
 for(let i=-240,id=0;i<=240;i+=160)for(let j=-240;j<=240;j+=160){
 box(i,.09,j,140,.2,140,0xc3b5a4)
 box(i,.19,j,124,.05,124,0x72a249)
 for(let a of [-1,1])for(let b of [-1,1]){
 if(Math.abs(i)===80&&j===80){
 let slot=0
 for(const u of [45,15])for(const v of [45,15])place(Math.sign(i)*400+a*u,400+b*v,id,slot++)
 id++;continue
 }
 const x=i+a*33,z=j+b*33
 let slot=0;for(let u of [45,15])for(let v of [45,15])place(i+a*u,j+b*v,id,slot++)
 for(const [u,w,angle] of [[x,j+b*61,b===1?0:Math.PI],[i+a*61,z,a*Math.PI/2]]){
 box(u,4,w,.22,8,.22,0x343a4b)
 if(!nearCircle(u,w,12))flag(u,6,w,angle,id)
 }
 id++
 }}
 const tex=new T.TextureLoader().load(atlas);tex.colorSpace=T.SRGBColorSpace
 for(let [geos,mat] of [[flags,new T.MeshBasicMaterial({map:tex})]]){
 const geom=mergeGeometries(geos),p=geom.attributes.position
 for(let k=0;k<p.count;k++){const [x,z]=warp(p.getX(k),p.getZ(k));p.setXYZ(k,x,p.getY(k),z)}
 S.add(new T.Mesh(geom,mat))}
 const signs=[]
 for(const {x,z,across,a,b} of lights){
 const side=Math.sign(across?a-x:b-z)
 for(const end of [-1,1]){
 const u=x+(across?10*side:9.55*end),w=z+(across?9.55*end:10*side)
 box(u,1.3,w,.14,2.6,.14,0x243245)
 const [p,q]=warp(u,w),[l,m]=warp(x+(across?12*side:0),z+(across?0:12*side))
 signs.push({x,z,across,p,q,angle:Math.atan2(l-p,m-q)})
 }}
 const icons=[false,true].map(go=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d');ctx.fillStyle='#101828';ctx.fillRect(0,0,128,128)
 ctx.fillStyle=ctx.strokeStyle=go?'#36ff97':'#ff3842';ctx.lineWidth=11;ctx.lineCap='round'
 ctx.beginPath();ctx.arc(go?72:64,22,11,0,7);ctx.fill()
 for(const path of [go?[68,42,60,74,38,109]:[64,42,64,78,56,109],go?[60,74,85,108]:[64,78,72,109],go?[32,65,66,42,90,66]:[43,72,46,44,82,44,85,72]]){
 ctx.beginPath();for(let i=0;i<path.length;i+=2)ctx.lineTo(path[i],path[i+1]);ctx.stroke()}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1.05,1.05),new T.MeshBasicMaterial({map,side:T.DoubleSide}),signs.length)
 mesh.frustumCulled=false;S.add(mesh);return mesh
 })
 signs.forEach(o=>o.matrix=new T.Matrix4().makeRotationY(o.angle).setPosition(o.p,2.48,o.q))
 return (time,path,cx,cz)=>{
 icons.forEach(m=>m.count=0)
 for(const o of signs){
 if(Math.abs(o.x-cx)>180||Math.abs(o.z-cz)>180)continue
 const waiting=path?.cross&&o.x===path.i&&o.z===path.j
 const go=waiting?path.clear:signal(o.x,o.z,o.across,time)===0&&signal(o.x,o.z,!o.across,time)===2
 const m=icons[go?1:0];m.setMatrixAt(m.count++,o.matrix)
 }
 icons.forEach(m=>m.instanceMatrix.needsUpdate=true)
 lamps.count=0
 for(const {x,z,across,bulbs} of lights){
 if(Math.abs(x-cx)>200||Math.abs(z-cz)>200)continue
 const s=signal(x,z,across,time)
 for(let n=0;n<3;n++){
 lamps.setMatrixAt(lamps.count,bulbs[n])
 lamps.setColorAt(lamps.count++,colors[n===s?n:3])
 }
 }
 lamps.instanceMatrix.needsUpdate=true
 lamps.instanceColor.needsUpdate=true
 }
}
