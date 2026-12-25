import * as T from 'three'
import regions from './regions.cjs'
import atlas from './atlas.png'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {signal,warp} from './pilot.mjs'
export function district(x,z){return regions[Math.min(7,Math.max(0,Math.floor((x+320)/80)))*8+Math.min(7,Math.max(0,Math.floor((z+320)/80)))][0]}
export function world(S,box,rnd){
 const flags=[],roofs=[],lights=[]
 function roof(x,y,z,r,h,c,round=false){
 const geom=round?new T.SphereGeometry(r,14,7,0,Math.PI*2,0,Math.PI/2).scale(1,h/r,1):new T.ConeGeometry(r*1.414,h,4).rotateY(Math.PI/4).translate(0,h/2,0)
 const g=geom.toNonIndexed().translate(x,y,z),colors=[]
 for(let i=0;i<g.attributes.position.count;i++)colors.push(...new T.Color(c).toArray())
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));roofs.push(g)
 }
 function flag(x,y,z,angle,id){
 const g=new T.PlaneGeometry(7.6,5.7,4,1).rotateY(angle).translate(x,y,z),uv=g.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setXY(k,(id%8+.006+.988*uv.getX(k))/8,(7-Math.floor(id/8)+.006+.988*uv.getY(k))/8)
 flags.push(g)
 }
 for(let x=-320;x<=320;x+=80)for(let z=-320;z<=320;z+=80){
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
 for(let i=-280,id=0;i<=280;i+=80)for(let j=-280;j<=280;j+=80,id++){
 const [,style,wall,trim,floors]=regions[id],t=parseInt(trim,16)
 box(i,.09,j,60,.2,60,0xa69b98)
 for(let a of [-1,1])for(let b of [-1,1]){
 const x=i+a*13,z=j+b*13,w=16+rnd()*6,d=16+rnd()*6,h=9+3*Math.floor(rnd()*floors),facade=new T.Color('#'+wall).offsetHSL((rnd()-.5)*.045,0,rnd()*.16-.08).getHex()
 const glass=['needle','tower','garden'].includes(style),dark=glass?0x37658a:0x344256
 box(x,h/2,z,w,h,d,facade);box(x,h+.22,z,w+.45,.45,d+.45,t)
 for(let y=2;y<h;y+=3){
 if(glass||style==='balcony'||style==='pagoda'||style==='frame'||style==='garden')box(x,y+.92,z,w+1,.32,d+1,style==='garden'?0x267451:t)
 for(let k=-2;k<=2;k++){
 const c=rnd()<.23?0xffdb94:dark
 box(x+k*w/5,y,z+b*d/2,w/(glass?5.4:8),1.68,.22,c)
 box(x+a*w/2,y,z+k*d/5,.22,1.68,d/(glass?5.4:8),c)
 }}
 if(['arcade','frame','palace','balcony'].includes(style))for(let k=-3;k<=3;k++){
 box(x+w*k/6,h/2,z+b*d/2,.45,h,.6,style==='frame'?t:0xffe6c6)
 box(x+a*w/2,h/2,z+d*k/6,.6,h,.45,style==='frame'?t:0xffe6c6)}
 if(['gable','chalet','frame','mansard'].includes(style))roof(x,h,z,w/2+.6,style==='chalet'?8:5,t)
 if(['dome','palace'].includes(style)){roof(x,h,z,6,6,t,true);if(style==='palace')for(let k of [-1,1])roof(x+k*7,h,z,2.6,4,t,true)}
 if(style==='spire'||style==='needle'){box(x,h+3,z,7,6,7,facade);roof(x,h+6,z,4,12,t)}
 if(style==='pagoda')for(let k=0;k<3;k++){box(x,h+k*3,z,12-3*k,3,12-3*k,facade);roof(x,h+1+k*3,z,10-2*k,3,t)}
 if(style==='steps')for(let k=0;k<4;k++)box(x,h+1+2*k,z,w-4*k,2,d-3*k,t)
 if(style==='kasbah')for(let k=-4;k<=4;k++){box(x+k*2,h+1,z+b*d/2,1,2,1,t);box(x+a*w/2,h+1,z+k*2,1,2,1,t)}
 if(glass)for(let k of [-1,1])box(x+k*w*.4,h*.5,z,w*.17,h+3,d+.5,t)
 flag(x,5,z+b*(d/2+.69),b===1?0:Math.PI,id);flag(x+a*(w/2+.69),5,z,a*Math.PI/2,id)
 box(i+a*26,1.5,j+b*7,.46,3,.46,0x67442e);box(i+a*26,4,j+b*7,2.8,3,2.8,0x27845f)
 }}
 const tex=new T.TextureLoader().load(atlas);tex.colorSpace=T.SRGBColorSpace
 for(let [geos,mat] of [[flags,new T.MeshBasicMaterial({map:tex})],[roofs,new T.MeshLambertMaterial({vertexColors:true})]]){
 const geom=mergeGeometries(geos),p=geom.attributes.position
 for(let k=0;k<p.count;k++){const [x,z]=warp(p.getX(k),p.getZ(k));p.setXYZ(k,x,p.getY(k),z)}
 S.add(new T.Mesh(geom,mat))}
 return time=>{
 lights.forEach(({x,z,across},i)=>{let s=signal(x,z,across,time);for(let n=0;n<3;n++)lamps.setColorAt(i*3+n,colors[n===s?n:3])})
 lamps.instanceColor.needsUpdate=true
 }
}
