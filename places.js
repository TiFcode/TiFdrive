import {nodes} from './ring.mjs'
import {nearCircle} from './circles.mjs'
import {warp} from './pilot.mjs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {quiet,enable} from './sound.js'
import regions from './regions.cjs'
import {asphaltMaterial,path,grass} from './materials.js'
import wall1 from './surfaces/red_brick.jpg'
import wall2 from './surfaces/sandstone_blocks_04.jpg'
import wall3 from './surfaces/marble_01.jpg'
const {sin,cos,PI,abs}=Math,$=id=>document.getElementById(id)
export const sights=[
 ['Arcul de Triumf','București · România','ro',null,27,25,11.5],
 ['Turnul Eiffel','Paris · Franța','fr','eiffel-tower',330,125,125],
 ['Turnul înclinat','Pisa · Italia','it','leaning-tower-of-pisa',56,16,16],
 ['Poarta Brandenburg','Berlin · Germania','de','brandenburg-gate',26,65.5,11],
 ['Elizabeth Tower','Londra · Regatul Unit','gb','big-ben-clock-tower',96,12,12],
 ['Statuia Libertății','New York · SUA','us','statue-of-liberty',93,31,31],
 ['Arcul de Triumf','Paris · Franța','fr','arc-de-triomphe',50,45,22],
 ['Monumentul Washington','Washington · SUA','us','washington-monument-obelisk',169.3,16.8,16.8]
]
import {titles,sculpture} from './plazas.js'
for(const title of titles)sights.push([title,'Aurora · România','ro'])
const names=['Parcul Aurora','Restaurant','Bowling','Bibliotecă']
const cache=new Map(),loader=new GLTFLoader()
function load(name){
 if(!cache.has(name))cache.set(name,loader.loadAsync('places/'+name+'.glb').then(g=>g.scene).catch(e=>{cache.delete(name);throw e}))
 return cache.get(name)
}
const textures=new Map()
function tile(url,n,m){
 const key=url+n+':'+m
 if(!textures.has(key)){
 const map=new T.TextureLoader().load(url);map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(n,m);textures.set(key,map)}
 return textures.get(key)
}
export function destinations(route,reset){
 const menu=$('placesMenu')
 let scene,resources=[],pending=0,failed=false,barriers=[],ox=0,oz=0
 const parks=[],rooms=[]
 $('places').onclick=()=>{reset();quiet();menu.showModal()}
 menu.onclose=()=>enable()
 $('closePlaces').onclick=()=>menu.close()
 for(const i of [0,4,1,2,3]){
 const b=document.createElement('button'),title=i===4?'Parcul Fântânii':names[i]
 b.textContent=title;b.onclick=()=>{menu.close();route(i===4?-1:1,title)}
 $('destinations').append(b)
 }
 function mesh(geo,color,x,y,z,map=null){
 const shared=color===0x679443?grass:[0xcab696,0xe3ccac,0xdac6a3].includes(color)?path:null
 const mat=shared||new T.MeshStandardMaterial({color,map,roughness:.88})
 resources.push(geo);if(!shared)resources.push(mat)
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);scene.add(o);return o
 }
 function box(x,y,z,w,h,d,c,map){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,map)}
 function block(x,z,w,d){barriers.push([x+ox,z+oz,w/2+.38,d/2+.38])}
 function asset(name,x,z,h,w,d,y=0,turn=0){
 const parent=scene;pending++
 load(name).then(g=>{

 const o=g.clone(),b=new T.Box3().setFromObject(o),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3())
 const group=new T.Group();group.add(o);o.position.sub(new T.Vector3(c.x,b.min.y,c.z))
 group.scale.set(w/s.x,h/s.y,d/s.z);group.rotation.y=turn;group.position.set(x,y,z);parent.add(group)
 }).catch(e=>{console.warn(name,e);failed=true}).finally(()=>{pending--})
 }
 function label(text,x,y,z){
 const c=document.createElement('canvas');c.width=768;c.height=124
 const g=c.getContext('2d');g.fillStyle='#13233b';g.fillRect(0,0,768,124)
 g.fillStyle='#ffdd93';g.font='bold 72px sans-serif';g.textAlign='center';g.fillText(text.toUpperCase(),384,90)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;resources.push(t)
 return box(x,y,z,7,1.15,.12,0xffffff,t)
 }
 function layout(city){
 for(const sign of [1,-1]){
 scene=new T.Group();scene.position.set(0,.225,0);city.add(scene);parks.push({sign,root:scene})
 collection(sign)
 const center=sign*80
 box(center,.005,80,112,.012,105,0x679443)
 box(sign*72,.024,80,116,.02,5,0xcab696)
 box(center,.024,80,5,.02,96,0xcab696)
 label(sign>0?names[0]:'Parcul Fântânii',sign*24,3.8,80).rotation.y=-sign*PI/2
 for(const side of [-1,1]){box(sign*24,1.65,80+side*3.1,.2,3.3,.2,0x21384a);block(sign*24,80+side*3.1,.2,.2)}
 for(const x of [36,52,68,92,108,124])for(const z of [94,116]){
 if((x>110&&z>100)||x===68&&z===94)continue
 tree(sign*x,z)
 }
 for(const x of [40,64,96,120])for(const k of [-1,1]){
 const z=80+k*5
 asset('wooden-park-bench',sign*x,z,1,2.1,1,0,k>0?PI:0);block(sign*x,z,2.1,1)
 }
 if(sign<0){
 mesh(new T.CylinderGeometry(11,11,.05,48),0xcab696,-80,.025,80)
 asset('stone-garden-fountain',-80,80,4.2,6,6,.05);block(-80,80,6,6)
 for(const x of [38,62,99,117])for(const z of [46,63])tree(-x,z)
 }else for(const x of [56,80,104]){
 box(x,.025,75,4,.02,11,0xe3ccac)
 const i=(x-32)/24
 const tex=tile([wall1,wall2,wall3][i-1],2,2)
 box(x,7.7,56,20.4,4.5,28.6,0xffffff,tex)
 for(const k of [-1,1]){
 box(x+k*5.9,2.8,70,8.2,5.6,.25,0xffffff,tex)
 box(x+k*10,2.8,56,.25,5.6,28,0xffffff,tex)
 box(x+k*1.86,1.8,70.15,.12,3.6,.12,0xffcb70)
 }
 box(x,2.8,42,20,5.6,.25,0xffffff,tex)
 box(x,4.75,70,4,2,.25,0xffffff,tex)
 label(names[i],x,4.65,70.22)
 rooms.push({x,i,root:scene})
 }
 }
 }
 // Use a single instanced draw per mesh of each scan, local to its venue.
 const batches=new WeakMap()
 function scan(id,x,z,size,y=0,turn=0){
 const parent=scene
 if(!batches.has(parent))batches.set(parent,new Map())
 const all=batches.get(parent)
 if(!all.has(id)){
 const rows=[];all.set(id,rows);pending++
 load('prop'+id).then(model=>{
 model.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(model),s=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3())
 const center=new T.Matrix4().makeTranslation(-c.x,-bounds.min.y,-c.z)
 model.traverse(o=>{
 if(!o.isMesh||!o.geometry.attributes.position||o.geometry.attributes.position.count<3)return
 if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals()
 const mesh=new T.InstancedMesh(o.geometry,o.material,rows.length)
 rows.forEach(([a,b,d,h,r],i)=>{
 const k=d/Math.max(s.x,s.y,s.z)
 mesh.setMatrixAt(i,new T.Matrix4().makeRotationY(r).scale(new T.Vector3(k,k,k)).setPosition(a,h,b).multiply(center).multiply(o.matrixWorld))
 })
 mesh.computeBoundingSphere();mesh.name='scan-'+id;parent.add(mesh)
 })
 }).catch(e=>{failed=true;console.warn(id,e)}).finally(()=>pending--)
 }
 all.get(id).push([x,z,size,y,turn])
 }
 function tree(x,z){
 scan((x+z)%3?128:103,x,z,7.8,-.12,x*z);block(x,z,2.4,2.4)
 }
 function collection(sign){
 for(const [a,b] of [[37,37],[59,116],[108,114],[127,95],[29,62],[120,35],[96,101],[42,117]]){
 scan(128,sign*a,b,6.1,-.12,a);block(sign*a,b,2.1,2.1)
 for(let j=0;j<7;j++){
 const t=j*2.4,r=2+j*.24
 scan([127,49,135,127,163,50,127][j],sign*(a+r*Math.sin(t)),b+r*Math.cos(t),.45+j*.13,.01,t)
 }
 }
 for(const [a,z,id,d] of [[38,106,27,3],[56,105,57,2.5],[104,105,41,2],[119,101,103,7],[37,53,128,7],[120,56,128,6],[91,120,163,4],[47,34,135,3],[82,32,27,3],[31,93,217,1.8],[119,65,217,1.7]]){
 scan(id,a*sign,z,d,0,a*.12);block(a*sign,z,d*.67,d*.67)
 }
 for(let i=0;i<32;i++){
 const x=(28+i%8*14)*sign,z= i<8?27:i<16?125:i<24?99:112
 const id=[127,49,50,163,135,127,49,50][(i*3+Math.floor(i/8))%8]
 scan(id,x,z,id===127?.8:1.55,0,i*1.7);block(x,z,.85,.85)
 }
 }
 function exhibit(i){
 for(const side of [-1,1]){
 const x=side*8.6
 for(const z of [-10,-5,0,5,10]){
 scan(50,x,z,1.22);block(x,z,1,1)
 }
 }
 if(i===1){
 let n=0
 for(const x of [-6,-2.8,2.8,6])for(const z of [-9,-3,3,8]){
 scan([623,5,119,8,104,143][n%6],x,z,.44,.835,n)
 scan(n%2?175:1,x-.64,z,.32,.81,n*.7)
 scan(n%3?49:268,x+.63,z,.36,.81,n++)
 }
 }else{
 const ids=i===2?[23,109,41,268,56,143]:[76,109,175,1,56,57,41,268]
 for(const k of [-1,1])for(let j=0;j<3;j++){
 const x=k*(3+j*2),z=10
 asset('oak-dining-table',x,z,.9,1.85,.9);block(x,z,1.85,.9)
 for(let t=-1;t<=1;t++)scan(ids[(j*3+t+1+(k>0?3:0))%ids.length],x+t*.57,z,.47,.91,t*.32)
 }
 if(i===3)for(const x of [-7,-4,-1.9,1.9,4,7])for(const z of [-10,-5,0,5]){
 scan(268,x-.42,z,.4,2.71);scan(49,x+.42,z,.44,2.71)
 }
 }
 for(const k of [-1,1]){
 scan(554,k*7,12.6,2.3);block(k*7,12.6,1.1,1)
 scan(57,k*8,-12.7,2.1);block(k*8,-12.7,1,1)
 }
 }
 function indoors(x,z){return rooms.find(r=>abs(x-r.x)<10.3&&z>=41.7&&z<70.4)}
 function free(side,x,z){
 if(x*side<12||x*side>148||z<12||z>148||nearCircle(x,z,10.99))return false

 const r=indoors(x,z)
 if(r&&(abs(x-r.x)>9.35||z<42.65||z>69.35&&abs(x-r.x)>1.35))return false
 return !barriers.some(([a,b,c,d])=>abs(a-x)<c&&abs(b-z)<d)
 }
 function update(x,z){
 for(const p of parks)p.root.visible=Math.hypot(x-p.sign*80,z-80)<300
 for(const r of rooms){
 const d=Math.hypot(x-r.x,z-70)
 if(!r.inside&&d<19){
 const parent=scene;scene=r.inside=new T.Group();r.root.add(scene)
 ox=r.x;oz=56;scene.position.set(ox,.045,oz);room(r.i);ox=oz=0;scene=parent
 }
 if(r.inside)r.inside.visible=d<38
 }
 }
 function room(i){
 exhibit(i)
 box(0,-.1,0,20,.2,28,0xb47c51)
 for(let k=-19;k<20;k++)box(k*.5,.004,0,.015,.008,28,0x875334)
 for(let k of [-1,1]){
 box(10*k,2.8,0,.2,5.6,28,0x416066)
 if(k<0)box(0,2.8,k*14,20,5.6,.2,0xe6d4bb)
 for(let z=-10;z<=10;z+=5){
 box(k*9.85,2.6,z,.13,3,3.6,0xb3dbf3)
 box(k*9.7,2.6,z,.15,3,.1,0x253749)
 box(k*4,5.3,z,3,.11,.44,0xffebb5).material.emissive.set(0xffeaaa)
 }}
 box(0,5.65,0,20,.2,28,0xf6e9d8);label(names[i],0,3,-13.75)
 label('Ieșire',0,4,13.6).rotation.y=PI
 if(i===1){
 for(let x of [-6,-2.8,2.8,6])for(let z of [-9,-3,3,8]){
 asset('oak-dining-table',x,z,.8,1.9,1)
 for(let k of [-1,1])asset('white-porcelain-dinner-plate',x,z+k*.26,.04,.34,.34,.8)
 for(let k of [-1,1])asset('wooden-dining-chair',x,z+k,1,.55,.6,0,k>0?PI:0)
 block(x,z,1.9,2.65)
 }}
 if(i===2)for(let x of [-6,-3,0,3,6]){
 box(x,.02,-3,2.52,.04,20,0xffce84);block(x,-3,2.52,20)
 for(let k of [-1,1])box(x+k*1.28,.05,-3,.18,.1,20,0x1d2541)
 for(let j=0;j<4;j++)for(let n=0;n<=j;n++)asset('bowling-pin',x+(n-j/2)*.33,-10-j*.31,.381,.13,.13,.04)
 mesh(new T.SphereGeometry(.115,20,16),0x642974,x,.16,6.6)
 }
 if(i===3)for(let x of [-7,-4,-1.9,1.9,4,7])for(let z of [-10,-5,0,5]){
 asset('worn-wooden-bookshelf',x,z,2.7,1.75,.65);
 for(const h of [.19,1.2,1.71])asset('encyclopedia-book-set',x,z+.085,.41,1.47,.34,h);block(x,z,1.75,.65)
 }
 }
 function arch(){
 const stone=0xe0c6a4
 const a=new T.Shape();a.moveTo(-12.5,0);a.lineTo(-5.75,0);a.lineTo(-5.75,11)
 a.absarc(0,11,5.75,PI,0,true);a.lineTo(5.75,0);a.lineTo(12.5,0);a.lineTo(12.5,26);a.lineTo(-12.5,26);a.closePath()
 mesh(new T.ExtrudeGeometry(a,{depth:11.2,bevelEnabled:false}),stone,0,.2,-5.6)
 for(let y of [19,20,25,26.5])box(0,y,0,25,y===26.5?1:.4,11.5,0xc0ad95)
 for(let k of [-1,1])for(let side of [-1,1]){
 for(let y=1;y<18;y+=1)box(9*k,y,side*5.61,6.1,.035,.08,0xb09d88)
 box(k*9,8,5.65*side,4.7,13,.18,0xcab194)
 mesh(new T.CylinderGeometry(1.35,1.35,.17,36),0x99805c,k*9,16.6,side*5.69).rotation.x=PI/2
 }
 }
 function install(city){
 layout(city)
 // Build permanent junctions in the same scene as the original grid.
 const groups=[]
 const stripes=new T.InstancedMesh(new T.BoxGeometry(1.05,.035,3.8),new T.MeshBasicMaterial({color:0xf9faf6}),nodes.length*40)
 let count=0
 for(const n of nodes)for(const side of [-1,1])for(const axis of [0,1])for(let q=-9;q<=9;q+=2){
 const t=side*(n.r+16),[a,b]=warp(n.x+(axis?t:q),n.z+(axis?q:t))
 stripes.setMatrixAt(count++,new T.Matrix4().makeRotationY(axis?PI/2:0).setPosition(a,.081,b))
 }
 city.add(stripes)
 for(const n of nodes){
 const root=new T.Group();root.position.set(n.x,0,n.z);city.add(root);groups.push(root)
 scene=root
 const r=n.r
 function disk(size,y,mat){const o=new T.Mesh(new T.CylinderGeometry(size,size,.1,128),mat);o.position.y=y;root.add(o)}
 disk(r+8,-.012,asphaltMaterial);disk(r-7,.065,path);disk(r-8,.15,grass)
 for(const lane of [-2.2,2.2]){
 const dash=new T.InstancedMesh(new T.BoxGeometry(1,.02,.2),new T.MeshBasicMaterial({color:0xffffff}),72)
 for(let j=0;j<72;j++){
 const t=j*PI/36
 dash.setMatrixAt(j,new T.Matrix4().makeRotationY(t).scale(new T.Vector3(r*.043,1,1)).setPosition((r+lane)*sin(t),.056,(r+lane)*cos(t)))
 }
 root.add(dash)
 }
 if(n.i>=8)sculpture(root,n.i-8)
 if(!n.i)arch()
 }
 resources=[];scene=null
 return (x,z)=>{
 let near
 for(const n of nodes){
 const root=groups[n.i],distance=Math.hypot(n.x-x,n.z-z)
 root.visible=distance<490
 if(distance<n.r+30&&(!near||distance-n.r<Math.hypot(near.x-x,near.z-z)-near.r))near=n
 if(distance<480&&n.i&&n.i<8&&!root.userData.loading){
 const [,,,file,h,w,d]=sights[n.i]
 root.userData.loading=true
 load(file).then(g=>{
 const o=g.clone(),b=new T.Box3().setFromObject(o),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3())
 const group=new T.Group();o.position.sub(new T.Vector3(c.x,b.min.y,c.z));group.add(o)
 group.scale.set(w/s.x,h/s.y,d/s.z);group.position.y=.2;root.add(group)
 }).catch(e=>{console.warn(file,e.message);setTimeout(()=>root.userData.loading=false,5000)})
 }
 }
 return near
 }
 }
 return {install,update,free,indoors,active:false,get ready(){return pending===0&&!failed}}
}
