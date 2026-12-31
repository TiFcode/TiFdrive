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
 const parks=[],rooms=[],canopies=[]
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
 scene=new T.Group();scene.position.set(0,.225,0);scene.userData.climb=true;city.add(scene);parks.push({sign,root:scene})
 collection(sign)
 const center=sign*80

 box(sign*72,.024,80,116,.02,5,0xcab696)
 for(const k of [-1,1])if(sign<0||k>0)box(center,.024,80+k*25.25,5,.02,45.5,0xcab696)
 label(sign>0?names[0]:'Parcul Fântânii',sign*24,3.8,80).rotation.y=-sign*PI/2
 for(const side of [-1,1]){box(sign*24,1.65,80+side*3.1,.2,3.3,.2,0x21384a);block(sign*24,80+side*3.1,.2,.2)}
 for(const x of [40,64,96,120])for(const k of [-1,1]){
 const z=80+k*5
 asset('wooden-park-bench',sign*x,z,1,2.1,1,0,k>0?PI:0);block(sign*x,z,2.1,1)
 }
 if(sign<0){
 mesh(new T.CylinderGeometry(11,11,.05,48),0xcab696,-80,.025,80)
 asset('stone-garden-fountain',-80,80,4.2,6,6,.05);block(-80,80,6,6)

 }else for(const x of [56,80,104]){
 box(x,.024,73.75,4,.02,7.5,0xe3ccac)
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
 const bounds=new T.Box3().setFromObject(model,true),s=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3())
 if(id===128){
 const middle=new T.Vector3(),v=new T.Vector3();let count=0
 model.traverse(o=>{
 if(!o.isMesh)return
 const p=o.geometry.attributes.position
 for(let i=0;i<p.count;i++){
 v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
 const level=(v.y-bounds.min.y)/s.y
 if(level>.23&&level<.39){middle.add(v);count++}
 }
 })
 if(count){c.x=middle.x/count;c.z=middle.z/count}
 }
 const center=new T.Matrix4().makeTranslation(-c.x,-bounds.min.y,-c.z)
 model.traverse(o=>{
 if(!o.isMesh||!o.geometry.attributes.position||o.geometry.attributes.position.count<3)return
 if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals()
 let geo=o.geometry
 if(id===128){
 // Clip the forest floor once, in model coordinates including nested transforms.
 const pos=geo.attributes.position,index=geo.index?.array,ids=[],v=new T.Vector3()
 const keep=Array.from({length:pos.count},(_,i)=>v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).y>bounds.min.y+s.y*.21)
 for(let i=0;i<(index?.length??pos.count);i+=3){
 const a=index?index[i]:i,b=index?index[i+1]:i+1,d=index?index[i+2]:i+2
 if(keep[a]&&keep[b]&&keep[d])ids.push(a,b,d)
 }
 if(!ids.length)return
 geo=geo.clone();geo.setIndex(ids)
 }
 const mesh=new T.InstancedMesh(geo,o.material,rows.length)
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
 function collection(sign){
 let seed=4235+sign
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const shadows=[],pondX=sign>0?55:106,pondZ=105
 // Soft contact at ground level, shared by every planting in this park.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32)
 grad.addColorStop(0,'#051807dc');grad.addColorStop(.52,'#061a0c80');grad.addColorStop(1,'#061a0c00')
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
 const trails=[]
 function trail(points,w){
 const curve=new T.CatmullRomCurve3(points.map(([a,b])=>new T.Vector3(a*sign,.048,b)))
 const verts=[],uv=[],idx=[]
 for(let i=0;i<=96;i++){
 const p=curve.getPointAt(i/96),t=curve.getTangentAt(i/96)
 trails.push(p)
 for(const k of [-1,1]){
 const a=p.x+k*w*t.z,b=p.z-k*w*t.x
 verts.push(a,p.y,b);uv.push(a/5,b/5)
 }
 const j=i*2;if(i&&!nearCircle(p.x,p.z,13))idx.push(j-2,j,j-1,j,j+1,j-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 const m=path.clone();m.side=T.DoubleSide;const o=new T.Mesh(g,m);scene.add(o)
 }
 trail([[29,80],[38,90],[32,102],[41,115],[54,120],[66,117],[75,108],[86,107],[98,119],[111,116],[121,103],[118,92],[131,80]],1.65)
 trail([[80,94],[91,91],[99,96],[110,89],[118,92]],1.15)
 trail([[54,120],[62,131],[74,127],[80,122]],1.12)
 if(sign<0)trail([[29,80],[38,64],[32,49],[47,34],[66,38],[80,57],[98,46],[111,39],[126,55],[120,68],[131,80]],1.65)
 const lake=sign>0?1:.72
 const pool=mesh(new T.CircleGeometry(1,80),0x247f80,sign*pondX,.052,pondZ)
 pool.rotation.x=-PI/2;pool.scale.set(15*lake,9*lake,1);pool.material.roughness=.68;pool.material.color.setHex(0x215e59)
 for(let i=0;i<52;i++){
 const t=i*PI/26,a=pondX+15*lake*cos(t),b=pondZ+9*lake*sin(t)
 scan(i%4?135:163,sign*a,b,(1.6+rnd()*1.55)*lake,-.35*lake,t)
 shadows.push([sign*a,b,3])
 }
 scan(57,sign*(pondX+10*lake),pondZ-5*lake,2.1,.05,1)
 const waves=new T.InstancedMesh(new T.CircleGeometry(1,10),new T.MeshStandardMaterial({color:0x54968a}),40)
 for(let i=0;i<waves.count;i++){
 const x=(rnd()-.5)*21*lake,z=(rnd()-.5)*10*lake
 waves.setMatrixAt(i,new T.Matrix4().makeRotationX(-PI/2).scale(new T.Vector3(.25+rnd()*1.1,.048,1)).setPosition(sign*pondX+x,.063,pondZ+z))
 }
 scene.add(waves)
 const reeds=new T.InstancedMesh(new T.ConeGeometry(.053,1,4),new T.MeshStandardMaterial(),1250)
 for(let i=0;i<reeds.count;i++){
 const t=Math.floor(i/125)*2.4+rnd()*.41,r=.86+rnd()*.14,h=.35+rnd()*.87
 reeds.setMatrixAt(i,new T.Matrix4().makeRotationZ((rnd()-.5)*.8).scale(new T.Vector3(1,h,1)).setPosition(sign*(pondX+15*lake*cos(t)*r),h*.43,pondZ+9*lake*sin(t)*r))
 reeds.setColorAt(i,new T.Color().setHSL(.19+rnd()*.07,.51,.1+rnd()*.18))
 }
 scene.add(reeds)
 const trunks=[];const groves=[[51,113],[61,114],[48,126],[69,129],[86,131],[40,108],[68,113],[90,103],[27,67],[35,49],[35,34],[58,32],[94,32],[124,40],[129,65],[26,100],[37,117],[58,128],[93,127],[128,118],[137,100],[43,89],[68,90],[91,89],[117,89]]
 if(sign<0)groves.push([56,55],[101,57],[56,102])
 for(const [a,b] of groves){
 for(let j=0;j<4;j++){
 const t=j*2.35+a,r=j?4+rnd()*3:0,u=a+r*cos(t),z=b+r*sin(t)
 if(trails.some(p=>Math.hypot(p.x-sign*u,p.z-z)<4.4)||abs(u-80)<6||abs(z-80)<9||nearCircle(sign*u,z,17)||sign>0&&u>42&&u<118&&z>38&&z<74)continue
 if(Math.hypot((u-pondX)/15,(z-pondZ)/9)<lake+.24)continue
 const h=j?4+rnd()*5:10+rnd()*5
 scan(128,sign*u,z,h,.02,t);trunks.push([sign*u,z,h]);canopies.push([sign*u,z,h])
 block(sign*u,z,h*.23,h*.23)
 shadows.push([sign*u,z,h*.95])
 if(!j)for(let k=0;k<3;k++){
 const v=t+k*1.6
 scan(135,sign*(u+2*cos(v)),z+2*sin(v),1.5,-.26,v)
 }
 }
 }
 // Small groups off the paths, with collision footprints for large exhibits.
 const exhibits=[]
 function place(a,z,id,h,turn=0){
 const r=h*.42
 if(nearCircle(a*sign,z,12+r)||trails.some(v=>Math.hypot(v.x-sign*a,v.z-z)<r+1.9)||abs(a-80)<3+r||abs(z-80)<3+r)return
 if(Math.hypot((a-pondX)/15,(z-pondZ)/9)<lake+.17)return
 if(trunks.some(([x,b,d])=>Math.hypot(x-sign*a,b-z)<r+.26*d)||exhibits.some(([x,b,d])=>Math.hypot(x-a,b-z)<r+d))return
 if(sign>0&&a>42&&a<118&&z<74&&z>37)return
 scan(id,a*sign,z,h,id===38?.02:-h*.052,turn)
 if(h>.84)block(a*sign,z,h*.64,h*.64)
 exhibits.push([a,z,r])
 }
 place(96,101,38,4)
 place(59,93,27,2.4)
 for(let j=0;j<20;j++){
 const p=trails[3+j*9],a=Math.abs(p.x),z=p.z
 for(let k=0;k<8;k++){
 const t=k*2.4+j*.73,id=[12,20,28,52,41,217,27,57][j%8]
 place(a+4.4*cos(t),z+4.4*sin(t),k?[127,210,135][k%3]:id,k?.36+rnd()*.41:1.35+rnd()*1.25,t)
 }
 }
 const timber=new T.InstancedMesh(new T.CylinderGeometry(.013,.023,.32,10),new T.MeshStandardMaterial({color:0x493628}),trunks.length)
 trunks.forEach(([a,b,h],i)=>timber.setMatrixAt(i,new T.Matrix4().makeScale(h,h,h).setPosition(a,h*.154,b)))
 timber.name="pine-trunks";scene.add(timber)
 const shade=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}),shadows.length)
 shadows.forEach(([a,b,d],i)=>shade.setMatrixAt(i,new T.Matrix4().makeRotationX(-PI/2).scale(new T.Vector3(d,d,1)).setPosition(a,.058,b)))
 scene.add(shade)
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

 if(Math.hypot((x*side-(side>0?55:106))/15,(z-105)/9)<(side>0?1:.72)+.09)return false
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
 return {install,update,free,indoors,treeHit:(x,z,y)=>canopies.some(([a,b,h])=>y<h&&(x-a)**2+(z-b)**2<(h*.33)**2),active:false,get ready(){return pending===0&&!failed}}
}
