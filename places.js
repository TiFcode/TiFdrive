import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {quiet,enable} from './sound.js'
import regions from './regions.cjs'
import asphalt from './surfaces/asphalt_diff.jpg'
import wall1 from './surfaces/Facade018A_1K-JPG_Color.jpg'
import wall2 from './surfaces/Facade021A_1K-JPG_Color.jpg'
import wall3 from './surfaces/Facade025A_1K-JPG_Color.jpg'
const {sin,cos,PI,abs}=Math,$=id=>document.getElementById(id)
const sights=[
 ['Arcul de Triumf','București · România','ro',null,27,25,11.5],
 ['Turnul Eiffel','Paris · Franța','fr','eiffel-tower',330,125,125],
 ['Turnul înclinat','Pisa · Italia','it','leaning-tower-of-pisa',56,16,16],
 ['Poarta Brandenburg','Berlin · Germania','de','brandenburg-gate',26,65.5,11],
 ['Elizabeth Tower','Londra · Regatul Unit','gb','big-ben-clock-tower',96,12,12],
 ['Statuia Libertății','New York · SUA','us','statue-of-liberty',93,31,31],
 ['Arcul de Triumf','Paris · Franța','fr','arc-de-triomphe',50,45,22],
 ['Monumentul Washington','Washington · SUA','us','washington-monument-obelisk',169.3,16.8,16.8]
]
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
export function destinations(R,environment,robot,pose,car,reset,rate){
 const cam=new T.PerspectiveCamera(66,1,.04,1800)
 const menu=$('placesMenu'),back=$('homeCity'),note=$('placeNote')
 let scene,index=-1,actor,angle,speed,step,barriers,radius,phase,loop,resources=[],pending,failed,wide=false
 $('places').onclick=()=>{reset();quiet();menu.showModal()}
 menu.onclose=()=>{if(!scene)enable()}
 $('closePlaces').onclick=()=>menu.close()
 ;[...names,...sights.map(v=>v[0]+' · '+v[1].split(' · ')[0])].forEach((title,i)=>{
 const b=document.createElement('button');b.textContent=title;b.onclick=()=>{menu.close();open(i)}
 $('destinations').append(b)
 })
 const parkButton=document.createElement('button');parkButton.textContent='Parcul Fântânii'
 parkButton.onclick=()=>{menu.close();open(0);actor.position.set(65,0,13)}
 $('destinations').children[0].after(parkButton)
 function clear(){
 for(const r of resources)r.dispose()
 resources=[];scene=null;index=-1;reset()
 }
 back.onclick=()=>{clear();enable();document.body.classList.remove('visiting');$('country').textContent=''}
 $('panorama').onclick=()=>wide=!wide
 function mesh(geo,color,x,y,z,map=null){
 const mat=new T.MeshStandardMaterial({color,map,roughness:.88})
 resources.push(geo,mat)
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);scene.add(o);return o
 }
 function box(x,y,z,w,h,d,c,map){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,map)}
 function block(x,z,w,d){barriers.push([x,z,w/2+.38,d/2+.38])}
 function asset(name,x,z,h,w,d,y=0,turn=0){
 const parent=scene;pending++
 load(name).then(g=>{
 if(scene!==parent)return
 const o=g.clone(),b=new T.Box3().setFromObject(o),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3())
 const group=new T.Group();group.add(o);o.position.sub(new T.Vector3(c.x,b.min.y,c.z))
 group.scale.set(w/s.x,h/s.y,d/s.z);group.rotation.y=turn;group.position.set(x,y,z);parent.add(group)
 }).catch(e=>{console.warn(name,e);if(parent===scene)failed=true}).finally(()=>{if(parent===scene)pending--})
 }
 function label(text,x,y,z){
 const c=document.createElement('canvas');c.width=768;c.height=124
 const g=c.getContext('2d');g.fillStyle='#13233b';g.fillRect(0,0,768,124)
 g.fillStyle='#ffdd93';g.font='bold 72px sans-serif';g.textAlign='center';g.fillText(text.toUpperCase(),384,90)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;resources.push(t)
 return box(x,y,z,7,1.15,.12,0xffffff,t)
 }
 function park(){
 box(25,-.12,0,150,.22,90,0x679443)
 box(55,.01,1,44,.03,5,0xcab696)
 box(65,.01,0,5,.03,41,0xcab696)
 mesh(new T.CylinderGeometry(8,8,.04,64),0xcab696,65,.016,1)
 asset('stone-garden-fountain',65,1,4.2,6,6,.035);block(65,1,6,6)
 for(let j=0;j<12;j++){
 const t=(j+.5)*PI/6,x=65+14*sin(t),z=1+14*cos(t)
 asset('large-green-oak-tree',x,z,9,7,7,0,t);block(x,z,1.3,1.3)
 }
 for(let x of [56,74])for(let z of [-4,6]){
 asset('wooden-park-bench',x,z,1,2.1,1,0,z>0?PI:0);block(x,z,2.1,1)
 }
 for(let x of [-21,0,21])box(x,0,1,5,.02,43,0xe3ccac)
 box(0,.01,1,74,.02,5,0xdac6a3)
 for(let j=0;j<3;j++){
 const x=(j-1)*21
 box(x,7,-24,20,14,12,0xffffff,tile([wall1,wall2,wall3][j],2,2))
 box(x,1.6,-17.85,3.8,3.2,.35,0x21384a)
 box(x,1.6,-17.63,.08,3.2,.08,0xffcb70)
 label(names[j+1],x,4,-17.72)
 }
 for(let x of [-30,-12,12,30])for(let z of [-11,9,18]){
 asset('large-green-oak-tree',x,z,10,8,8,0,x*z);block(x,z,1.6,1.6)
 }
 for(let x of [-15,-7,7,15])for(let k of [-1,1]){
 asset('wooden-park-bench',x,1+k*3.7,1,2.1,1,0,k>0?PI:0);block(x,1+k*3.7,2.1,1)
 }
 }
 function room(i){
 box(0,-.1,0,20,.2,28,0xb47c51)
 for(let k=-19;k<20;k++)box(k*.5,.004,0,.015,.008,28,0x875334)
 for(let k of [-1,1]){
 box(10*k,2.8,0,.2,5.6,28,0x416066)
 box(0,2.8,k*14,20,5.6,.2,0xe6d4bb)
 for(let z=-10;z<=10;z+=5){
 box(k*9.85,2.6,z,.13,3,3.6,0xb3dbf3)
 box(k*9.7,2.6,z,.15,3,.1,0x253749)
 box(k*4,5.3,z,3,.11,.44,0xffebb5).material.emissive.set(0xffeaaa)
 }}
 box(0,5.65,0,20,.2,28,0xf6e9d8);label(names[i],0,3,-13.75)
 box(0,1.6,13.8,3.4,3.2,.23,0x223342);label('Ieșire',0,4,13.6).rotation.y=PI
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
 function square(i){
 const [title,city,code,file,h,w,d]=sights[i],id=regions.findIndex(v=>v[0]===code)
 $('flag').hidden=false;$('flag').style.backgroundPosition=(id%8*100/7)+'% '+(Math.floor(id/8)*100/7)+'%'
 $('country').textContent=title;$('city').textContent=city
 radius=Math.max(32,Math.ceil(Math.hypot(w,d)/2)+15)
 const r=radius
 box(0,-.2,0,1600,.3,1600,0x85ae5d)
 for(const dir of [0,PI/2]){
 box(0,-.02,0,1200,.04,16,0x676875,tile(asphalt,120,2)).rotation.y=dir
 for(let k=-24;k<=24;k++)if(abs(k*8)>r+9)box(k*8*cos(dir),.025,k*8*sin(dir),4,.03,.18,0xffdf98).rotation.y=dir
 }
 function disk(size,y,c){mesh(new T.CylinderGeometry(size,size,.1,160),c,0,y,0)}
 disk(r+8,-.012,0x464955);disk(r-7,.065,0xe6d5bd);disk(r-8,.15,0x74a84f)
 for(let j=0;j<72;j++){
 const a=j*PI/36
 box((r-3.5)*sin(a),.055,(r-3.5)*cos(a),r*.043,.02,.2,0xffffff).rotation.y=a
 if(j%9===4)for(let k of [-1,1]){
 const u=a+k*.015
 box(r*sin(u),.06,r*cos(u),2,.03,.33,0xffffff).rotation.y=a+k*.68
 }
 }
 for(let j=0;j<32;j++){
 const a=(j+.5)*PI/16,b=r+75+10*cos(8*a),height=20+(j%7)*4
 box(b*sin(a),height/2,b*cos(a),21,height,15,0xffffff,tile([wall1,wall2,wall3][j%3],2,3)).rotation.y=a
 }
 if(file)asset(file,0,0,h,w,d,.2);else arch()
 }
 function open(i,fromDoor=false){
 clear();index=i;pending=0;failed=false;scene=new T.Scene();scene.environment=environment;scene.environmentIntensity=.29
 scene.background=new T.Color(0x9ed9fa);scene.fog=new T.Fog(0xc0e2fd,180,750)
 scene.add(new T.HemisphereLight(0xfffaff,0xffe0b0,1.12))
 const sun=new T.DirectionalLight(0xffefcf,i>0&&i<4?.9:1.55);sun.position.set(-30,60,30);scene.add(sun)
 angle=speed=step=0;loop=false;barriers=[];wide=false
 document.body.classList.add('visiting')
 $('panorama').hidden=i<4;$('flag').hidden=true
 $('country').textContent=names[i]||'';$('city').textContent=i?'Parcul Aurora':'Port Aurora'
 if(i<4){
 actor=robot;actor.rotation.set(0,0,0);actor.visible=true
 actor.position.set(0,0,i?9.25:15)
 if(!i){park();if(fromDoor){actor.position.set((fromDoor-2)*21,0,-15);angle=PI}}
 else room(i)
 }else{
 square(i-4);actor=car().shell.clone();actor.visible=true;phase=-45
 }
 scene.add(actor)
 }
 function frame(dt,keys){
 const p=actor.position,turn=(keys.d||0)-(keys.a||0)
 cam.aspect=innerWidth/innerHeight;cam.fov=65;cam.updateProjectionMatrix()
 let tip
 if(index<4){
 angle+=turn*dt*2.15
 speed=((keys.w||0)-(keys.s||0))*4.45
 const dx=sin(angle),dz=-cos(angle),u=p.x+speed*dt*dx,w=p.z+speed*dt*dz
 const free=(x,z)=>(index?abs(x)<9.4:x> -36&&x<83)&&z>(index?-13.4:-17.3)&&z<(index?13.4:21)&&!barriers.some(([a,b,c,d])=>abs(a-x)<c&&abs(b-z)<d)
 if(free(u,p.z))p.x=u
 if(free(p.x,w))p.z=w
 if(!index)$('country').textContent=p.x>43?'Parcul Fântânii':names[0]
 if(!index&&p.z< -16.9&&abs(p.x-21*Math.round(p.x/21))<1.6&&abs(p.x)<23)return open(2+Math.round(p.x/21))
 if(index&&p.z>13&&abs(p.x)<1.6)return open(0,index)
 step+=speed*dt*2;pose(actor,speed?sin(step):0);actor.rotation.y=-angle
 let arm=4
 while(arm>.25&&!free(p.x-arm*dx,p.z-arm*dz))arm-=.15
 cam.position.set(p.x-arm*dx,1.79+arm*.28,p.z-arm*dz)
 cam.lookAt(p.x+dx*3,1.32,p.z+dz*3)
 tip=index?'Înapoi la ușă · ▼':p.x>43?'◀ Spre Parcul Aurora':'▲ Spre uși · ▶ Parc'
 }else{
 const r=radius
 if(turn&&phase<PI*r-12)loop=turn<0
 speed=Math.max(0,Math.min(19,speed+dt*(keys.s||keys[' ']?-14:keys.w?7:-1.6)))
 const travel=speed*dt;phase+=travel;car().soc=Math.max(0,car().soc-travel*rate()/100)
 const end=PI*r
 if(phase>end-12&&loop){phase-=2*end;step=1}
 if(phase>end+45){const v=speed;open(4+(index-3)%sights.length);speed=v;return}
 // Smooth the entry/exit tangents into the circular lane.
 function location(t){
 const exit=t>end/2,l=exit?end-t:t
 if((exit||!step)&&l<12){
 const f=Math.max(0,(l+12)/24),m=1-f,k=12/r
 const x=l< -12?r-l:m*m*(r+12)+2*m*f*(r+5)+f*f*r*cos(k)
 const z=4+(r*sin(k)-4)*f*f
 return new T.Vector3(exit?x:-x,.06,z)
 }
 return new T.Vector3(-r*cos(t/r),.06,r*sin(t/r))
 }
 p.copy(location(phase));const dir=location(phase+.02).sub(p)
 actor.rotation.y=Math.atan2(-dir.x,-dir.z)
 const h=sights[index-4][4]
 if(wide){cam.position.set(0,h*.55,Math.max(h*1.52,r*2.2,r*1.45/cam.aspect));cam.lookAt(0,h*.60,0)}
 else{
 const behind=new T.Vector3(0,5.3,12).applyQuaternion(actor.quaternion)
 cam.position.copy(p).add(behind);cam.lookAt(p.x*.8,3,p.z*.8)
 }
 tip=Math.round(speed*3.6)+' km/h · '+(loop?'↻ Tur · ▶ Ieșire':'◀ Tur · Spre '+sights[(index-3)%sights.length][1].split(' · ')[0])
 }
 note.textContent=failed?'Model indisponibil · reîncearcă':pending?'Se încarcă modelele…':tip
 note.dataset.ready=String(!pending&&!failed)
 R.render(scene,cam)
 }
 return {get active(){return !!scene},frame}
}
