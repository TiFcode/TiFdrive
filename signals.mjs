import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import fs from 'node:fs'
// Only geometry is needed for ray tests.
const loader=new GLTFLoader()
loader.register(()=>({name:'geometryOnly',loadTexture:()=>Promise.resolve(null)}))
const {scene:g}=await loader.parseAsync(new Uint8Array(fs.readFileSync('model.glb')).buffer,'')
const bounds=()=>new T.Box3().setFromObject(g),size=bounds().getSize(new T.Vector3)
if(size.x>size.z)g.rotation.y=Math.PI/2
g.scale.setScalar(4.75/Math.max(size.x,size.z))
const box=bounds(),center=box.getCenter(new T.Vector3)
g.position.set(-center.x,.06-box.min.y,-center.z)
const data=lenses(g)
const ends=data.filter((_,i)=>i%3===2)
if(!ends.some(z=>z>1.65)||!ends.some(z=>z< -1.65))throw Error('Missing turn signal geometry')
process.stdout.write(JSON.stringify(data))
// Drape narrow luminous strips onto the actual Highland body in vehicle coordinates.
function lenses(shell){
 const model=shell.clone()
 model.updateMatrixWorld(true)
 const ray=new T.Raycaster(),verts=[]
 for(const end of [-1,1]){
 const rows=[]
 for(let i=0;i<=24;i++){
 const t=i/24,x=end>0?.49+.27*t:.49+.31*t
 const y=end>0?.958-.034*t:.669+.062*t*t
 const row=[]
 for(const sign of [-1,1]){
 ray.set(new T.Vector3(x,y+sign*.026,end*3),new T.Vector3(0,0,-end))
 const hit=ray.intersectObject(model,true)[0]
 if(hit&&Math.abs(hit.point.z)>1.65)row.push([x,hit.point.y,hit.point.z+end*.004])
 }
 const prev=rows[rows.length-1]
 if(prev?.length===2&&row.length===2)verts.push(...prev[0],...prev[1],...row[0],...prev[1],...row[1],...row[0])
 rows.push(row)
 }
 }
 return verts.map(v=>Number(v.toFixed(6)))
}
