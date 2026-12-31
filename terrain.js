import * as T from 'three'
import {warp} from './pilot.mjs'
import {nearCircle} from './circles.mjs'
import {grass,path} from './materials.js'
// Adjacent cells share exactly the same deformed edge. One exposed top per cell.
export function blockGround(scene,x,z){
 const grid=[-70,-66,-62]
 for(let i=-58;i<62;i+=4)grid.push(i)
 grid.push(62,66,70)
 const verts=[],uv=[],faces=[[],[]],n=grid.length
 for(const a of grid)for(const b of grid){
 const [u,v]=warp(x+a,z+b)
 verts.push(u,.19,v);uv.push(u,v)
 }
 for(let i=1;i<n;i++)for(let j=1;j<n;j++){
 const a=x+(grid[i]+grid[i-1])/2,b=z+(grid[j]+grid[j-1])/2
 if(nearCircle(a,b,11))continue
 const k=i*n+j
 faces[+(Math.abs(a-x)<62&&Math.abs(b-z)<62)].push(k-n-1,k-n,k,k-n-1,k,k-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(faces[0].concat(faces[1]));geo.computeVertexNormals()
 geo.addGroup(0,faces[0].length,0);geo.addGroup(faces[0].length,faces[1].length,1)
 const mesh=new T.Mesh(geo,[path,grass]);mesh.userData.chunk=true;geo.computeBoundingSphere();mesh.boundingSphere=geo.boundingSphere;scene.add(mesh)
}
