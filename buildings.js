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
const atlas=texture(require('./surfaces/streets.png'))
atlas.anisotropy=8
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
const masonry=Array.from({length:9},(_,style)=>{
 const mat=new T.MeshStandardMaterial({map:atlas,roughness:.8,metalness:.02,side:T.DoubleSide,vertexColors:true})
 mat.customProgramCacheKey=()=> 'street-'+style
 mat.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
  vec2 coord=vMapUv;
  float floorY=coord.y<1.?coord.y*.225:.234+fract((coord.y-1.)/3.)*.743;
  vec2 tile=vec2(${style%3}.,${2-Math.floor(style/3)}.);
  vec2 st=(tile+vec2(.009+.982*fract(coord.x),.008+floorY))/3.;
  vec3 wall=textureGrad(map,st,dFdx(coord)*vec2(.33,.081),dFdy(coord)*vec2(.33,.081)).rgb;
  float lum=dot(wall,vec3(.2126,.7152,.0722));
  float glass=(1.-smoothstep(.05,.21,lum))*smoothstep(.002,.021,lum);
  float occlusion=mix(.57,1.,smoothstep(.0,.68,coord.y));
  diffuseColor.rgb*=wall*occlusion;
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.86,.21,glass);')
 }
 return mat
})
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
 const mat=[masonry[style],tiles[Math.floor(id/4)%tiles.length]]
 const mesh=new T.Mesh(geo,mat)
 mesh.userData.site=code+slot;mesh.position.set(a,.23,b);S.add(mesh)
}

// Two staggered rows outside the playable streets, drawn in batches.
export function skyline(scene){
 const geometry=new T.BoxGeometry(),uv=geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*10)
 const batches=masonry.map(()=>[]),dummy=new T.Object3D()
 let n=0
 for(const sign of [-1,1])for(const axis of [0,1])for(let row=0;row<2;row++){
 for(let i=-36;i<=36;i++){
 const t=i*24+row*12,d=sign*(860+row*35)

 const [x,z]=warp(axis?t:d,axis?d:t)
 const h=14+row*21+((n*17)%23)
 dummy.position.set(x,h/2,z);dummy.scale.set(23,h,23);dummy.rotation.y=.07*Math.sin(n)
 dummy.updateMatrix();batches[n++%9].push(dummy.matrix.clone())
 }}
 for(let i=-720;i<=720;i+=160)for(let j=-720;j<=720;j+=160){
 if(Math.max(Math.abs(i),Math.abs(j))<320)continue
 for(let a=-48;a<=48;a+=32)for(let b=-48;b<=48;b+=32){
 const x=i+a,z=j+b
 if(nearCircle(x,z,29))continue
 const [u,w]=warp(x,z),h=10+(n*17)%30
 dummy.position.set(u,h/2,w);dummy.scale.set(22,h,22);dummy.rotation.y=0
 dummy.updateMatrix();batches[n++%9].push(dummy.matrix.clone())
 }}
 batches.forEach((list,k)=>{
 const g=new T.InstancedMesh(geometry,masonry[k],list.length)
 list.forEach((m,i)=>g.setMatrixAt(i,m));g.userData.skyline=true;scene.add(g)
 })
}
