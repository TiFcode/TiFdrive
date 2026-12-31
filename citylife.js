import * as T from 'three'
import ground from './surfaces/asphalt_diff.jpg'
import normal from './surfaces/asphalt_nor_gl.jpg'
import rough from './surfaces/asphalt_rough.jpg'
import town from './surfaces/urban.jpg'
function surface(url,color=false){
 const t=new T.TextureLoader().load(url)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(298,298);t.anisotropy=8
 if(color)t.colorSpace=T.SRGBColorSpace
 return t
}
export function asphalt(scene){
 const mat=new T.MeshStandardMaterial({map:surface(ground,true),normalMap:surface(normal),roughnessMap:surface(rough),normalScale:new T.Vector2(.65,.65),roughness:.93})
 const road=new T.Mesh(new T.PlaneGeometry(1800,1800),mat)
 road.rotation.x=-Math.PI/2;road.position.y=-.018;scene.add(road)
}
const env=new T.TextureLoader().load(town)
env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
let previous,originals=[]
export function polish(car){
 if(previous===car)return
 for(const [mesh,mat] of originals){mesh.material.dispose();mesh.material=mat}
 originals=[];previous=car
 if(!car)return
 car.shell.traverse(o=>{
 if(!o.isMesh||!/doorl2sub11|hoodsub00021|extwindow|doorr2sub31/i.test(o.material.name))return
 const glass=/window|doorr2/i.test(o.material.name)
 originals.push([o,o.material])
 const m=o.material=new T.MeshPhysicalMaterial({color:o.material.color,map:o.material.map,normalMap:o.material.normalMap,side:o.material.side,transparent:o.material.transparent,opacity:o.material.opacity})
 m.envMap=env;m.envMapIntensity=glass?1.8:1.36;m.roughness=glass?.055:.16;m.metalness=glass?.58:.45;m.clearcoat=1;m.clearcoatRoughness=.055
 })
}
export function birds(scene){
 const count=240,wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([0,0,-.12,.29,0,-.14,.57,0,.12,0,0,-.12,.57,0,.12,.19,0,.1],3))
 const wings=new T.InstancedMesh(wing,new T.MeshLambertMaterial({side:T.DoubleSide}),count*2)
 const bodies=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshLambertMaterial(),count)
 const obj=new T.Object3D()
 for(const mesh of [wings,bodies]){mesh.frustumCulled=false;scene.add(mesh)}
 for(let i=0;i<count;i++){
 const c=new T.Color([0x373944,0x635548,0xededdf,0x2d394e,0x9c9b9b][i%5])
 bodies.setColorAt(i,c);wings.setColorAt(i*2,c);wings.setColorAt(i*2+1,c)
 }
 const wrap=v=>v-260*Math.floor(v/260+.5)
 return (time,x,z)=>{
 for(let i=0;i<count;i++){
 const group=Math.floor(i/8),a=2.4*group,s=6+group%7,phase=time*1.6+i*7.9
 obj.position.set(x+wrap(127*group+time*s*Math.sin(a)+8*Math.sin(i*37)-x),6+group%13+1.6*Math.sin(phase*.4)+i%3,z+wrap(71*group-time*s*Math.cos(a)+9*Math.sin(i*9)-z))
 obj.rotation.set(0,-a,0,'YXZ');obj.scale.set(.074,.073,.22);obj.updateMatrix();bodies.setMatrixAt(i,obj.matrix)
 for(let j=0;j<2;j++){
 obj.scale.set(j?-1:1,1,1);obj.rotation.z=(j?-1:1)*(.18+.64*Math.sin(time*(11+i%6)+i)*Math.max(0,Math.sin(phase)))
 obj.updateMatrix();wings.setMatrixAt(i*2+j,obj.matrix)
 }}
 wings.instanceMatrix.needsUpdate=bodies.instanceMatrix.needsUpdate=true
 }
}
