import {corridor} from "./skyrail.js"
import models from './city-models.json'
const lookup=new Map(models.map(g=>[g.country+g.slot,g]))
export const cityName=code=>lookup.get(code+0).city
import * as T from 'three'
import {nearCircle} from './circles.mjs'
import {warp} from './pilot.mjs'
const roofs=[require('./surfaces/clay_roof_tiles.jpg'),require('./surfaces/grey_roof_tiles.jpg'),require('./surfaces/red_slate_roof_tiles_01.jpg')]

function texture(url,color=true){
 const tex=new T.TextureLoader().load(url)
 if(color)tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 return tex
}
function regionalStyle(code,slot){
 const options=[
 ['fr at ch be cz hu ro pl ua de','070135'],
 ['es pt it hr gr tr','337805'],
 ['ma tn dz eg ae qa om sa ir uz','445832'],
 ['jp cn kr tw vn','662586'],
 ['in np bt lk th my sg id ph','885642'],
 ['gb ie nl dk no fi se is us ca','110625'],
 ['au nz mx cu br ar pe cl co za ke et gh ng','585632']
 ].find(([list])=>list.split(' ').includes(code))[1]
 return Number(options[slot%options.length])
}
const finishes=['marble_01','red_brick','white_plaster_02','sandstone_blocks_04','yellow_brick','plastered_wall_02','brick_wall_001','marble_01','white_plaster_02']
const walls=[require('./surfaces/marble_01.jpg'),require('./surfaces/red_brick.jpg'),require('./surfaces/white_plaster_02.jpg'),require('./surfaces/sandstone_blocks_04.jpg'),require('./surfaces/yellow_brick.jpg'),require('./surfaces/plastered_wall_02.jpg'),require('./surfaces/brick_wall_001.jpg')].map(url=>texture(url))
const masonry=finishes.map((_,style)=>{
 const mat=new T.MeshStandardMaterial({map:walls[[0,1,2,3,4,5,6,0,2][style]],roughness:.79,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'facade-'+style
 mat.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 #ifdef USE_INSTANCING
 float width=abs(normal.x)>.5?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz);
 vMapUv=uv*vec2(max(1.,floor(width/12.+.5)),max(1.,floor(length(instanceMatrix[1].xyz)/3.45+.5)));
 #endif`)
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 vec2 st=vMapUv*vec2(${[4,5,4,3,4,5,4,5,4][style]}.,1.);
 vec2 panel=fract(st)-.5;
 float level=floor(st.y);
 float randomPane=fract(sin(dot(floor(st),vec2(23.7,51.4)))*443.3);
 vec2 dims=vec2(${[.32,.29,.45,.28,.33,.4,.32,.44,.38][style]},level<.5?.43:${style%3===2?.41:.335});
 vec2 edge=abs(panel)-dims;
 float win=max(edge.x,edge.y);
 ${[0,3,4,6].includes(style)?'if(panel.y>.11)win=max(win,length(vec2(panel.x*.72,panel.y-.11))-dims.x*.72);':''}
 float aa=clamp(fwidth(st.x)+fwidth(st.y),.004,.095)*.55;
 vec3 stone=texture2D(map,vMapUv*vec2(2.8,.72)).rgb;
 vec3 frame=vec3(.75,.68,.54);
 vec3 wall=mix(stone,frame,1.-smoothstep(.017,.04,win));
 float ledge=smoothstep(.441,.46,abs(panel.y));
 wall=mix(wall,vec3(.65,.61,.53),ledge*.78);
 vec3 skyGlass=mix(vec3(.035,.088,.12),vec3(.29,.52,.65),clamp(.24+panel.y*.62+.48*randomPane+.024*level,0.,1.));
 if(randomPane>.88)skyGlass=vec3(.76,.52,.29);
 float bars=min(abs(panel.x),abs(panel.y-.14));
 vec3 pane=mix(vec3(.043,.061,.071),skyGlass,smoothstep(.008,.017+aa,bars)*smoothstep(.0,.034+aa,-win));
 float glass=1.-smoothstep(-aa,aa,win);
 diffuseColor.rgb*=mix(wall,pane,glass);
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.82,.22,glass);')
 }
 return mat
})
const originals=masonry.map(mat=>{const m=mat.clone();m.vertexColors=true;m.onBeforeCompile=mat.onBeforeCompile;m.customProgramCacheKey=mat.customProgramCacheKey;return m})
const tiles=roofs.map(url=>new T.MeshStandardMaterial({map:texture(url),roughness:.85,side:T.DoubleSide,vertexColors:true}))
export function building(S,id,x,z,wall,trim,code,slot){
 const {v,f}=lookup.get(code+slot), points=v.map(([a,b,c])=>new T.Vector3(a,c,-b))
 const bounds=new T.Box3().setFromPoints(points),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 center.y=bounds.min.y
 const scale=Math.min(26/Math.max(size.x,size.z),43/size.y)
 const [a,b]=warp(x,z)
 for(const p of points){
 p.sub(center).multiplyScalar(scale)
 const [u,w]=warp(x+p.x,z+p.z)
 p.x=u-a;p.z=w-b
 }
 const pos=[],col=[],uv=[],order=[[],[]]
 const style=regionalStyle(code,slot)
 const height=size.y*scale,period=height/Math.max(1,Math.round(height/3.5))
 for(const face of f){
 const normal=new T.Vector3()
 const ring=face[0]
 ring.forEach((i,k)=>normal.add(new T.Vector3().crossVectors(points[i],points[ring[(k+1)%ring.length]])))
 normal.normalize()
 const roof=Math.abs(normal.y)>.15
 const u=new T.Vector3().crossVectors(normal,Math.abs(normal.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),w=new T.Vector3().crossVectors(normal,u)
 const loops=face.map(r=>r.map(i=>new T.Vector2(points[i].dot(u),points[i].dot(w))))
 const ends=ring.map(i=>points[i].dot(u)),left=Math.min(...ends),width=Math.max(...ends)-left
 const repeat=width>8?width/Math.max(1,Math.round(width/14)):14
 const indices=face.flat(),color=roof?new T.Color(1,1,1):new T.Color('#'+wall).lerp(new T.Color(1,1,1),.84).multiplyScalar(.82)
 for(const tri of T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)))for(let i of tri){
 const p=points[indices[i]]
 order[roof?1:0].push(pos.length/3)
 if(roof)uv.push(p.dot(u)/6,p.dot(w)/6)
 else uv.push((p.dot(u)-left)/repeat,p.y/period)
 pos.push(p.x,p.y,p.z);col.push(...color.toArray())
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(order.flat());geo.addGroup(0,order[0].length,0);geo.addGroup(order[0].length,order[1].length,1)
 const mat=[originals[style],tiles[Math.floor(id/4)%tiles.length]]
 const mesh=new T.Mesh(geo,mat)
 mesh.userData.site=code+slot;mesh.position.set(a,.23,b);S.add(mesh)
}

// Fabricate local ensembles, then instance common components by material and district.
export function skyline(scene){
 const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,16),dome=new T.SphereGeometry(.5,16,8,0,2*Math.PI,0,Math.PI/2),spire=new T.ConeGeometry(.5,1,8)
 const cornice=new T.MeshStandardMaterial({map:walls[0],roughness:.74})
 const bronze=new T.MeshStandardMaterial({metalness:.48,roughness:.37})
 const slate=new T.MeshStandardMaterial({map:texture(roofs[1]),roughness:.7})
 const groups=new Map(),obj=new T.Object3D()
 let seed=36501
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function piece(geo,mat,x,y,z,w,h,d,c,rot=0){
 const key=[Math.floor(x/400),Math.floor(z/400),geo.id,mat.id].join()
 if(!groups.has(key))groups.set(key,{geo,mat,rows:[]})
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=rot;obj.updateMatrix()
 groups.get(key).rows.push([obj.matrix.clone(),new T.Color(c)])
 }
 function palace(x,z,h,w){
 const kind=Math.floor(rand()*7),style=Math.floor(rand()*9),facade=masonry[style]
 const tint=[0xfff9f0,0xffd5ac,0xe3f6ff,0xffffee,0xffedda,0xe4faf4][Math.floor(rand()*6)]
 const metal=[0x40867e,0xc7994e,0x405972,0xb55c37][Math.floor(rand()*4)]
 const trim=0xfff6df
 const tier=(y,height,width,depth,rot=0,geo=cube)=>{
 piece(geo,facade,x,y+height/2,z,width,height,depth,tint,rot)
 piece(geo,cornice,x,y+height,z,width+.65,.38,depth+.65,trim,rot)
 }
 const floors=Math.max(4,Math.round(h/3.5))
 const H=floors*3.5
 if(kind===0||kind===1){
 const levels=Math.min(5,Math.floor(floors/2))
 for(let i=0;i<levels;i++){
 const size=w*(1-i*(kind?.075:.125))
 tier(i*H/levels,H/levels,size,size,kind?i*.105:0)
 }
 piece(spire,bronze,x,H+3,z,3,6,3,metal)
 }else if(kind===2){
 tier(0,H,w,w,0,drum)
 for(let i=1;i<floors;i++)piece(drum,cornice,x,i*3.5,z,w+1,.22,w+1,trim)
 piece(dome,bronze,x,H,z,w*.88,12,w*.88,metal)
 }else{
 tier(0,H,w,w)
 const top=H+1.6
 for(const a of [-1,1])for(const b of [-1,1]){
 const u=x+a*(w*.5-.78),v=z+b*(w*.5-.78)
 if(kind===3){
 piece(drum,facade,u,top/2,v,3.8,top,3.8,tint)
 piece(spire,bronze,u,top+2.6,v,4.2,5.2,4.2,metal)
 }else piece(cube,cornice,u,H/2,v,2.1,H+.25,2.1,trim)
 }
 if(kind===4){
 for(let i=1;i<floors;i+=2)piece(cube,cornice,x,i*3.5,z,w+1.15,.22,w+1.15,trim)
 tier(H,3.5,w*.68,w*.68)
 piece(dome,bronze,x,H+3.5,z,w*.58,8,w*.58,metal)
 }else if(kind===5){
 for(let i=-1;i<=1;i++)for(let side of [-1,1]){
 piece(cube,bronze,x+w*.25*i,H/2,z+side*w*.5,.31,H+1,.54,metal)
 piece(cube,bronze,x+side*w*.5,H/2,z+w*.25*i,.54,H+1,.31,metal)
 }
 tier(H,3.5,w*.57,w*.57)
 }else{
 piece(spire,slate,x,H+2.5,z,w*1.14,5,w*1.14,0xffffff,Math.PI/8)
 piece(cube,cornice,x,3.5,z,w+1.5,.48,w+1.5,trim)
 }
 }
 }
 for(const sign of [-1,1])for(const axis of [0,1])for(let row=0;row<2;row++)
 for(let i=-35;i<=35;i++){
 const t=i*24+row*12,d=sign*(860+row*35)
 palace(axis?t:d,axis?d:t,14+row*21+rand()*22,18)
 }
 for(let i=-720;i<=720;i+=160)for(let j=-720;j<=720;j+=160){
 if(Math.max(Math.abs(i),Math.abs(j))<320)continue
 for(let a=-48;a<=48;a+=32)for(let b=-48;b<=48;b+=32){
 const x=i+a,z=j+b
 if(nearCircle(x,z,29))continue
 const [u,w]=warp(x,z)
 if(corridor(u,w)||(Math.abs(a)<30&&Math.abs(b)<30))continue
 palace(u,w,12+rand()*30,17+rand()*4)
 }}
 for(const {geo,mat,rows} of groups.values()){
 const g=new T.InstancedMesh(geo,mat,rows.length)
 rows.forEach(([matrix,color],i)=>{g.setMatrixAt(i,matrix);g.setColorAt(i,color)})
 g.computeBoundingSphere();g.userData.skyline=true;scene.add(g)
 }
}
