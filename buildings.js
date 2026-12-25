import models from './city-models.json'
const lookup=new Map(models.map(g=>[g.country+g.slot,g]))
export const cityName=code=>lookup.get(code+0).city
import * as T from 'three'
import {warp} from './pilot.mjs'
const walls=[require('./surfaces/Facade018A_1K-JPG_Color.jpg'),require('./surfaces/Facade020A_1K-JPG_Color.jpg'),require('./surfaces/Facade021A_1K-JPG_Color.jpg'),require('./surfaces/Facade021B_1K-JPG_Color.jpg'),require('./surfaces/Facade022A_1K-JPG_Color.jpg'),require('./surfaces/Facade022B_1K-JPG_Color.jpg'),require('./surfaces/Facade023A_1K-JPG_Color.jpg'),require('./surfaces/Facade023B_1K-JPG_Color.jpg'),require('./surfaces/Facade024A_1K-JPG_Color.jpg'),require('./surfaces/Facade024B_1K-JPG_Color.jpg'),require('./surfaces/Facade025A_1K-JPG_Color.jpg'),require('./surfaces/Facade025B_1K-JPG_Color.jpg')]
const normals=[require('./surfaces/Facade018A_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade020A_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade021A_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade021B_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade022A_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade022B_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade023A_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade023B_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade024A_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade024B_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade025A_1K-JPG_NormalGL.jpg'),require('./surfaces/Facade025B_1K-JPG_NormalGL.jpg')]
const roofs=[require('./surfaces/clay_roof_tiles.jpg'),require('./surfaces/grey_roof_tiles.jpg'),require('./surfaces/red_slate_roof_tiles_01.jpg')]

function texture(url,color=true){
 const tex=new T.TextureLoader().load(url)
 if(color)tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 return tex
}
const masonry=walls.map((url,i)=>new T.MeshStandardMaterial({map:texture(url),normalMap:texture(normals[i],false),roughness:.48,metalness:.16,side:T.DoubleSide,vertexColors:true}))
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
 const style=(id*7+slot*3)%walls.length,repeat=[26,27,42,42,31,31,33,33,47,47,38,38][style]
 const height=size.y*scale,period=height/Math.max(1,Math.round(height/repeat))

 for(const face of f){
 const normal=new T.Vector3()
 const ring=face[0]
 ring.forEach((i,k)=>normal.add(new T.Vector3().crossVectors(points[i],points[ring[(k+1)%ring.length]])))
 normal.normalize()
 const roof=Math.abs(normal.y)>.15
 const u=new T.Vector3().crossVectors(normal,Math.abs(normal.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),w=new T.Vector3().crossVectors(normal,u)
 const loops=face.map(r=>r.map(i=>new T.Vector2(points[i].dot(u),points[i].dot(w))))
 const indices=face.flat(),color=roof?new T.Color(1,1,1):new T.Color('#'+wall).lerp(new T.Color(1,1,1),.68).multiplyScalar(1.38)
 for(const tri of T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)))for(let i of tri){
 const p=points[indices[i]]
 order[roof?1:0].push(pos.length/3)
 if(roof)uv.push(p.dot(u)/6,p.dot(w)/6)
 else uv.push(p.dot(u)/repeat,p.y/period)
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
