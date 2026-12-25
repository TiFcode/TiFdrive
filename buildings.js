import models from './delft.json'
import * as T from 'three'
import {warp} from './pilot.mjs'
export function building(S,id,x,z,wall,trim){
 const {v,f}=models[id], points=v.map(([a,b,c])=>new T.Vector3(a,c,-b))
 const bounds=new T.Box3().setFromPoints(points),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 center.y=bounds.min.y
 const scale=Math.min(26/Math.max(size.x,size.z),43/size.y)
 const [a,b]=warp(x,z)
 for(const p of points){
 p.sub(center).multiplyScalar(scale)
 const [u,w]=warp(x+p.x,z+p.z)
 p.x=u-a;p.z=w-b
 }
 const pos=[],col=[]
 for(const face of f){
 const normal=new T.Vector3()
 const ring=face[0]
 ring.forEach((i,k)=>normal.add(new T.Vector3().crossVectors(points[i],points[ring[(k+1)%ring.length]])))
 normal.normalize()
 const roof=Math.abs(normal.y)>.15
 const u=new T.Vector3().crossVectors(normal,Math.abs(normal.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),w=new T.Vector3().crossVectors(normal,u)
 const loops=face.map(r=>r.map(i=>new T.Vector2(points[i].dot(u),points[i].dot(w))))
 const indices=face.flat(),color=new T.Color('#'+(roof?trim:wall))
 for(const tri of T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)))for(let i of tri){
 const p=points[indices[i]]
 pos.push(p.x,p.y,p.z);col.push(...color.toArray())
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{s.vertexShader='varying vec3 localPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;')
 s.fragmentShader='varying vec3 localPos;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 p=localPos; if(abs(dFdx(p.y))+abs(dFdy(p.y))>0.001 && abs(normalize(cross(dFdx(p),dFdy(p))).y)<0.18 && p.y>1. && fract(p.y/3.6)>.32 && fract(p.y/3.6)<.83 && fract((p.x+p.z)/3.)>.34) diffuseColor.rgb=vec3(.07,.17,.23);')}
 const mesh=new T.Mesh(geo,mat)
 mesh.position.set(a,.2,b);S.add(mesh)
}
