import * as T from 'three'
const V=T.Vector3,ray=new T.Raycaster(),matrix=new T.Matrix4(),unit=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:0xffae34,metalness:.45,roughness:.48})
// Only sample static solid geometry, and only on a deliberate climb request.
export function ladder(scene,base,angle){
 const dir=new V(Math.sin(angle),0,-Math.cos(angle)),targets=[]
 function add(o){
 if(!o.isMesh||o.material.transparent||o.geometry.type==='PlaneGeometry')return
 o.updateWorldMatrix(true,false)
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
 function test(m){
 const box=o.geometry.boundingBox.clone().applyMatrix4(m)
 if(box.min.y>base.y+1.6||box.max.y<base.y+.66||box.distanceToPoint(base)>6)return
 const proxy=new T.Mesh(o.geometry,o.material);proxy.matrixWorld.copy(m);proxy.userData.high=box.max.y;proxy.userData.tree=o.name==="pine-trunks"
 targets.push(proxy)
 }
 if(o.isInstancedMesh){
 for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);test(matrix.premultiply(o.matrixWorld))}
 }else test(o.matrixWorld)
 }
 for(const o of scene.children)if(o.visible&&(o.userData.site!=null||o.userData.skyline||o.userData.garden||o.userData.climb||o.name.startsWith('heritage-')))o.traverseVisible(add)
 ray.far=6
 let best
 for(const y of [.48,.91,1.35]){
 ray.set(base.clone().add(new V(0,y,0)),dir)
 const hit=ray.intersectObjects(targets,false)[0]
 if(hit&&(!best||hit.distance<best.distance))best=hit
 }
 if(!best){
 for(const obj of targets)if(obj.userData.tree){
 const toward=new V().setFromMatrixPosition(obj.matrixWorld).sub(base);toward.y=0;toward.normalize()
 if(toward.dot(dir)<.96)continue
 ray.set(base.clone().add(new V(0,.8,0)),toward)
 const hit=ray.intersectObject(obj,false)[0]
 if(hit&&(!best||hit.distance<best.distance))best=hit
 }
 if(!best)return
 dir.copy(best.point).sub(base);dir.y=0;dir.normalize();angle=Math.atan2(dir.x,-dir.z)
 }
 const height=best.object.userData.high-base.y
 const run=best.distance-.31
 if(run<-.18||run>height*1.35+.5)return
 const vector=dir.clone().multiplyScalar(run);vector.y=height
 const length=vector.length(),steps=Math.ceil(length/.30)
 const mesh=new T.InstancedMesh(unit,metal,steps+2)
 const frame=new T.Object3D()
 frame.position.copy(base).addScaledVector(dir,.31);frame.rotation.set(-Math.atan2(run,height),-angle,0,'YXZ');frame.updateMatrix()
 function bar(i,x,y,w,h){mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,.055).setPosition(x,y,0).premultiply(frame.matrix))}
 bar(0,-.27,length/2,.055,length);bar(1,.27,length/2,.055,length)
 for(let i=1;i<=steps;i++)bar(i+1,0,i*length/steps,.54,.04)
 scene.add(mesh)
 return {tree:best.object.userData.tree,base,angle,vector,length,steps,mesh,t:0,remove(){scene.remove(mesh);mesh.dispose()}}
}
