import {bridges,heritage} from "./skyrail.js"
import {findPass,passMove} from './overtake.mjs'
import {departure} from './departure.mjs'
function takeOver(prefs=false){
 if(!active&&!prefs||parking?.phase!==4)return
 const r=reverse
 parking=player.pull=null;player.curb=player.park=false
 v=player.v=0;resetBody();reverse=r;manual=true;displayGear()
}
function pullAway(dt){
 const p=player.pull
 if(p.stage===2){
 parkingTraffic(player,dt,fleet)
 if(p.stage!==3)return
 player.position.copy(p.spot);player.rotation.y=-p.base;player.v=0
 }
 if(!p.path){
 if(sim<(p.retryAt||0))return
 p.path=departure(player,streets);p.cursor=0
 if(!p.path){
 roomUntil=sim+2;p.retryAt=sim+.45
 if(!p.waiting){tell('Aștept spațiu · D/R pentru control manual');p.waiting=true}
 return
 }
 }
 p.cursor=Math.min(p.path.length-1,p.cursor+dt*26)
 const a=p.path[Math.floor(p.cursor)]
 player.position.set(a.a,0,a.z);player.rotation.y=-a.y
 reverse=a.reverse;displayGear();player.v=reverse?-2:2
 if(p.cursor>=p.path.length-1){player.pull=null;player.v=player.trip=0}
}
document.addEventListener('click',e=>{
 if(e.target.closest?.('#enter,#charge,#uturn,#places,#pick'))takeOver()
},true)
import {circleSpeed,passInCircle,entryOpen} from './merge.mjs'
import {junction,nearCircle,footPoint,crossingAt,onZebra} from './circles.mjs'
import {asphalt,polish,birds} from './citylife.js'
import {prepareExit} from './traffic.js'
import {orbit} from './orbit.js'
import {requestSpace,parkingTraffic,indicate} from './traffic.js'
import {Tracking,roll,Glide} from './tracking.js'
const tracking=new Tracking(),glide=new Glide()
import {alignment as laneAlignment,rejoin,plan,remaining,advance,ceiling} from './comfort.mjs'
import {pairs,talk} from './social.js'
import {bay,findBay} from './parking.mjs'
import {gardens,pathRibbon,distantCars} from './boulevard.js'
import {crowdRenderer,bikeModel} from './street.js'
import {prioritize,protect} from './pilot.mjs'
import {accelerate,segment} from './walk.mjs'
import {world,district} from './world.js'
import {warp,heading,approach,signal,canShift,turnPlan,move,hazard} from './pilot.mjs'
import {drive,state,clamp,ease,suspension} from './dynamics.mjs'
import * as audio from './sound.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import glb from './model.glb'
const $=id=>document.getElementById(id),R=new T.WebGLRenderer({antialias:false}),S=new T.Scene,C=new T.PerspectiveCamera(63,1,.09,520),V=T.Vector3,pi=Math.PI,{sin,cos,abs,hypot,round}=Math
R.domElement.id='world';document.body.append(R.domElement)
onresize=()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setPixelRatio(Math.min(1.5,devicePixelRatio));R.setSize(innerWidth,innerHeight)};onresize()
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture
const scans=heritage(S);bridges(S)
S.add(new T.HemisphereLight(0xe0f3ff,0x939485,1.8))
const sun=new T.DirectionalLight(0xfff1d2,2.65);sun.position.set(-80,55,40);S.add(sun)
let sky=new T.Mesh(new T.SphereGeometry(440,40,28),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 c=mix(vec3(.76,.89,.98),vec3(.12,.51,.89),smoothstep(.0,.38,h));float r=distance(d,normalize(vec3(-.82,.57,.4)));gl_FragColor=vec4(c+vec3(1.,.65,.24)*(.8*(1.-smoothstep(.069,.071,r))+.33*exp(-9.*r)),1.);}`}))
S.add(sky)
let seed=144,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const cube=new T.BoxGeometry,tiles=[],obj=new T.Object3D
function box(x,y,z,w,h,d,c){if(Math.max(w,d)>25&&y>=0){
 const res=Math.max(abs(x),abs(z))>320&&Math.min(w,d)>25?7:4,nx=Math.ceil(w/res),nz=Math.ceil(d/res)
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)tiles.push([x-w/2+w*(i+.5)/nx,y,z-d/2+d*(j+.5)/nz,w/nx,h,d/nz,c])
 }else tiles.push([x,y,z,w,h,d,c])}
const B=800,L=160
asphalt(S);const flock=birds(S)
for(let i=-B;i<=B;i+=L){
 for(let j=-B;j<B;j+=8)if(abs(j%160)>=16&&abs(j%160)<=144){
 box(i,.01,j,.15,.02,4,0xffdc83);box(j,.01,i,4,.02,.15,0xffdc83)
 }
 for(let j=-B;j<B;j+=L){
 for(let a of [-1,1]){
 for(let d=14;d<150;d+=8){
 box(i+6.5*a,.01,j+d,.14,.02,8,0xffefdc);box(j+d,.01,i+6.5*a,8,.02,.14,0xffefdc)
 }
 }
 }
}
// One shared, repeating staggered paver surface, bent with the street grid.
{
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d')
 let seed=92
 const noise=()=>((seed=seed*16807%2147483647)/2147483647)
 ctx.fillStyle='#484e53';ctx.fillRect(0,0,512,512)
 for(let row=0;row<16;row++)for(let col=-1;col<8;col++){
 const a=64*col+32*(row%2),b=row*32,n=124+Math.floor(noise()*24)
 ctx.fillStyle='#b9bdbb';ctx.fillRect(a+1,b+1,62,30)
 ctx.fillStyle='rgb('+n+','+(n+6)+','+(n+9)+')';ctx.fillRect(a+2,b+2,61,29)
 }
 const pixels=ctx.getImageData(0,0,512,512)
 for(let i=0;i<pixels.data.length;i+=4){
 const d=24*(noise()-.5)
 for(let k=0;k<3;k++)pixels.data[i+k]+=d
 }
 ctx.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 const geo=new T.BufferGeometry(),vertices=[],uv=[],faces=[]
 for(let i=-800;i<=800;i+=160)for(let j=-800;j<800;j+=160)for(const side of [-1,1])for(const horizontal of [true,false]){
 for(let t=0;t<=126;t+=2){
 const n=vertices.length/3
 for(const edge of [0,1]){
 const a=i+side*(6.585+edge*3.47),b=j+17+t
 const [u,w]=horizontal?warp(b,a):warp(a,b)
 vertices.push(u,.01,w);uv.push(t/3.47,edge)
 }
 if(t)faces.push(n-2,n-1,n,n,n-1,n+1)
 }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(faces);geo.computeVertexNormals()
 S.add(new T.Mesh(geo,new T.MeshLambertMaterial({map,side:T.DoubleSide})))
}
const updateSignals=world(S,box,rnd)
for(let a of [-1,1])for(let t of [-400,400]){box(a*811,1,t,1,2,800,0x6a8a54);box(t,1,a*811,800,2,1,0x6a8a54)}
// Grates and asphalt patches are at the same coordinates as the contact profiles.
for(let i=-800;i<=800;i+=160)for(let j=-320;j<=320;j+=160)for(let a of [-1,1]){
 if(j<320)for(let k=-2;k<=2;k++){
 box(i+a*3.2+k*.19,.016,j+24,.145,.03,.95,0x151a25)
 box(j+24,.016,i+a*3.2+k*.19,.95,.03,.145,0x151a25)}
 if(j>-320)for(let k=-2;k<=2;k++){
 let w=1.95-abs(k)*.4
 box(i+a*4.8+k*.35,.015,j-29,.36,.025,w*.7,0x202231)
 box(j-29,.015,i+a*4.8+k*.35,w*.7,.025,.36,0x202231)}
}
gardens(S,box)
const ribbon=pathRibbon(S)
for(let k=tiles.length-1;k>=0;k--)if(nearCircle(tiles[k][0],tiles[k][2],11))tiles.splice(k,1)
import {path as paving,grass} from './materials.js'
const sections={}
for(let t of tiles)(sections[[Math.floor(t[0]/80),Math.floor(t[2]/80),t[6]===0xc3b5a4?1:t[6]===0x72a249?2:0]]??=[]).push(t)
for(let tiles of Object.values(sections)){
const ground=tiles[0][6]===0xc3b5a4?paving:tiles[0][6]===0x72a249?grass:null
const mat=ground||new T.MeshLambertMaterial()
if(!ground)mat.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
 vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
 mvPosition=modelViewMatrix*mvPosition;
 gl_Position=projectionMatrix*mvPosition;`)}
const city=new T.InstancedMesh(cube,mat,tiles.length);city.frustumCulled=true
tiles.forEach(([x,y,z,w,h,d,c],i)=>{const [a,b]=warp(x,z);obj.position.set(a,y,b);obj.rotation.y=d===8?-heading(x,z,0):w===8?pi/2-heading(x,z,pi/2):0;obj.scale.set(w,h,d);obj.updateMatrix();city.setMatrixAt(i,obj.matrix);if(!ground)city.setColorAt(i,new T.Color(c))});city.onBeforeRender=()=>{};S.add(city);city.computeBoundingSphere();city.userData.chunk=true}
let player=new T.Group;S.add(player)
function part(g,x,y,z,w,h,d,c,lit=false){let m=new T.Mesh(cube,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m}
function robot(){
 const g=new T.Group;S.add(g)
 const white=0xe6eaf2,black=0x141925
 function pod(parent,x,y,z,w,h,d,c){
 let m=new T.Mesh(new T.SphereGeometry(1,12,10),new T.MeshStandardMaterial({color:c,roughness:.33,metalness:.28}));m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m}
 pod(g,0,1.08,0,.165,.22,.115,black)
 pod(g,0,1.34,0,.227,.232,.129,white)
 part(g,0,1.53,0,.11,.15,.1,black)
 pod(g,0,1.68,0,.123,.163,.133,white)
 pod(g,0,1.673,-.05,.12,.15,.114,0x050917)
 part(g,0,1.391,-.126,.096,.018,.01,black)
 part(g,0,1.36,-.13,.018,.065,.01,black)
 g.limbs=[]
 for(let a of [-1,1]){
 let arm=new T.Group,leg=new T.Group
 arm.position.set(a*.239,1.43,0);leg.position.set(a*.099,.94,0);g.add(arm,leg)
 pod(arm,0,-.016,0,.073,.092,.084,black);pod(arm,0,-.187,0,.062,.157,.069,white)
 pod(arm,0,-.34,0,.06,.062,.06,black);pod(arm,0,-.481,-.017,.06,.142,.069,white)
 pod(arm,0,-.666,-.052,.049,.097,.06,black)
 pod(leg,0,-.21,0,.087,.24,.093,white);pod(leg,0,-.45,0,.073,.08,.08,black)
 pod(leg,0,-.67,0,.074,.21,.08,white);pod(leg,0,-.878,-.045,.08,.064,.148,black)
 g.limbs.push(arm,leg)
 }
 return g
}
function pose(g,t){g.limbs.forEach((p,i)=>p.rotation.x=(i===0||i===3?1:-1)*t*.42)}
let me=robot();me.visible=false
// Joint pivots for the pedestrian only; seated passengers have their own rig.
for(const [i,p] of me.limbs.entries()){
 const joint=new T.Group();joint.position.y=i%2?-.45:-.34
 for(const o of p.children.slice(i%2?2:3)){o.position.y-=joint.position.y;joint.add(o)}
 p.add(joint);p.hinge=joint
}
import {ladder} from './climb.js'
function groundAt(a,b){
 const edge=Math.min(abs(a-round(a/160)*160),abs(b-round(b/160)*160))
 const n=nearCircle(a,b,11)
 if(n&&hypot(a-n.x,b-n.z)<n.r+8)return .038
 if(edge<10)return onZebra(a,b)?.098:edge>6.58?.01:-.018
 if(n)return -.018
 if(abs(a)<148&&abs(a)>12&&b>12&&b<148){
 if(visit.indoors(a,b))return .27
 if(abs(b-80)<2.5||abs(abs(a)-80)<2.5)return .259
 }
 return .19
}
function plantFeet(floor){
 me.updateMatrixWorld(true)
 let low=Infinity
 for(const i of [1,3]){
 const shoe=me.limbs[i].hinge.children[1],e=shoe.matrixWorld.elements
 low=Math.min(low,e[13]-hypot(e[1],e[5],e[9]))
 }
 me.position.y+=floor-low
}
$('climb').onclick=()=>{
 if(!active||!walk||parking||walk.path?.cross)return
 if(walk.ladder){if(!walk.ladder.t){walk.ladder.remove();walk.ladder=null}else tell('▼ Coboară până la sol');return}
 const [a,b]=warp(x,z)
 const q=ladder(S,new V(a,groundAt(x,z),b),heading(x,z,yaw))
 if(!q){tell('Apropie-te și privește spre obiect');return}
 walk.cruise=walk.speed=walk.motion=0;walk.ladder=q;freeLook.home()
 tell('▲ Urcă · ▼ Coboară')
}
function climbStep(dt){
 const q=walk.ladder,dir=Number(!!keys.w)-Number(!!keys.s)
 q.t=clamp(q.t+dir*dt*1.6,0,q.length)
 const phase=q.t/q.length*q.steps*pi
 me.position.copy(q.base).addScaledVector(q.vector,q.t/q.length)
 me.rotation.set(-.07,-q.angle,.032*sin(phase),'YXZ')
 for(const [i,p] of me.limbs.entries()){
 const lift=(i<2?1:-1)*cos(phase)
 p.rotation.z=0;p.rotation.x=i%2?.59+.33*lift:2.55-.31*lift
 p.hinge.rotation.x=i%2?-1.05-.46*lift:.32+.2*lift
 }
 walk.speed=dir&&q.t<q.length?1.6:0
 if(dir<0&&!q.t){q.remove();walk.ladder=null;walk.speed=0;gait(0,dt,groundAt(x,z),0);glide.ready=false}
}
function ladderCamera(dt){
 const q=walk.ladder,a=q.angle,focus=me.position.clone();focus.y+=1.15
 if(walk.pov){C.position.copy(focus);C.position.y+=.32;C.rotation.set(.45,-a,0,'YXZ');C.near=.04;C.updateProjectionMatrix()}
 else if(q.tree){C.position.copy(focus).add(new V(-sin(a)*2.1-cos(a)*2.6,-1.45,cos(a)*2.1-sin(a)*2.6));C.lookAt(focus)}
 else{C.position.copy(focus).add(new V(-sin(a)*3.2+cos(a)*1.6,.85,cos(a)*3.2+sin(a)*1.6));C.lookAt(focus)}
 freeLook(C,focus,dt,true);sky.position.copy(C.position)
}
function gait(distance,dt,floor,turn){
 const speed=distance/Math.max(.00001,dt)
 walk.motion=ease(walk.motion||0,Math.min(1,speed/1.5),9,dt)
 walk.lean=ease(walk.lean||0,turn,6,dt)
 walk.pace=ease(walk.pace||0,speed,7,dt)
 stride+=distance/(1.25+.22*walk.pace)
 if(distance&&stride-lastStep>.46){audio.tread();lastStep=stride}
 const t=stride*2*pi,m=walk.motion,run=clamp((walk.pace-1.6)/2.9,0,1)
 me.position.set(x,floor+.008+.009*sin(sim*2.35)+m*(.031-.029*cos(2*t)),z)
 me.rotation.set(-m*(.044+.107*run),-yaw+.064*sin(t)*m+.018*sin(sim*1.6),.04*cos(t)*m-.057*walk.lean+.009*sin(sim*1.22),'YXZ')
 for(const [i,p] of me.limbs.entries()){
 const side=i<2?-1:1,leg=i%2,phase=t+(i<2?pi:0)
 p.rotation.x=leg?m*(.36+.32*run)*sin(phase):.06-m*(.31+.3*run)*sin(phase-.22)+.04*sin(sim*2+side)
 p.rotation.z=side*(leg?.018:.09+.025*cos(phase)*m)
 p.hinge.rotation.x=leg?-.04-m*(.54+.7*run)*Math.max(0,cos(phase))**2:.22+.84*run+.09*sin(phase)*m+.03*sin(sim*2.1)
 }
 plantFeet(groundAt(x,z))
}
function walkCamera(dt,wx,wz){
 const m=walk.motion||0,t=stride*2*pi,lean=walk.lean||0
 const breath=sin(sim*2.35),sway=m*sin(t+.25),bob=m*sin(2*t-.38)
 if(walk.pov){
 const a=heading(x,z,yaw),lat=.037*sway+.006*sin(sim*1.3)
 C.position.set(wx+.18*sin(a)+lat*cos(a),me.position.y+1.39+.024*bob+.009*breath,wz-.18*cos(a)+lat*sin(a))
 C.rotation.set(-.085+.013*bob+.004*breath,-a+.013*sway+.035*lean,.023*sway-.047*lean+.004*sin(sim*1.9),'YXZ')
 C.near=.04;C.fov=81;C.updateProjectionMatrix();freeLook(C,glide.center,dt,true)
 }else{
 C.translateX(.045*sway+.07*sin(sim*.81)+.15*lean)
 C.position.y+=.023*bob+.018*breath
 C.rotateZ(.007*sway-.018*lean);C.rotateX(.003*breath+.003*bob)
 }
 sky.position.copy(C.position)
}
const crew=[],driver=robot()
function gild(g){
 g.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===0xe6eaf2){
 o.material.color.set(0xffbf32);o.material.metalness=.64;o.material.roughness=.24
 }})
}
gild(me);gild(driver)
function sit(g,lotus){
 for(const [i,p] of g.limbs.entries()){
 const side=i<2?-1:1
 if(i%2){
 p.rotation.x=1.48
 const knee=new T.Group();knee.position.y=-.45;p.add(knee)
 for(const o of p.children.slice(2,4)){o.position.y+=.45;knee.add(o)}
 if(lotus){p.rotation.y=-side*1.12;knee.rotation.y=side*2.52}
 else knee.rotation.x=-1.38
 }else p.rotation.x=lotus?.81:1.04
 }
}
driver.position.set(-.37,-.47,-.05);sit(driver,false)
const spots=[[.4,-.47,-.05],[-.5,-.47,.81],[0,-.47,.81],[.5,-.47,.81],[-.42,.51,-.47],[.42,.51,-.47],[-.42,.51,.51],[.42,.51,.51],[-.41,-.09,-1.49],[.41,-.09,-1.49]]
function board(b,n=crew.length){
 const seat=robot()
 seat.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===0xe6eaf2)o.material.color.copy(b.colors[0])})
 if(n<10){seat.position.set(...spots[n]);sit(seat,n>=4);player.add(seat)}
 else seat.position.copy(player.position)
 crew.push({seat,b,n});b.passenger=true
}
function company(dt,inside){
 if(driver.parent!==player)player.add(driver)
 driver.visible=started&&!inside&&!walk&&!me.visible&&!player.removed
 crew.forEach(({seat,n:i})=>{
 if(i<10){if(seat.parent!==player)player.add(seat);return}
 const j=i-10,l=(j%2?1:-1)*2.1,d=Math.floor(j/2)*1.3
 const a=player.position.x+cos(yaw)*l-sin(yaw)*d,c=player.position.z+sin(yaw)*l+cos(yaw)*d
 const [u,w]=warp(a,c),p=seat.position,dist=hypot(u-p.x,w-p.z)
 if(active&&dist>.06){
 seat.rotation.y=-Math.atan2(u-p.x,p.z-w)
 p.lerp(new V(u,.2,w),Math.min(1,dt*Math.max(5,abs(v)+2,dist*.9)/dist))
 }
 pose(seat,dist>.15?sin(sim*10):0)
 })
}

import {patrol} from './pavement.mjs'
let walkers=[]
for(let i=-720;i<=720;i+=160)for(let j=-720;j<=720;j+=160)for(let k=0;k<96;k++)
 walkers.push({cx:i,cz:j,s:k*544/96+rnd(),vel:(k%2?1:-1)*1.32,colors:[new T.Color().setHSL(walkers.length*.618034%1,.78,.62),new T.Color().setHSL((walkers.length*.381966+.37)%1,.74,.28)]})
walkers.forEach((b,i)=>b.serial=i+1);pairs(walkers)
const renderCrowd=crowdRenderer(S)
function sidewalk(b){
 let n=(b.s%544+544)%544,k=Math.floor(n/136),q=n%136-68
 return [b.cx+[q,68,-q,-68][k],b.cz+[-68,q,68,-q][k],pi/2*(k+1)+(b.vel<0?pi:0)]
}
function footpath(px,pz){
 let best=Infinity,at
 for(let n=0;n<walkers.length;n+=96){let b=walkers[n],a=clamp(px-b.cx,-68,68),c=clamp(pz-b.cz,-68,68)
 for(let s of [68+a,204+c,340-a,476-c]){
 let t={cx:b.cx,cz:b.cz,s,vel:1},[u,w]=sidewalk(t),d=hypot(px-u,pz-w)
 if(d<best){at=t;best=d}
 }}
 return at
}
let fleet=[],cop,walk=null,choice=0,options=[],stride=0,chill=false,reverse=false,camYaw=0,camLead=0,body=state(),lastStep=0
const beacon=new T.Mesh(new T.ConeGeometry(.45,1,6),new T.MeshBasicMaterial({color:0x55ffcc}));S.add(beacon);beacon.rotation.z=pi
import {cooperate,passStep} from './gridlock.mjs'
import {Streets,footprint} from './collision.mjs'
function roadGrid(){
 const grid=new Streets()
 for(const [x,y,z,w,h,d] of tiles){
 if(abs(x)===811||abs(z)===811)continue // Perimeter already follows the warped mesh in Streets.
 if(y+h/2<.24||y-h/2>1.65||w>5||d>5)continue
 const [u,v]=warp(x,z)
 let width=0,length=0
 for(const a of [-w/2,w/2])for(const b of [-d/2,d/2]){
 const [p,q]=warp(x+a,z+b)
 width=Math.max(width,abs(p-u));length=Math.max(length,abs(q-v))
 }
 grid.add({x:u,z:v,c:1,s:0,width,length})
 }
 return grid
}
let streets=roadGrid(),footBox=null,crowdBoxes=[]
import {stations,clearBay,cable,nearbyBay} from './charging.js'
const chargers=stations(S,streets),showCable=cable(S)
let consumption=5
try{const saved=localStorage.getItem("tifConsumption");if(saved!==null&&Number.isFinite(+saved))consumption=clamp(+saved,0,100)}catch{}
let returnDelay=2,routePower=false
try{if(localStorage.tifCameraDelay!=null)returnDelay=+localStorage.tifCameraDelay}catch{}
async function loading(value,label){
 $('meter').value=value;$('phase').textContent=label;$('percent').textContent=value+'%'
 await new Promise(done=>setTimeout(done,24))
}
function finishLoading(){
 $('startup')?.remove();$('panel').classList.remove('booting')
}
async function makeFleet(model){
 let palette=[0xfafafa,0xb81c27,0x2459a4,0x292f38,0xc0c9d1,0x00746b,0xf6f5ea,0x414653,0xd18d32]
 const bays=[...chargers];const far=distantCars(model,palette)
 const movingBike=bikeModel(true),parkedBike=bikeModel(false)
 let live=0,parkedCount=0
 for(let i=0;i<680||live<864||parkedCount<4194;i++){
 if(i>24000)break
 const extra=i>=680
 const parkedExtra=live>=864
 const nExtra=i-680
 const laneExtra=(nExtra*17)%44
 const axisExtra=laneExtra%2?'x':'z',dirExtra=laneExtra%4<2?1:-1
 const lineExtra=(Math.floor(laneExtra/4)-5)*160
 const cycle=Math.floor(nExtra/440)
 const alongExtra=((Math.floor(nExtra/44)+laneExtra*3)%10-5)*160+23+(parkedExtra?((cycle*7)%17)*7:22+cycle%4*22)
 if(extra&&parkedExtra){
 const side=lineExtra+(axisExtra==='x'?dirExtra:-dirExtra)*8.55
 if(abs(side)>809||!bay(axisExtra,lineExtra,dirExtra,alongExtra,[]))continue
 }
 let g=i?new T.Group:player;S.add(g)
 // Three otherwise walks every hidden vehicle subtree on every render.
 g.updateMatrixWorld=function(force){if(this.visible)T.Group.prototype.updateMatrixWorld.call(this,force)}
 g.detail=()=>{
 if(g.shell)return
 const shell=model.clone()
 shell.traverse(o=>{if(o.isMesh&&/doorl2sub11|hoodsub00021/i.test(o.material.name)){o.material=o.material.clone();o.material.color.set(palette[i%palette.length])}})
 g.add(shell);g.shell=shell
 }
 if(!i)g.detail()
 
 g.checkFront=(axis,line,dir,t)=>clearBay(streets,axis,line,dir,t,g.bounds,true)
 g.soc=80;g.idNo=i+1;g.dir=i%4<2?1:-1;g.axis=i%2?'x':'z';g.position[g.axis]=rnd()*1540-770
 g.position[i%2?'z':'x']=((i*7)%11-5)*160+g.dir*(i%2?4:-4)
 g.rotation.y=i%2?-pi/2*g.dir:g.dir>0?pi:0;g.v=8+rnd()*9;g.cruise=g.v
 g.bike=!extra&&(i>=96&&i<120||i>=120&&i%11===0);g.curb=extra?parkedExtra:i>=120
 if(!g.bike){g.low=far[i%far.length].clone();g.add(g.low)}
 if(g.bike){g.shell=(g.curb?parkedBike:movingBike).clone();g.add(g.shell);}
 if(extra){
 g.axis=axisExtra;g.dir=dirExtra
 g.position[g.axis]=alongExtra
 g.position[g.axis==='x'?'z':'x']=lineExtra+(g.axis==='x'?g.dir:-g.dir)*(g.curb?8.55:4)
 g.rotation.y=g.axis==='x'?-pi/2*g.dir:g.dir>0?pi:0
 if(g.curb){g.park=true;g.v=0}
 }else if(g.curb){
 const n=i-120,vary=n%2,road=Math.floor(n/2)%5,block=Math.floor(n/20)%4,slot=Math.floor(n/80)
 g.axis=vary?'x':'z';g.dir=Math.floor(n/10)%2?1:-1
 g.position[g.axis]=-320+block*160+[23,36,51,76,88,111,135][slot]+(rnd()-.5)*5
 const target=g.position[g.axis],line=(road-2)*160
 let bay=findBay(g.axis,line,g.dir,target,bays,120)
 if(!bay){g.dir*=-1;bay=findBay(g.axis,line,g.dir,target,bays,640)}
 if(!bay){S.remove(g);continue}
 bays.push(bay);g.position.set(bay.x,0,bay.z)
 g.rotation.y=vary?-Math.PI/2*g.dir:g.dir>0?Math.PI:0;g.park=true;g.v=0
 }else if(i){
 const n=i-1,along=n%2,lane=Math.floor(n/4)%11
 g.position[g.axis]=((Math.floor(n/44)*3+lane*7)%10-5)*160+68+Math.floor(n%4/2)*26
 g.position[along?'x':'z']=(lane-5)*160+g.dir*(along?-4:4)
 }
 if(i===0){g.position.set(4,0,64);g.rotation.y=0;g.v=0}
 if(g.curb&&onZebra(g.position.x,g.position.z)){S.remove(g);continue}
 if(g.curb&&chargers.some(p=>hypot(g.position.x-p.x,g.position.z-p.z)<13)){S.remove(g);continue}
 if(outside(g.position.x,g.position.z)||!streets.accept(g)){
 const origin=g.position[g.axis]
 let placed=false
 if(!g.curb)for(let d=1;d<=100;d++){
 const t=origin+(d%2?1:-1)*Math.ceil(d/2)
 if(abs(t)>785)continue
 g.position[g.axis]=t
 if(!outside(g.position.x,g.position.z)&&streets.accept(g)){placed=true;break}
 }
 if(!placed){S.remove(g);continue}
 }
 if(!g.bike){
 if(g.curb)parkedCount++;else live++
 if((live+parkedCount)%400===0)await loading(40+Math.floor(58*(live+parkedCount)/5058),'Se pregătește traficul…')
 if(extra&&g.curb)bays.push({u:g.bounds.x,w:g.bounds.z})
 }
 g.homeDir=g.dir;g.homeAxis=g.axis;g.homeCurb=g.curb;g.home=[g.position.clone(),g.rotation.y,g.v];fleet.push(g)
 }
 cop=fleet.find(g=>g.idNo===96)||fleet.find(g=>g!==player&&!g.bike&&!g.curb);cop.flash=part(cop,0,1.47,0,1.2,.15,.33,0x147cff,true);cop.flash.visible=false
}
const gate=new T.Group;S.add(gate);let ring=new T.Mesh(new T.TorusGeometry(6,.25,8,48),new T.MeshBasicMaterial({color:0x45ffdc}));ring.rotation.x=pi/2;ring.position.y=.3;gate.add(ring)
gate.add(new T.Mesh(new T.CylinderGeometry(6,6,40,32,1,true),new T.MeshBasicMaterial({color:0x35ffce,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide})))
let arrow=new T.Mesh(new T.ConeGeometry(1.2,2,5),ring.material);arrow.rotation.z=pi;gate.add(arrow)
let cabin=false
let keys={},active=false,started=false,mode=false,x=4,z=64,yaw=0,v=0,money=0,time=0,stage=0,heat=0,cool=0,view=0,notice=0,clock=0,record=0
try{record=+localStorage.tifDrive||0}catch{}
const route=[[4,32],[50,4],[100,4],[156,72],[87,156],[55,156],[-4,215],[-4,265],[-64,316],[-98,316]]
function tell(t){$('msg').textContent=t;notice=2}
const gap=t=>abs(t-round(t/L)*L),blocked=(a,b)=>Math.max(abs(a),abs(b))>807||Math.min(gap(a),gap(b))>7.55
let pilot={},warning='',beepAt=0,lastTone='',sim=0
let manual=false,target=null,pending=null,queued=0,recover=false,uRequest=false,cap=60,checkAt=0
let manualChoice=false,roomUntil=0,stoppedFor=0
try{manualChoice=localStorage.tifManual==='1'}catch{}
manual=$('manual').checked=manualChoice
function clearAssist(){target=pending=null;queued=0;recover=uRequest=false;checkAt=0;cap=60}
function requestTurn(side){
 if(visit.active)return
 if(!active||parking)return
 if(walk)return
 if(manual)return
 if(pilot.align||pilot.pass){queued=side;return}
 if(outside(x,z)){pilot.exit=pilot.exit===side?0:side;return}
 if(turning||pilot.arc||pending!==null||uRequest){queued=side;return}
 if(pilot.plan?.side===side){pilot.plan=null;recover=false;return}
 pilot.plan=plan(x,z,yaw,side,reverse)
 if(pilot.plan&&junction(pilot.plan.i,pilot.plan.j)){
 pilot.exit=pilot.exit===side?0:side;pilot.plan=null;recover=false;return
 }
 recover=!!pilot.plan?.late;checkAt=0
 if(!pilot.plan)tell('Nu există stradă în această direcție')
 else if(recover){target=target??abs(v);tell('Revin la intersecție')}
}
function control(dt,risk,turn){
 const pedal=keys.w,slow=keys.s||keys[' '],sg=reverse?-1:1
 if(parked)return 0
 if(pending!==null){
 target=clamp(target+dt*(pedal?10:slow?-10:0),0,pending?7:201/3.6)
 const speed=Math.max(0,abs(v)-dt*6)
 if(speed<=.001||risk.distance<.36){
 reverse=pending;pending=null;body.acc=0;displayGear();checkAt=0;return 0
 }
 return Math.sign(v)*speed
 }
 if(slow)target=null
 if(uRequest){
 const speed=Math.max(0,abs(v)-dt*(risk.brake?8:4))
 if(speed<=1.7||risk.distance<.36){beginU();return 0}
 return Math.sign(v)*speed
 }
 if(recover&&pilot.plan){
 const d=-remaining(pilot,pilot.plan)
 if(d<=.03&&abs(v)<.5){recover=false;checkAt=0;return 0}
 if(slow)return 0
 const want=-sg*Math.min(3,Math.sqrt(Math.max(0,d)*4))
 if(risk.brake)return 0
 return v+clamp(want-v,-dt*7,dt*7)
 }
 if(risk.brake)target=null
 let speed=drive(body,v,dt,pedal&&!reverse&&!risk.brake,slow||risk.brake,pedal&&reverse&&!risk.brake,manual?turn:0,chill)
 if(risk.brake&&risk.distance<.36){body.acc=0;return 0}
 if(slow||risk.brake)return speed
 if(target!==null&&pedal)target=Math.max(target,abs(speed))
 const desired=target??abs(speed)
 if(!manual){
 if(outside(x,z))cap=10
 else if(sim>=checkAt){cap=ceiling(pilot,reverse,abs(v));checkAt=sim+.06}
 if(desired>cap+.01)target=desired
 }
 if(target!==null){
 const to=Math.min(target,manual?60:cap)
 speed=sg*(abs(v)+clamp(to-abs(v),-dt*5,dt*(chill?1.6:3)))
 if(abs(abs(speed)-target)<.001)target=null
 }
 return speed
}
function resetBody(){clearAssist();turning=null;pilot={};warning='';body=state();camYaw=yaw;camLead=0;parked=false;reverse=false;keys={};displayGear()}
function ui(){
 $('enter').textContent=walk?'E · URCĂ':'WALK'
 $('enter').classList.toggle('walking',!!walk)
 $('pick').hidden=!walk
 updateShiftVisibility()
 for(let k of ['horn','power'])$(k).hidden=!!walk
 $('power').textContent=chill?'CHILL':'STANDARD'
}
function stopPursuit(){heat=0;cop.flash.visible=false}
function lightBrake(dt,risk,others){
 if(reverse||parked||recover||pending!==null||uRequest||manual){redStop=null;return null}
 if(!redStop&&risk.reason==='SEMAFOR'){
 const j=approach(x,z,yaw)
 if(j.d>=15&&j.d<=20+v*v/8+v*.32)redStop={...j,stop:false}
 }
 if(!redStop)return null
 const j=redStop,d=(j.i-x)*j.a+(j.j-z)*j.b-18
 if(signal(j.i,j.j,j.a,sim)===2&&v>=0){redStop=null;return null}
 if(pilot.ring&&!manual&&!reverse){
 const limit=circleSpeed(pilot.ring,player,fleet,streets)
 risk.brake=limit===0||limit<8&&v>limit
 risk.alert=risk.brake;risk.distance=limit===0?0:Infinity
 risk.reason=risk.brake?'PRIORITATE ÎN GIRATORIU':''
 }
 if(risk.brake&&risk.reason!=='SEMAFOR'&&v>=0)return null
 target=null;body.acc=0
 if(!j.stop){
 const decel=clamp(v*v/(2*Math.max(.2,d)),2,8.5)
 const next=Math.max(0,v-decel*dt)
 if(next===0)j.stop=true
 return next
 }
 const clear=!others.some(g=>{
 const a=g.x-x,b=g.z-z,behind=-a*j.a-b*j.b
 return behind>0&&behind<10&&abs(a*j.b-b*j.a)<3
 })
 if(d<-.18&&d>-6&&clear&&signal(j.i,j.j,j.a,sim)!==2){
 warning='CORECȚIE · SEMAFOR'
 return Math.max(-1.25,v-1.6*dt,-Math.sqrt(-2*d))
 }
 return Math.min(0,v+dt*3)
}
let parking=null,redStop=null,skidAt=0
const smooth=t=>t*t*(3-2*t)
let destination=null,nextChargeAlert=0,alertEnd=0
function batteryAlert(){
 const t=performance.now()
 if(rescue||walk||player.removed||player.soc>20||parking?.phase===6||!started){
 nextChargeAlert=alertEnd=0
 }else if(active&&t>=nextChargeAlert){
 nextChargeAlert=t+30000;alertEnd=t+3700;audio.chargeReminder()
 }
 $('lowBattery').hidden=!active||t>=alertEnd
}
$('charge').onclick=()=>goCharge()
function goCharge(site){
 if(!active||walk||visit.active)return
 if(outside(x,z)){tell('Ieși din giratoriu pentru încărcare');return}
 if(parking?.phase===8){
 prepareExit(player);player.pull.clock=3.2;parking.phase=4;parking.elapsed=0;parked=false;displayGear();return
 }
 if(parking)return
 if(routePower&&!site){routePower=false;target=0;pilot.plan=null;tell('Traseu anulat');return}
 if(player.soc>80){tell('Baterie peste limita de 80%');return}
 if(turning||pilot.arc||pending!==null){tell('Finalizează manevra');return}
 const [u,w]=warp(x,z),distance=p=>hypot(u-p.u,w-p.w)
 const nearest=chargers.slice().sort((a,b)=>distance(a)-distance(b))
 destination=site||nearest[0]
 if(!destination)return
 manual=false
 routePower=true;reverse=parked=false;keys={};clearAssist();pilot={};displayGear()
}
function dock(p){
 const h=p.axis==='x',side=h?'z':'x',normal=h?p.dir:-p.dir
 const y=h?p.dir*pi/2:p.dir<0?0:pi,dy=Math.atan2(sin(y-yaw),cos(y-yaw))
 const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz)
 if(abs(dy)>1.05||d>15||abs(v)>6||(d>2&&abs(p[p.axis]-player.position[p.axis])<3&&abs(player.position[side]-p[side])>2))return false
 const q={station:p,pos:p,axis:p.axis,line:p.line,dir:p.dir,side,normal,t:p.t,origin:player.position[p.axis]*p.dir,delta:0,phase:1,elapsed:0,duration:Math.max(.45,d/3),startX:x,startZ:z,startY:yaw,dy,align:true,front:(dx*sin(yaw)-dz*cos(yaw))>=0}
 for(let i=1;i<=60;i++){
 const [a,b,r]=alignment(q,i/60)
 if(streets.hit(footprint(a,b,r),player.bounds))return false
 }
 parking=q;player.axis=p.axis;player.dir=p.dir
 routePower=false;clearAssist();pilot={};keys={};return true
}
function alignment(q,k){
 const p=q.pos,h=p.axis==='x',l=smooth(k)
 const side=(p[q.side]-(h?q.startZ:q.startX))*q.normal
 const bend=(q.front?1:-1)*Math.atan2(side*6*k*(1-k),Math.max(4,abs(p[p.axis]-q.origin*p.dir)))
 return [q.startX+(p.x-q.startX)*(h?k:l),q.startZ+(p.z-q.startZ)*(h?l:k),q.startY+q.dy*k+bend]
}
function chargeRoute(){
 const p=destination
 const h=abs(sin(yaw))>.7,axis=h?'x':'z',dir=Math.sign(h?sin(yaw):-cos(yaw))
 const line=round((h?z:x)/160)*160,origin=(h?x:z)*dir
 const turnAround=()=>{target=0;uRequest=true;pilot.plan=null}
 if(pilot.plan){target=5;return}
 if(axis!==p.axis||line!==p.line){
 // Route via the crossing of the streets or use a connector for parallel roads.
 const crossing=axis===p.axis?clamp(Math.ceil((origin+.1)/160)*160,-800,800)*dir:p.line
 const remaining=crossing*dir-origin
 if(remaining< -8){turnAround();return}
 target=remaining>35?12:5
 if(remaining<=35){
 const want=axis===p.axis?p.line-line:p[p.axis]-line
 requestTurn(Math.sign(want)*(h?dir:-dir))
 }
 return
 }
 const diff=p.t-origin
 if(p.dir!==dir){
 // Pass the selected bay before reversing direction to approach on its side.
 const until=-p.t-origin+12
 if(until>1){target=Math.min(11,Math.sqrt(until*3));return}
 turnAround();return
 }
 if(hypot(p.x-x,p.z-z)<=15){
 if(dock(p))return
 if(abs(v)>6){target=2;return}
 if(abs(player.position[h?'z':'x']-line)>6){target=0;roomUntil=sim+2;return}
 }
 if(diff< -12){turnAround();return}
 const left=diff+10
 if(left<9){
 if(clearBay(streets,axis,line,dir,p.t,player.bounds)){
 routePower=false;parkStart(p)
 }else{target=0;roomUntil=sim+2}
 }else target=Math.min(13,Math.sqrt(4*(left-7)))
}
function parkStart(station=null){
 if(!station&&(outside(x,z)||pilot.ring)){walkQueued=true;manual=false;reverse=parked=false;target=6;displayGear();tell("WALK · parchez după ieșirea din giratoriu");return}
 if(parking||walk||turning)return
 if(pilot.arc||pilot.pass){tell('WALK · după viraj');walkQueued=true;return}
 const horiz=abs(sin(yaw))>.7,axis=horiz?'x':'z',side=horiz?'z':'x'
 const dir=Math.sign(horiz?sin(yaw):-cos(yaw)),line=round((horiz?z:x)/160)*160
 const normal=dir*(horiz?1:-1),origin=(horiz?x:z)*dir
 if(!station&&abs(line+normal*12)>790){$('uturn').click();walkQueued=true;return}
 const stop=origin+Math.min(32,Math.max(0,v)**2/12)
 let pos=station,front=false
 if(!station){
 const reserved=[]
 for(const g of fleet)if(g.pull&&g.pull.stage!==2){
 const [u,w]=warp(g.pull.spot.x,g.pull.spot.z);reserved.push({u,w})
 }
 const closeBehind=fleet.some(g=>g!==player&&!g.curb&&abs(g.position[side]-line-normal*4)<2.8&&
 g.position[axis]*dir<origin&&g.position[axis]*dir>origin-16)
 pos=nearbyBay(streets,axis,line,dir,stop,player.bounds,closeBehind,reserved)
 if(!pos){
 clearAssist();keys={};v=player.v=body.acc=0
 tell('WALK · Nu e loc aici. Oprire.');return
 }
 front=pos.front
 }
 const t=pos[axis]*dir,delta=station?t+10-origin:stop+pos.d-origin
 player.axis=axis;player.dir=dir
 parking={station,front,axis,side,dir,normal,origin,line,pos,t,delta,phase:0,elapsed:0,initial:v,
 duration:Math.max(.65,abs(delta)/9,abs(v)/5),y:horiz?dir*pi/2:dir<0?0:pi}
 clearAssist();pilot={};keys={};parked=false;cancelDrag();redStop=null
}
let walkQueued=false
const walkPending=()=>walkQueued||!!(parking&&!parking.station&&parking.phase<=2)
function cancelWalk(){
 if(!active||!walkPending())return
 if(walkQueued){walkQueued=false;uRequest=false;target=null}
 if(parking){
 const midway=parking.phase>0
 parking=null;me.visible=false;me.rotation.x=0
 player.curb=player.park=false
 v=player.v=0;resetBody()
 // Preserve the actual pose, including when already partly inside the bay.
 if(midway)manual=true
 ui()
 }
 tell('WALK anulat')
}
import {selectVehicle,runPath,robotBox,doors} from './transfer.js'
import {lines} from './dialogue.mjs'
import {pursuit as passengerPursuit} from './pursuit.js'
const chase=passengerPursuit()
let guest=null,visiblePeople=[],talkLine=null
const conversation=$('conversation')
function dismiss(){
 conversation.hidden=true;talkLine=null
 if(guest){guest.returning=true;guest.hop=false;guest.path=null;guest.retry=0;keys={}}
}
function speak(text,options){
 talkLine=text;conversation.hidden=false
 $('question').textContent=text
 $('answers').replaceChildren()
 for(const [label,action] of options){
 const b=document.createElement('button');b.textContent=label;b.onclick=action;$('answers').append(b)
 }
}
function chat(n){
 const [a,b,c,d]=lines[lines.length-8+n%8]
 const more=()=>chat(n+1),bye=['Pe curând!',dismiss]
 speak(a,[[b,()=>speak(c,[[d,more],['Mai povestește!',()=>chat(n+2)],bye])],['Schimbăm subiectul?',more],bye])
}
function invite(b){
 if(!active||visit.active||rescue||parking?.to||!b.last||b.passenger||chase.runners.has(b))return
 if(!walk){
 chase.invite(b,crew.length+chase.runners.size)
 tell('Spre mașină · '+chase.runners.size)
 return
 }
 if(guest||parking)return
 walk.speed=walk.cruise=0;keys={}
 const [a,c,r]=b.last
 guest={b,a,c,r,home:{x:a,z:c},retry:0,started:sim}
 tell('Vine să vorbiți')
}
function meet(dt){
 if(!walk&&!parking?.to&&!rescue)chase.update(dt,sim,player,streets,(b,n)=>{
 board(b,n);tell('Grup · '+crew.length)
 })
 if(!guest)return
 const g=guest,b=g.b
 if(!g.returning&&(!walk||parking||walk.speed>1))dismiss()
 if(!conversation.hidden)return
 if(!g.path&&sim>=g.retry){
 g.retry=sim+1.5
 const ends=g.returning?[g.home]:Array.from({length:12},(_,i)=>({x:x+1.85*cos(i*pi/6),z:z+1.85*sin(i*pi/6)}))
 g.path=runPath(streets,null,null,{x:g.a,z:g.c},null,ends,true)
 if(!g.path){if(!g.returning&&sim-g.started>9)dismiss();return}
 }
 if(!g.path)return
 if(g.path.length){
 const end=g.path[0],dx=end.x-g.a,dz=end.z-g.c,d=hypot(dx,dz),f=Math.min(1,dt*3.4/(d||1))
 const a=g.a+dx*f,c=g.c+dz*f
 if(streets.hit(robotBox(a,c))){g.path=null;g.retry=sim+.35;return}
 if(d>.001)g.r=Math.atan2(dx,-dz)
 g.a=a;g.c=c
 if(d<.01||f===1)g.path.shift()
 return
 }
 if(g.returning){guest=null;return}
 g.r=Math.atan2(x-g.a,g.c-z)
 chat(b.serial)
}
function tapWorld(ray,limit){
 if(walk?.ladder)return true
 if(rescue||!active||visit.active||!conversation.hidden)return false
 if((!parking||parking.phase===4)&&!turning&&plane.visible&&flight&&ray.intersectsBox(new T.Box3().setFromObject(plane))){
 chooseCar({position:new V(flight.x,0,flight.z),v:0,idNo:'Roadster'})
 if(parking){parking.air=true;airTime=sim;cabin=false;tell('Roadster · te așteaptă')}
 return true
 }
 let best=limit,action
 const hit=new V(),box=new T.Box3()
 function test(u,w,height,width,cb){
 box.min.set(u-width,0,w-width);box.max.set(u+width,height,w+width)
 if(ray.intersectBox(box,hit)){
 const d=hit.distanceTo(ray.origin)
 if(d<best){best=d;action=cb}
 }}
 if(!walk)for(const p of chargers)test(p.post.x,p.post.z,2,.63,()=>goCharge(p))
 for(const o of visiblePeople){
 const [u,w]=warp(o.a,o.c)
 test(u,w,2,.55,()=>invite(o.b))
 }
 if(action)action()
 return !!action
}
selectVehicle(C,()=>fleet,chooseCar,tapWorld)
function chooseCar(car){
 if(walk?.ladder)return tell("Coboară întâi")
 if(rescue)return
 if(visit.active)return
 if(!active||car===player&&!walk||car.bike)return
 takeOver()
 if(parking||turning)return
 routePower=false;walkQueued=false;clearAssist();keys={};stopPursuit()
 parking={to:car,phase:9,elapsed:0}
 tell('Spre Highland #'+car.idNo)
}
function runnerPath(q,from,start,skip,ends){
 const path=runPath(streets,from,q.to,start,skip,ends)
 if(path)return path
 return null
}
function airborne(q,dt){
 const h=roofHeight+2-2.1
 if(q.phase===13){
 tickFlight(flight,dt)
 airTime=sim
 }
 let k=smooth(clamp(q.elapsed/.72,0,1))
 if(q.phase===14){
 const [a,b]=q.landing
 x=q.release.x+(a-q.release.x)*k;z=q.release.z+(b-q.release.z)*k
 me.position.set(x,h*(1-k)+.2*k+sin(pi*k)*.32,z)
 pose(me,0);me.limbs[0].rotation.x=me.limbs[2].rotation.x=pi*(1-k)
 if(k>=1){
 streets.remove(q.pad)
 parking=null;finishWalk(q.dest);walk.speed=0
 me.position.set(a,.2,b);footBox=streets.add(robotBox(a,b))
 glide.ready=false;camYaw=yaw;keys={};tell('Pe jos · Atinge o mașină')
 }
 return
 }
 if(q.phase===12&&k>=1){q.phase=13;q.elapsed=0;keys={};notice=0;$('msg').textContent=''}
 if(q.phase===13)k=1
 x=flight.x;z=flight.z;yaw=flight.y
 camYaw=ease(camYaw,yaw,4,dt)
 me.position.set(x,.04+(h-.04)*k,z);me.rotation.set(0,-yaw,0)
 pose(me,0)
 me.limbs[0].rotation.x=me.limbs[2].rotation.x=pi*k
 me.limbs[1].rotation.x=-.25*k;me.limbs[3].rotation.x=-.39*k
}
function releaseRide(){
 const q=parking
 if(q?.phase!==13)return
 let best=Infinity
 for(const off of [0,2,-2,4,-4,7,-7,11,-11,16,-16,22,-22]){
 const dest=footpath(x+off*sin(yaw),z-off*cos(yaw))
 const [a,b]=footPoint(...sidewalk(dest)),d=hypot(a-x,b-z)
 if(d>=best||streets.hit(robotBox(a,b)))continue
 best=d;q.dest=dest;q.landing=[a,b]
 }
 if(!q.dest){
 q.dest=footpath(x,z);q.landing=footPoint(...sidewalk(q.dest))
 }
 q.pad=streets.add(robotBox(...q.landing))
 q.release={x,z};q.phase=14;q.elapsed=0
}
let holdRide=null
function cancelRideHold(){
 clearTimeout(holdRide?.timer);holdRide=null
}
window.addEventListener('pointerdown',e=>{
 cancelRideHold()
 if(!active||parking?.phase!==13||!e.isPrimary||e.button!==0||
 e.target.closest('button,#reverse,dialog,#panel,input,#map'))return
 const ride=parking
 holdRide={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
 if(active&&parking===ride&&ride.phase===13)releaseRide()
 cancelRideHold()
 },1000)}
},true)
window.addEventListener('pointermove',e=>{
 if(holdRide&&hypot(e.clientX-holdRide.x,e.clientY-holdRide.y)>9)cancelRideHold()
},true)
for(const name of ['pointerup','pointercancel','lostpointercapture','blur','pagehide'])
 window.addEventListener(name,cancelRideHold,true)
window.addEventListener('click',e=>{
 if(parking?.phase===14){e.preventDefault();e.stopImmediatePropagation()}
},true)

function handoff(q,dt){
 const to=q.to
 if(q.air&&q.phase>=12)return airborne(q,dt)
 if(q.phase===9){
 if(to.curb)to.v=0
 if(!walk&&abs(v)>.01){
 v=Math.sign(v)*Math.max(0,abs(v)-dt*10)
 x+=sin(yaw)*v*dt;z-=cos(yaw)*v*dt
 player.position.set(x,0,z);player.v=v
 }
 if(abs(to.v)>.01||!walk&&abs(v)>.01)return
 const startAt=walk?{x:me.position.x,z:me.position.z}:null
 const ends=q.air?[{x:flight.x,z:flight.z}]:null
 const path=runnerPath(q,walk?null:player,startAt,footBox,ends)
 if(!path){parking=null;tell("Drum ocupat · încearcă din nou");return}
 streets.remove(footBox);footBox=null
 q.path=path;q.elapsed=0;q.phase=walk?11:10
 for(const p of me.limbs){p.hinge.rotation.x=0;p.rotation.z=0}me.rotation.z=0;walk=null;protect(null);me.visible=true;stride=0;lastStep=0
 const start=path.shift()
 x=start.x;z=start.z;v=player.v=0
 q.runner=streets.add(robotBox(x,z))
 me.position.set(x,.04,z)
 me.rotation.y=-Math.atan2(x-player.position.x,player.position.z-z)
 }
 if(q.phase===10||q.phase===12){
 const u=smooth(clamp(q.elapsed/.83,0,1)),enter=q.phase===12
 const lean=enter?u:1-u
 if(enter){
 const b=to.bounds
 me.position.x=x+b.c*.8*u;me.position.z=z+b.s*.8*u
 }
 me.position.y=.04+.06*sin(pi*u)
 me.rotation.x=-.25*lean;pose(me,sin(u*pi))
 if(u<1)return
 q.phase++;q.elapsed=0
 if(!enter)return
 streets.remove(q.runner);me.visible=false;me.rotation.x=0
 const old=player
 old.axis=abs(sin(-old.rotation.y))>.7?'x':'z'
 old.dir=Math.sign(old.axis==='x'?sin(-old.rotation.y):-cos(old.rotation.y))
 old.park=old.curb;old.idleAt=null;old.v=0
 player=to;player.circle=null;player.detour=player.bend=player.pull=null;player.cruiseLimit=null
 player.backUntil=player.waitUntil=player.widenUntil=0
 x=player.position.x;z=player.position.z;yaw=-player.rotation.y
 parking=null;resetBody();cool=2
 if(player.curb){
 prepareExit(player);player.pull.clock=3.2;parking={phase:4,elapsed:0}
 }else{player.park=false;if(abs(sin(yaw*2))>.08)manual=true}
 ui();tell('Highland #'+player.idNo);return
 }
 const next=q.path[0]
 if(!next){
 if(q.air){streets.remove(q.runner);q.runner=null}
 q.phase=12;q.elapsed=0;me.rotation.y=-Math.atan2(to.position.x-x,z-to.position.z);return
 }
 const dx=next.x-x,dz=next.z-z,len=hypot(dx,dz)
 const ratio=Math.min(1,dt*4.4/Math.max(.001,len)),a=x+dx*ratio,b=z+dz*ratio
 const box=robotBox(a,b)
 if(streets.hit(box,q.runner)){
 if(sim>=(q.retry||0)){
 q.retry=sim+.65
 const path=runnerPath(q,null,{x,z},q.runner,q.air?[{x:flight.x,z:flight.z}]:null)
 if(path)q.path=path.slice(1)
 }
 return
 }
 streets.remove(q.runner);q.runner=streets.add(box)
 x=a;z=b;stride+=ratio*len
 if(len>.001)yaw=Math.atan2(dx,-dz)
 camYaw=ease(camYaw,yaw,3,dt)
 me.rotation.y=ease(me.rotation.y,-yaw,14,dt)
 me.position.set(x,groundAt(x,z),z)
 pose(me,1.35*sin(stride*3.4));plantFeet(groundAt(x,z))
 if(stride-lastStep>.95){audio.tread();lastStep=stride}
 if(ratio===1)q.path.shift()
}

function parkingStep(dt){
 const q=parking
 q.elapsed+=dt
 if(q.to)return handoff(q,dt)
 if(q.phase>=5){
 if(q.phase===8)return
 if(q.phase===6)player.soc=q.startSoc+(80-q.startSoc)*Math.min(1,q.elapsed/5)
 if(q.elapsed+1e-8>=q.duration){
 q.phase++;q.elapsed=0;q.duration=q.phase===6?5:.85
 if(q.phase===7)player.soc=80
 if(q.phase===8)tell('80% · Apasă ▲ sau ↗ pentru ieșire')
 }
 return
 }
 if(q.phase===3){
 const u=Math.min(1,q.elapsed/q.duration),k=smooth(u)
 me.position.lerpVectors(q.start,player.position,k)
 me.rotation.y=-Math.atan2(player.position.x-q.start.x,q.start.z-player.position.z)
 me.rotation.x=-.28*smooth(clamp((u-.7)/.3,0,1));pose(me,sin(k*6*pi))
 if(u===1){
 me.visible=false;me.rotation.x=0;prepareExit(player);player.pull.clock=3.2;q.phase=4
 }
 return
 }
 if(q.phase===4){
 if(keys.s||keys[' ']){v=player.v=0;return}
 pullAway(dt)
 x=player.position.x;z=player.position.z;yaw=-player.rotation.y;v=player.v
 camYaw=ease(camYaw,yaw,4,dt)
 if(!player.pull){const gas=keys.w;parking=null;manual=manualChoice;resetBody();if(gas)keys.w=1;ui();tell('Pe bandă · ▲ accelerează')}
 return
 }
 const {axis,side,dir,normal,origin,line,pos,t,delta}=q
 const u=Math.min(1,q.elapsed/q.duration),k=smooth(u)
 if(q.phase===2){
 const dest=q.dest
 const [a,b]=sidewalk(dest)
 const dx=a-pos.x,dz=b-pos.z
 me.visible=true;me.rotation.x=-.28*(1-smooth(Math.min(1,u*3)))
 me.position.set(pos.x+dx*(.21+.79*k),.2,pos.z+dz*(.21+.79*k))
 me.rotation.y=-Math.atan2(dx,-dz);pose(me,sin(k*4*pi))
 if(Math.floor(k*4)>q.last){q.last++;audio.tread()}
 if(u>=1){parking=null;finishWalk(dest)}
 return
 }
 const startSpeed=delta*q.initial>0?Math.sign(delta)*Math.min(abs(q.initial),2.6*abs(delta)/q.duration):0
 const along=q.phase===0?origin+delta*k+startSpeed*q.duration*u*(1-u)**2:t+(q.front?-1:1)*(pos.entry??10)*(1-k)
 const lateral=q.phase===0?4:4+((pos.depth??8.55)-4)*smooth(k)
 const old=player.position.clone()
 player.position[axis]=along*dir;player.position[side]=line+normal*lateral
 x=player.position.x;z=player.position.z
 yaw=q.y-(q.front?-1:1)*(q.phase===1?Math.atan(3.6*k*(1-k)**2):0)
 if(q.align){[x,z,yaw]=alignment(q,k);player.position.set(x,0,z)}
 camYaw+=Math.atan2(sin(yaw-camYaw),cos(yaw-camYaw))*(1-Math.exp(-2*dt))
 player.rotation.set(0,-yaw,0)
 reverse=q.phase===1?!q.front:delta<0;displayGear()
 v=player.v=(reverse?-1:1)*old.distanceTo(player.position)/dt
 if(u<1)return
 q.phase++;q.elapsed=0;q.duration=q.phase===1?2.8:1.55
 if(q.phase===2){
 player.position.set(pos.x,0,pos.z);player.curb=player.park=true;v=player.v=0
 if(player===cop)cop.retired=true
 reverse=false;parked=true;displayGear()
 if(q.station){q.phase=5;q.duration=.85;q.startSoc=player.soc;return}
 q.dest=footpath(pos.x,pos.z);q.last=0;me.visible=true
 }
}
function finishWalk(dest){
 walk=dest;walk.startedAt=sim
 ;[x,z,yaw]=sidewalk(walk);me.visible=true;stride=0;lastStep=-.46;choice=0
 options=fleet.filter(g=>!g.bike).sort((a,b)=>a.position.distanceToSquared(me.position.set(x,0,z))-b.position.distanceToSquared(me.position))
 if(!player.removed){options.splice(options.indexOf(player),1);options.unshift(player)}
 ;[x,z]=footPoint(x,z)
 walk.speed=0;walk.turn=0;walk.path=null;prioritize(null);tell('▲ accelerezi · ▼ frânezi · ◀ ▶ rotire')
 resetBody();ui()
}
function change(){
 if(!active||turning||parking)return
 if(!walk){routePower=false;parkStart();return}
 chooseCar(options[choice])
}
function pause(){if(visit.active)$('homeCity').click();window.speechSynthesis?.cancel();cancelDrag();active=false;keys={};audio.quiet();$('panel').hidden=false;$('resume').hidden=!started}
function play(run){
 walk?.ladder?.remove()
 lift.stop();rescue=null;document.body.classList.remove('lifting')
 for(const g of removedCars.splice(0)){g.removed=false;fleet.push(g)}
 fleet.sort((a,b)=>a.idNo-b.idNo)
 chase.runners.clear();guest=null;dismiss();for(const {b,seat} of crew.splice(0)){b.passenger=false;seat.removeFromParent()}
navigatorMap.clear();manual=manualChoice;roomUntil=stoppedFor=nextReview=nextExit=0;routePower=false;nextPark=8;parking=null;walkQueued=false;redStop=null;skidAt=0;tracking.reset();cabin=false;view=0;
 flight=null;nextLaunch=10;airTime=0
 turning=null
 protect(null);prioritize(null)
 stopPursuit()
 for(let g of fleet){g.circle=null;g.detour=null;g.deferExit=false;g.contact=null;g.widenUntil=0;g.progress=null;g.retreatAfter=g.lockUntil=0;g.idleAt=null;g.waitUntil=g.backUntil=g.passUntil=g.retryAt=0;g.seekFront=false;g.stuck=0;g.soc=80;g.position.copy(g.home[0]);g.rotation.set(0,g.home[1],0);g.v=g.home[2];g.dir=g.homeDir;g.axis=g.homeAxis;g.curb=g.homeCurb;g.park=g.curb;g.trip=null;g.retired=false;g.bend=null;g.pull=null;g.cruiseLimit=null}
 streets=roadGrid();footBox=null;crowdBoxes=[]
 for(const g of fleet){g.bounds=null;streets.accept(g)}
 player=fleet[0];walk=null;me.visible=false;me.rotation.x=0;mode=run;x=4;z=64;yaw=v=money=heat=cool=stage=0;job=null;nextJob=9;onFoot=false;beepAt=sim=0;time=240;started=true;resetBody();ui();resumeGame();tell(run?'Treci prin balizele turcoaz':'E · Coboară și explorează')
}
function resumeGame(){active=true;updateShiftVisibility();$('panel').hidden=true;audio.enable()}
$('enter').onclick=change
$('pick').onclick=()=>{if(walk)choice=(choice+1)%options.length}
let nextReview=0,nextExit=0,nextPark=8
function yieldCar(g,back){
 if(g===parking?.to||g.circle||g.detour||g===player||g===cop||g.bike||g.curb||g.pull||g.bend||g.park)return false
 const first=requestSpace(g,fleet,back,parking?.pos,chargers)?g.pull:null
 g.pull=null
 const other=requestSpace(g,fleet,!back,parking?.pos,chargers)?g.pull:null
 g.pull=first&&(!other||first.t<=other.t+12)?first:other
 return !!g.pull
}
function horn(){
 if(!active||walk)return
 audio.honk()
 const forward=g=>(g.position.x-x)*sin(yaw)-(g.position.z-z)*cos(yaw)
 const cars=fleet.filter(g=>forward(g)>1&&forward(g)<88&&abs((g.position.x-x)*cos(yaw)+(g.position.z-z)*sin(yaw))<3.1&&cos(g.rotation.y+yaw)>.8)
 cars.sort((a,b)=>forward(b)-forward(a))
 for(const g of cars)yieldCar(g,false)
}
function sideOfTurn(g){
 if(g===player){
 if(walk)return 0
 if(parking)return parking.phase===4?-1:parking.phase<2?1:0
 if(turning||uRequest)return -1
 if(manual&&gap(x)<25&&gap(z)<25&&abs(body.steer)>.015)return Math.sign(body.steer)
 return pilot.arc?.side||pilot.plan?.side||0
 }
 if(g.detour)return g.detour.points?0:(g.detour.t<7?-1:g.detour.t>21?1:0)*Math.sign(g.detour.width)
 if(g.pull)return g.pull.stage===2?(g.pull.clock>=3.2?-1:0):[1,1,0,-1][g.pull.stage]
 if(g.bend)return g.bend.arc.side
 if(g.park||g===cop&&heat||g.position[g.axis]*g.dir<267)return 0
 const j=approach(g.position.x,g.position.z,-g.rotation.y)
 return edgeSide(g,j)
}
function edgeSide(g,{a,b,i,j}){
 const side=g.idNo%3?1:-1
 return abs(i-side*b*L)>800||abs(j+side*a*L)>800?-side:side
}
$('horn').onclick=horn
$('power').onclick=()=>{chill=!chill;ui()}
const strip=$('reverse'),thumb=strip.querySelector('i')
let drag=null,parked=false,holdTimer
setInterval(()=>{if(active&&!walk&&reverse&&!parked)audio.reversePulse()},1000)
function updateShiftVisibility(){
 const busy=!!parking&&parking.phase!==4
 $('uturn').hidden=!active||(!walkPending()&&(busy||!!turning))
 const hide=busy||!!turning||!active||!!walk
 if(hide&&drag)cancelDrag()
 if(strip.hidden!==hide)strip.hidden=hide
}
function displayGear(){
 strip.setAttribute('aria-valuenow',parked?'1':reverse?'0':'2')
 strip.setAttribute('aria-valuetext',parked?'Park':reverse?'Reverse':'Drive')
}
let turning=null
$('uturn').onclick=()=>{
 if(walk?.ladder)return
 if(active&&walk){yaw+=pi;camYaw=walk.facing=yaw;return}
 if(pilot.pass)return
 if(outside(x,z)){tell('Întoarce la giratoriu');return}
 cancelWalk()
 if(!active||walk||turning||parking)return
 routePower=false
 if(parked)shift(false)
 target=abs(v);uRequest=true;pending=null;recover=false;pilot.plan=null
}
function beginU(){
 uRequest=false
 const resume=target

 const y=round((pilot.arc?.y??yaw)/(pi/2))*pi/2,a=round(sin(y)),b=-round(cos(y))
 const axis=x*a+z*b,road=round((-x*b+z*a)/L)*L
 for(let n=0;n<9;n++){
 const end=clamp(axis,-798,798)-1.4*Math.ceil(n/2)*(n%2?1:-1)
 if(abs(end)>799)continue
 const u=end*a-(road-4)*b,w=end*b+(road-4)*a
 if(fleet.some(g=>g!==player&&hypot(g.position.x-u,g.position.z-w)<5.2))continue
 const candidate={x,z,yaw,angle:y-pi,u,w,a,b,t:0}
 for(const bulge of [clamp(805-axis,0,4),2,0,-1.5]){
 candidate.bulge=bulge
 let ok=true
 for(let i=1;i<=64;i++){
 const [px,pz,angle]=turnPose(candidate,i/64)
 if(streets.hit(footprint(px,pz,angle),player.bounds)){ok=false;break}
 }
 if(ok){turning=candidate;break}
 }
 if(!turning)continue
 cancelDrag();v=player.v=0;pilot={};reverse=false;body=state();displayGear();target=resume;return
 }
 roomUntil=sim+5;target=0;tell('Fac loc · încearcă R sau 180°')
}
function turnPose(q,t){
 const f=(1-cos(pi*t))/2,h=sin(pi*t)*q.bulge
 return [q.x+(q.u-q.x)*f+h*q.a,q.z+(q.w-q.z)*f+h*q.b,q.yaw+(q.angle-q.yaw)*f]
}
function turnStep(dt){
 const q=turning
 q.t=Math.min(1,q.t+dt/7.8)
 v=player.v=pi*4/7.8
 ;[x,z,yaw]=turnPose(q,q.t);camYaw=yaw
 player.position.set(x,0,z);player.rotation.set(0,-yaw,0)
 if(q.t===1){turning=null;cool=2;body=state();checkAt=0;v=Math.min(v,target??0);player.v=v}
}
function shift(toReverse){
 if(pilot.pass)resumeSteering()
 takeOver()
 if(turning)return
 if(parking||!active||walk||(!parked&&toReverse===reverse))return
 if(pilot.arc){if(abs(v)>1){tell('Finalizează virajul');return}pilot={};manual=true}
 pilot.plan=null;pilot.hold='';recover=uRequest=false;parked=false
 if(abs(v)>.01){pending=toReverse;target=0;return}
 reverse=toReverse;pending=null;target=null;v=body.acc=body.rate=0;displayGear()
}
function cancelDrag(){
 clearTimeout(holdTimer);drag=null;strip.classList.remove('drag');thumb.style.transform=''
}
strip.onpointerdown=e=>{
 e.preventDefault()
 if(drag||e.button!==0||!active||walk)return
 strip.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 strip.classList.add('drag')
 holdTimer=setTimeout(()=>{
 if(!drag||!active||walk||turning||!canShift(v))return
 takeOver();cancelDrag();clearAssist();parked=true;reverse=false;player.v=v=body.acc=0;pilot.plan=null;keys={};displayGear();tell('P · Parcare')
 },1000)
}
strip.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 if(hypot(e.clientX-drag.x,e.clientY-drag.y)>9)clearTimeout(holdTimer)
 const range=strip.clientHeight*.29
 thumb.style.transform='translateY(calc(-50% + '+clamp((parked?0:reverse?range:-range)+e.clientY-drag.y,-range,range)+'px))'
}
strip.onpointerup=e=>{
 if(e.pointerId!==drag?.id)return
 const dy=e.clientY-drag.y,dx=e.clientX-drag.x
 cancelDrag()
 if(abs(dy)<8&&abs(dx)<8){const r=strip.getBoundingClientRect(),t=(e.clientY-r.top)/r.height;if(t<.35||t>.65)shift(t>.65);return}
 if(abs(dy)>=Math.max(24,strip.clientHeight*.20)&&abs(dy)>abs(dx))shift(dy>0)
}
strip.onpointercancel=strip.onlostpointercapture=cancelDrag
strip.onkeydown=e=>{
 if(['ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();e.stopPropagation();shift(e.key==='ArrowDown')
 }
}

$('mute').onclick=()=>{$('mute').textContent=audio.mute()?'Sunet OFF':'Sunet ON'}
$('resume').onclick=resumeGame;$('go').onclick=()=>play(true);$('free').onclick=()=>play(false);$('menu').onclick=()=>active?pause():started&&resumeGame();$('cam').onclick=()=>{if(walk){walk.pov=!walk.pov;freeLook.home();glide.ready=false;tell(walk.pov?'BODYCAM':'URMĂRIRE');return}cabin=!cabin&&view===0;if(!cabin){view=(view+1)%3;tracking.manual(view)}}
const aliases={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
function departOnGas(key){
 if(manualChoice&&['a','d','s','w',' '].includes(key))takeOver()
 if(active&&key==='w'&&parking?.phase===8)$('charge').click()
}
onkeydown=e=>{if(sheet.open)return;if(rescue&&e.key!=='Escape')return;let k=e.key.toLowerCase();if(visit.active){keys[aliases[k]||k]=1;if(k==='escape')$('homeCity').click();return}if($('placesMenu').open)return;if(!e.repeat)departOnGas(aliases[k]||k);if(!e.repeat&&["w","s","a","d"," "].includes(aliases[k]||k))cancelWalk();keys[aliases[k]||k]=1;if(!e.repeat){if(['a','d'].includes(aliases[k]||k))requestTurn((aliases[k]||k)==='a'?-1:1);if(k==='b')shift(!reverse);if(k==='escape')$('menu').click();if(k==='c')$('cam').click();if(k==='tab')e.preventDefault();let action={h:'horn',e:'enter',tab:'pick',m:'mute',q:'power'}[k];if(active&&action)$(action).click();if(k==='r'&&active&&!walk&&!parking){x=round(x/L)*L;z=round(z/L)*L;x+=4;v=yaw=0;resetBody()}if(k==='enter'&&!started)$('go').click()}}
onkeyup=e=>{let k=e.key.toLowerCase();if(visit.active){keys[aliases[k]||k]=0;return}if(!e.repeat&&["w","s","a","d"," "].includes(aliases[k]||k))cancelWalk();keys[aliases[k]||k]=0}
onblur=()=>{keys={};cancelDrag()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause()});oncontextmenu=e=>e.preventDefault()
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{if(!visit.active){departOnGas(b.dataset.k);cancelWalk();}b.setPointerCapture(e.pointerId);if(/[ad]/.test(b.dataset.k))requestTurn(b.dataset.k==="a"?-1:1);keys[b.dataset.k]=1;b.className='on'};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{keys[b.dataset.k]=0;b.className=''}})
function pursuit(dt){
 let p=cop.position,dx=x-p.x,dz=z-p.z
 heat=Math.max(0,heat-dt)
 cop.flash.material.color.set(Math.floor(clock*7)%2?0xff0033:0x0055ff)
 if(!walk&&hypot(dx,dz)<2.7&&abs(v)<3){money=Math.max(0,money-200);time-=5;v=0;stopPursuit();tell('Prins • penalizare')}
 if(!heat){if(!walk&&abs(v)>=3){money+=300;tell('Ai scăpat! +300 lei')}stopPursuit()
 cop.bend=null;cop.axis='z';cop.dir=1;cop.rotation.set(0,pi,0);cop.park=cop.curb=false;cop.v=8
 const lane=x>0?-164:156
 for(let t=-300;t<=300;t+=10)if(!fleet.some(o=>o!==cop&&hypot(o.position.x-lane,o.position.z-t)<10)){
 cop.position.set(lane,0,t);break}
 return}
 // Follow streets via intersection centers.
 let tx=round(x/L)*L,tz=round(z/L)*L
 if(abs(p.x-tx)<.2&&gap(x)<7.6)tz=z
 if(abs(p.z-tz)<.2&&gap(z)<7.6)tx=x
 let k=gap(p.x)>.15?'x':gap(p.z)>.15?'z':abs(tx-p.x)>abs(tz-p.z)?'x':'z'
 let n=(k==='x'?tx:tz)-p[k];cop.v=9
 if(n){p[k]+=clamp(n,-9*dt,9*dt);cop.rotation.y=k==='x'?-Math.sign(n)*pi/2:n>0?pi:0}
}
function edgeTurn(g,dt){
 const p=g.position,k=g.axis
 if(!g.bend){
 if(p[k]*g.dir<787)return false
 const y=-g.rotation.y,a=round(sin(y)),b=-round(cos(y)),i=round(p.x/L)*L,j=round(p.z/L)*L
 const side=edgeSide(g,{a,b,i,j})
 g.bend={x:p.x,z:p.z,y,arc:{i,j,y,side,r:13-4*side,s:0}}
 }
 const t=g.bend
 g.v=clamp(g.v,4,8);move(t,g.v*dt,g.v)
 p.set(t.x,0,t.z);g.rotation.y=-t.y
 if(!t.arc){
 g.axis=abs(sin(t.y))>.5?'x':'z';g.dir=round(g.axis==='x'?sin(t.y):-cos(t.y));g.bend=null
 }
 return true
}
// Keep each previous volume reserved until the new one is accepted.
// A rejected turn must rewind its arc clock too, or the next frame jumps ahead.
function checkpoint(g){
 const s=g.before??={}
 s.circle=g.circle&&{...g.circle};s.detour=g.detour&&{...g.detour};s.axis=g.axis;s.dir=g.dir;s.curb=g.curb;s.park=g.park
 s.pull=g.pull&&{...g.pull}
 s.bend=g.bend&&{...g.bend,arc:{...g.bend.arc}}
 s.height=g.position.y;s.pitch=g.rotation.x;s.roll=g.rotation.z
}
function commitMotion(g){
 const q=parking
 const reserved=g!==player&&q?.phase<2&&!g.curb&&g.axis===q.axis&&g.dir===q.dir&&
 abs(g.position[q.side]-q.line-q.normal*4)<2.8&&
 g.position[q.axis]*q.dir>q.t-6&&g.bounds['p'+q.axis]*q.dir<=q.t-6
 if(!reserved&&streets.accept(g))return true
 if(!reserved&&g!==player)g.contact=streets.hit(footprint(g.position.x,g.position.z,-g.rotation.y,g.bike),g.bounds)
 const b=g.bounds,s=g.before
 g.position.set(b.px,s.height,b.pz)
 g.rotation.set(s.pitch,-b.y,s.roll)
 g.v=0;g.axis=s.axis;g.dir=s.dir;g.curb=s.curb;g.park=s.park
 g.circle=s.circle;g.detour=s.detour;g.bend=s.bend;g.pull=s.pull
 return false
}
import {airlift} from './rescue.js'
const lift=airlift(S),removedCars=[]
let rescue=null
function beginRescue(){
 const origin=player.position.clone()
 v=player.v=0;keys={};parked=true;reverse=false;player.pull=null;turning=parking=null
 routePower=walkQueued=cabin=false;clearAssist();pilot={};stopPursuit();protect(null)
 guest=null;dismiss();displayGear();flight=null
 const dests=[]
 for(const offset of [0,2,-2,4,-4,7,-7,11,-11]){
 const dest=footpath(x+offset*sin(yaw),z-offset*cos(yaw))
 const [a,c]=footPoint(...sidewalk(dest))
 if(!streets.hit(robotBox(a,c)))dests.push({x:a,z:c,dest})
 }
 const dest=footpath(x,z),[a,c]=footPoint(...sidewalk(dest))
 const path=dests.length&&runPath(streets,player,null,null,null,dests,true)
 const end=path?path[path.length-1]:dests[0]||{x:a,z:c,dest}
 const points=path||[end]
 const heading=round(yaw/(pi/2))*pi/2
 rescue={origin,t:0,heading,side:Math.sign((end.x-x)*cos(heading)+(end.z-z)*sin(heading))||1,
 dest:end.dest,track:new T.CatmullRomCurve3([origin,...points.map(p=>new V(p.x,.2,p.z))])}
 document.body.classList.add('lifting');$('lowBattery').hidden=true
}
function rescueStep(dt){
 const q=rescue
 q.t+=dt
 const u=clamp((q.t-4.2)/3.3,0,1)
 me.visible=u>.04
 me.position.copy(q.track.getPointAt(smooth(u)))
 const d=q.track.getTangentAt(smooth(u))
 me.rotation.set(-.35*(1-clamp(u*4,0,1)),-Math.atan2(d.x,-d.z),0)
 pose(me,u<1?sin(u*28):0)
 if(q.t<19)return
 lift.stop();document.body.classList.remove('lifting')
 streets.remove(player.bounds);player.bounds=null;player.visible=false;player.removed=true
 removedCars.push(player);fleet.splice(fleet.indexOf(player),1)
 if(cop===player)cop.retired=true
 rescue=null;glide.ready=false;finishWalk(q.dest);walk.speed=0
 const [a,c]=footPoint(x,z);me.position.set(a,.2,c);footBox=streets.add(robotBox(a,c))
 tell('Mașina a fost ridicată · Atinge altă mașină')
}
// Keep collision boxes city-wide; only tick traffic inside the camera's
// maximum reach plus a buffer. Always include selected/controlled actors.
let localCars=[],lastArea=-1,areaX=0,areaZ=0,areaPlayer,areaTarget,areaSize
function step(dt){
 if(lastArea<0||sim<lastArea||sim-lastArea>.24||abs(areaX-x)>16||abs(areaZ-z)>16||areaPlayer!==player||areaTarget!==parking?.to||areaSize!==fleet.length){
 areaX=x;areaZ=z;areaPlayer=player;areaTarget=parking?.to;lastArea=sim;areaSize=fleet.length
 localCars=fleet.filter(g=>g===player||g===cop||g===areaTarget||g===job?.actor||g.pull||
 abs(g.position.x-x)<335&&abs(g.position.z-z)<335&&(!g.curb||abs(g.position.x-x)<100&&abs(g.position.z-z)<100))
 }

 if(!rescue&&!walk&&!player.removed&&!parking?.to&&player.soc<=0&&!(parking?.station&&parking.phase>=5))beginRescue()
 if(rescue){rescueStep(dt);return}
 const px0=x,pz0=z,py0=yaw,from=player.bounds
 const drive=!walk,prevPilot={...pilot,arc:pilot.arc&&{...pilot.arc}}
 const prevTurn=turning&&{...turning},prevPark=parking&&{...parking}
 for(const g of localCars)if(!g.curb||g.pull||g===player||g===cop)checkpoint(g)
 simulate(dt)
 if(!player.removed&&!commitMotion(player)&&drive){
 x=player.position.x;z=player.position.z;yaw=-player.rotation.y
 v=body.acc=body.rate=0;camYaw=yaw
 pilot=prevPilot;turning=prevTurn;parking=prevPark
 warning='STOP · OBSTACOL'
 if(parking?.phase===4&&player.pull){player.pull.path=null;player.pull.retryAt=sim+.25;roomUntil=sim+2}
 if(parking?.station&&parking.phase<2){
 parking.blockedFor=(parking.blockedFor||0)+dt;roomUntil=sim+2
 if(parking.blockedFor>4){parking=null;manual=true;clearAssist();tell('Intrarea la stație este blocată')}
 }
 if(parking&&!parking.station&&parking.phase<2){
 parking.blockedFor=(parking.blockedFor||0)+dt
 if(parking.blockedFor>=2){cancelWalk();tell('WALK · Traseu blocat. Oprire.')}
 }
 if(turning){
 turning.stall=(turning.stall||0)+dt;roomUntil=sim+3
 if(turning.stall>1.3){turning=null;manual=true;target=null;tell('Viraj blocat · D / R')}
 }
 }
 for(const g of localCars)if(g!==player&&(!g.curb||g.pull||g===cop||!g.bounds||g.position.x!==g.bounds.px||g.position.z!==g.bounds.pz||-g.rotation.y!==g.bounds.y)){
 if(!commitMotion(g)){
 g.stuck=(g.stuck||0)+dt
 if(g.pull?.stage===1&&g.stuck>.85&&!g.pull.undo){g.pull.undo=true;g.stuck=0}
 }else {g.stuck=0;if(abs(g.v)>.2)g.contact=null}
 }
 if(drive&&!walk&&!turning&&!parking&&!parked&&keys.w&&abs(v)<.2&&warning&&!warning.includes('SEMAFOR')){
 stoppedFor+=dt
 if(stoppedFor>1.1){
 stoppedFor=0;roomUntil=sim+3
 for(const o of localCars){
 if(o===player||!o.pull||o.pull.stage>1||o.position.distanceTo(player.position)>16)continue
 if(o.pull.stage===0){o.seekFront=o.pull.backup;o.pull=null;o.cruiseLimit=null}
 else if(o.pull.backup&&o.pull.clock<2.5)o.pull.undo=true
 }
 }
 }else stoppedFor=0
 if(drive&&!walk&&!prevPark?.to&&from&&player.bounds&&from!==player.bounds){
 if(parking)parking.blockedFor=0
 const meters=hypot(player.bounds.x-from.x,player.bounds.z-from.z)
 if(meters<2)player.soc=Math.max(0,player.soc-meters*consumption/100)
 }
 if(!walk&&!prevPark?.to)roll(player,px0,pz0,py0,x,z,yaw)
}
function resumeSteering(){
 manual=false;pilot={};clearAssist()
 if(outside(x,z))return
 const a=laneAlignment(x,z,yaw)
 if(abs(a.offset)>.001||abs(a.angle-yaw)>.001)pilot.align=a
}
function simulate(dt){
 sim+=dt
 if(!turning&&!walkQueued&&!parking&&!routePower&&!walk&&manual!==manualChoice){
 if(manualChoice){manual=true;pilot={};clearAssist()}
 else resumeSteering()
 }
 if(!manual&&!parking&&!walk&&!reverse&&!parked&&!turning&&!routePower&&pilot.align?.offset>1.8&&keys.w&&abs(v)<.5){
 const a=pilot.align
 player.axis=a.h?'x':'z';player.dir=a.h?a.sign:-a.sign
 prepareExit(player);player.pull.clock=3.2;player.pull.base=a.angle
 player.v=v=0;pilot={};parking={phase:4,elapsed:0}
 }
 if(walkQueued&&outside(x,z)&&!target)target=6
 if(routePower&&(keys.s||keys[' '])){routePower=false;target=0}
 if(routePower&&!turning&&!uRequest&&!parking&&!walk&&!pilot.arc)chargeRoute()
 let turn=(keys.d||0)-(keys.a||0)
 if(walkQueued&&!pilot.pass&&!outside(x,z)&&!pilot.ring&&!uRequest&&!turning&&!pilot.arc){walkQueued=false;parkStart()}
 if(parking)parkingStep(dt)
 else if(turning)turnStep(dt)
 else if(walk?.ladder)climbStep(dt)
 else if(walk?.garden)gardenStep(dt,turn)
 else if(walk)pedestrianStep(dt,turn)
 else{
 if(queued&&!pilot.pass&&!pilot.align&&!pilot.arc&&pending===null&&!uRequest){const side=queued;queued=0;requestTurn(side)}
 if(!pilot.arc)prioritize(approach(x,z,yaw))
 Object.assign(pilot,{x,z,y:yaw})
 const others=localCars.filter(g=>g!==player&&!g.curb&&abs(g.position.x-x)<155&&abs(g.position.z-z)<155).map(g=>({x:g.position.x,z:g.position.z,vx:-sin(g.rotation.y)*g.v,vz:-cos(g.rotation.y)*g.v}))
 if(!manual&&!reverse&&!parking&&!turning&&!recover&&!uRequest&&!pilot.arc&&!pilot.align&&!pilot.plan&&!pilot.pass&&!parked&&!routePower){
 if(pilot.ring&&sim>=(pilot.passCheck||0)){
 pilot.passCheck=sim+.3;pilot.ring=passInCircle(pilot.ring,player,streets)
 }else if(!outside(x,z)&&!pilot.ring&&keys.w&&v<8&&sim>=(pilot.passCheck||0)){
 pilot.passCheck=sim+.3
 const pass=findPass(pilot,player,fleet,streets)
 if(pass&&(!pass.back||v<.5)){pilot.pass=pass;target=null;redStop=null}
 }
 }
 const risk=hazard(recover?{x,z,y:yaw}:pilot,v,recover?!reverse:reverse,others,sim)
 
 if(risk.brake&&risk.reason!=='TRAFIC LATERAL')pilot.hold=risk.reason
 if(pilot.hold===risk.reason&&risk.reason&&risk.distance<3)risk.brake=risk.alert=true
 else if(!risk.brake)pilot.hold=''
 const urgent=risk.brake&&risk.reason!=='SEMAFOR'
 warning=risk.alert?(risk.brake?'FRÂNARE · ':'ATENȚIE · ')+risk.reason:''

 // At walking speed the driver's pedal can close the conservative assist gap.
 // The oriented collision boxes still veto every actual contact.
 const creep=keys.w&&!keys.s&&!keys[' ']&&!uRequest&&!routePower&&pending===null&&
 (manual||reverse||abs(v)<1.9)&&abs(v)<2.1&&['VEHICUL','TRAFIC LATERAL'].includes(risk.reason)&&risk.brake
 if(creep){risk.brake=false;target=null;warning='MANEVRĂ LENTĂ'}
 if(urgent&&abs(v)>.1||risk.alert&&risk.reason!=='SEMAFOR'&&abs(v)>1){
 const tone=urgent?'stop':'warn'
 if(sim>=beepAt||lastTone!==tone&&urgent){audio.warning(urgent);beepAt=sim+(urgent?1:2);lastTone=tone}
 }else lastTone=''
 const previous=v
 if(pilot.pass){
 const back=pilot.pass.t<pilot.pass.back
 v=keys.s||keys[' ']?0:back?-2:Math.min(4,Math.abs(v)+dt*3)
 warning=back?'FAC LOC · R':'DEPĂȘIRE ASISTATĂ'
 }else v=lightBrake(dt,risk,others)??control(dt,risk,turn)
 if(creep)v=clamp(v,-1.7,1.7)
 if(abs(previous)>6&&(abs(previous)-abs(v))/dt>7.4&&sim>skidAt){audio.skid();skidAt=sim+2}

 if(turning)return
 const [px,pz]=warp(x,z),[fx,fz]=warp(x+sin(yaw)*.1,z-cos(yaw)*.1)
 const rate=.1/hypot(fx-px,fz-pz)
 if(pilot.pass)passMove(pilot,abs(v)*dt*rate)
 else if(manual){pilot.ring=null;pilot.exit=null;pilot.y+=body.rate*dt;pilot.x+=sin(pilot.y)*v*dt*rate;pilot.z-=cos(pilot.y)*v*dt*rate}
 else if(outside(x,z)||pilot.ring){pilot.align=null;guideRing(pilot,v*dt*rate)}
 else if(pilot.align)rejoin(pilot,v*dt*rate)
 else if(recover){pilot.x+=sin(yaw)*v*dt*rate;pilot.z-=cos(yaw)*v*dt*rate}
 else advance(pilot,v*dt*rate,reverse)
 if(pilot.missed){tell('Viraj ratat · Viteză prea mare');pilot.missed=false}
 if(outside(pilot.x,pilot.z)?followEdge(pilot,x,z):manual||!blocked(pilot.x,pilot.z)){x=pilot.x;z=pilot.z;body.rate=(pilot.y-yaw)/dt;yaw=pilot.y}
 else{v=body.acc=0;pilot.ring=null;pilot.exit=null;warning='STOP · MARGINE'}
 suspension(body,x,z,yaw,v,dt)
 player.position.set(x,body.y,z);player.rotation.set(body.pitch,-yaw,body.roll,'YXZ');player.v=v
 camYaw=ease(camYaw,yaw,7,dt);camLead=ease(camLead,clamp(body.rate*.46,-.47,.47),5,dt)
 }
 cool-=dt
 if(sim>=nextPark){
 nextPark=sim+9+Math.random()*10
 const near=localCars.filter(g=>!g.curb&&!g.bike&&g!==player&&g!==job?.actor&&hypot(g.position.x-x,g.position.z-z)<105)
 for(let i=0;i<Math.min(near.length,5);i++)if(yieldCar(near[Math.floor(Math.random()*near.length)],Math.random()<.58))break
 }
 for(const g of localCars){
 if(g===parking?.to||g===player||g.bike||g===cop)continue
 if(!g.deferExit&&sim>=nextExit&&g.curb&&!g.pull&&abs(g.position.x-x)<72&&abs(g.position.z-z)<72){
 nextExit=sim+2
 if(!localCars.some(o=>o!==g&&!o.curb&&abs(o.v)<.5&&o.position.distanceTo(g.position)<24)){
 g.idleAt=null;prepareExit(g)
 }
 }
 if(g.pull?.stage===2){
 const r=g.pull
 if(r.clock>=4.99&&!clearBay(streets,r.k,r.road,r.dir,r.t,g.bounds)){
 g.pull=null;g.deferExit=true
 }else parkingTraffic(g,dt,fleet)
 }
 if(g.trip!=null&&!g.curb&&!g.pull&&!g.circle&&!nearCircle(g.position.x,g.position.z,30)){
 g.trip+=dt
 if(g.trip>14+g.idNo%17){if(yieldCar(g,g.idNo%2===0))g.trip=null;else g.trip-=5}
 }
 }
 const exits=localCars.filter(o=>o.pull&&(o.pull.stage===3||o.pull.stage===2&&o.pull.clock>=3.2))
 const moving=localCars.filter(g=>!g.curb)
 const yielding=walk?.path?.n&&walk.path
 // A cruising vehicle checks at most 32 m ahead. Include adjacent cells
 // so vehicles crossing a cell edge within this step remain visible.
 const bins=new Map()
 for(const o of moving){
 const key=Math.floor(o.position.x/64)*100+Math.floor(o.position.z/64)
 if(!bins.has(key))bins.set(key,[])
 bins.get(key).push(o)
 }
 if(sim>=nextReview){
 nextReview=sim+.25-1e-8
 cooperate(moving.filter(g=>!g.circle&&!nearCircle(g.position.x,g.position.z,24)),sim,player,heat?cop:null,parking||turning?null:streets)
 }
 const backing=moving.filter(g=>g.pull?.backup&&g.pull.stage<=1)
 const giveRoom=sim<roomUntil||!walk&&(reverse&&abs(v)<3||turning||parking?.phase===1)
 // Propagate the request backwards through a stationary queue.
 const retreat=new Set()
 if(giveRoom){
 let rear=player.position
 for(let i=0;i<5;i++){
 let nearest,dist=i?8:11
 for(const o of moving){
 if(o===player||o===cop||o.pull||o.bend||o.v>2||retreat.has(o))continue
 const k=o.axis,l=k==='x'?'z':'x',d=(rear[k]-o.position[k])*o.dir
 if(d>0&&d<dist&&abs(rear[l]-o.position[l])<2.8){nearest=o;dist=d}
 }
 if(!nearest)break
 retreat.add(nearest);rear=nearest.position
 }
 }
 for(let g of moving){
 if(g===player||g.park||g===cop&&heat)continue
 if(yielding&&yielding.t<=18){
 const {n,side,h,horizontal}=yielding
 const dx=g.position.x-n.x,dz=g.position.z-n.z
 const d=(horizontal?dz:dx)*side-h
 const approachSpeed=side*(horizontal?cos(g.rotation.y):sin(g.rotation.y))
 // Never stop a car that already occupies the zebra.
 if(abs(horizontal?dx:dz)<10&&abs(d)>5.2&&abs(d)<19&&d*approachSpeed>.1){
 g.v=0;continue
 }
 }
 if(g===parking?.to){
 g.v=Math.sign(g.v)*Math.max(0,abs(g.v)-dt*10)
 g.position.x-=sin(g.rotation.y)*g.v*dt;g.position.z-=cos(g.rotation.y)*g.v*dt
 continue
 }
 if(g.pull?.stage===0&&nearCircle(g.position.x,g.position.z,24)){g.pull=null;g.cruiseLimit=null;g.trip=12;g.seekFront=false}
 if(!g.pull&&!g.bend&&(g.circle||outside(g.position.x,g.position.z))){
 const p=g.circle??{x:g.position.x,z:g.position.z,y:-g.rotation.y}
 if(!p.ring){p.exit=[-1,0,1][g.idNo%3];guideRing(p,.00001)}
 if(!p.ring){g.circle=null;g.v=0;continue}
 if(!g.circle||sim>=p.review){
 p.ring=passInCircle(p.ring,g,streets)
 p.limit=circleSpeed(p.ring,g,moving,streets)
 p.review=sim+.08
 }
 g.v=Math.min(p.limit,Math.max(0,g.v)+3*dt)
 guideRing(p,g.v*dt)
 g.position.set(p.x,0,p.z);g.rotation.y=-p.y;g.circle=p.ring?p:null
 if(!g.circle){g.axis=abs(sin(p.y))>.5?'x':'z';g.dir=round(g.axis==='x'?sin(p.y):-cos(p.y))}
 continue
 }
 if(onZebra(g.position.x,g.position.z)&&!g.pull){g.waitUntil=g.backUntil=g.lockUntil=0}
 if(g.lockUntil>sim&&g.backUntil<=sim&&!g.pull){g.v=0;continue}
 if(g.detour){passStep(g,dt);continue}
 if(g.waitUntil>sim&&g.backUntil<=sim){g.v=0;continue}
 if(retreat.has(g)||g.backUntil>sim){
 g.v=Math.max(-1.6,g.v-6*dt)
 g.position[g.axis]+=g.v*g.dir*dt
 continue
 }
 if(g.seekFront&&!g.pull){
 g.seekFront=false
 requestSpace(g,fleet,false,parking?.pos,chargers)
 }
 if(g.pull&&parkingTraffic(g,dt,fleet))continue
 if(edgeTurn(g,dt))continue
 let p=g.position,k=g.axis
 const j=approach(p.x,p.z,-g.rotation.y)
 let desired=Math.min(g.cruise,g.cruiseLimit??Infinity)
 const roundabout=junction(j.i,j.j)
 if(roundabout&&j.d<roundabout.r+32){
 desired=Math.min(desired,6)
 if(!entryOpen(roundabout,g,moving,streets)){g.v=0;continue}
 }
 if(j.d>=15&&j.d<20+g.v*g.v/10&&signal(j.i,j.j,j.a,sim)!==2){desired=0}
 if(parking?.phase<2&&parking.axis===k&&parking.dir===g.dir&&abs(p[parking.side]-parking.line-parking.normal*4)<2.8){
 const space=parking.t-p[k]*g.dir
 if(space>=6&&space<8+g.v*g.v/14)desired=0
 }
 for(const o of backing){
 const r=o.pull
 if(!r||o===g||r.k!==k||r.dir!==g.dir||abs(p[r.side]-r.road-r.sign*4)>2.8)continue
 const d=r.t-p[k]*g.dir
 if(d>=6&&d<9+g.v*g.v/14)desired=0
 }
 for(const o of exits){
 const r=o.pull,d=(o.position[k]-p[k])*g.dir
 if(r?.k===k&&r.dir===g.dir&&abs(p[r.side]-r.road-r.sign*4)<2.7&&d>5&&d<11+g.v*g.v/14)desired=0
 }
 const cell=Math.floor(p.x/64)*100+Math.floor(p.z/64)
 for(let row=cell-100;row<=cell+100;row+=100)for(let idx=row-1;idx<=row+1;idx++){
 const local=bins.get(idx)
 if(!local)continue
 for(let o of local)if(g!==o){
 let ahead=(o.position[k]-p[k])*g.dir,other=k==='x'?'z':'x'
 if(g.passUntil>sim&&(o.waitUntil>sim||o.lockUntil>sim)&&g.axis!==o.axis)continue
 if(ahead>0&&ahead<7+g.v*g.v/12&&abs(o.position[other]-p[other])<2.85)desired=0
 }
 }
 if(parking?.runner){
 const d=((k==='x'?x:z)-p[k])*g.dir,l=k==='x'?'z':'x'
 if(d>0&&d<7+g.v*g.v/12&&abs((l==='x'?x:z)-p[l])<4)desired=0
 }
 if(g.passUntil>sim&&j.d<15&&!g.pull)desired=Math.max(2.2,desired)
 if(g.v<0)g.v=0
 g.v=Math.min(g.v+3*dt,Math.max(desired,g.v-8*dt))
 if(g.widenUntil&&g.v>0&&!g.pull&&!g.bend){
 const l=k==='x'?'z':'x',normal=g.dir*(k==='x'?1:-1),base=round(p[l]/160)*160
 const offset=(p[l]-base)*normal-4
 const goal=sim<g.widenUntil?1.35:0
 const ds=dt*g.v,angle=k==='x'?g.dir*pi/2:g.dir>0?pi:0
 const turn=Math.atan2(sin(-g.rotation.y-angle),cos(-g.rotation.y-angle))
 const aim=clamp((goal-offset)*.32,-.26,.26)
 const steer=turn+clamp(aim-turn,-ds*.11,ds*.11)
 g.rotation.y=-(angle+steer)
 p[l]+=normal*ds*sin(steer);p[k]+=g.dir*ds*cos(steer)
 if(!goal&&abs(offset)<.002&&abs(steer)<.001){g.widenUntil=0;g.rotation.y=-angle}
 }else p[k]+=dt*g.dir*g.v
 if(!walk&&!parking&&!turning&&cool<=0&&hypot(x-p.x,z-p.z)<3.15){
 v*=.42;body.acc=0;cool=3
 if(!heat&&cop!==player&&!cop.retired){
 cop.bend=null;heat=23;cop.park=false;cop.flash.visible=true
 cop.position.set(round(x/L)*L+(x>0?-160:160),0,round(z/L)*L);tell('Patrulă la distanță • 23 s')
 }}
 }
 if(heat)pursuit(dt)
 if(mode){
 time-=dt;let [a,b]=route[stage]
 if(!walk&&!parking?.to&&hypot(x-a,z-b)<7){stage++;money+=150;tell('Baliză • +150 lei')}
 if(stage===route.length||time<=0){
 let win=stage===route.length;if(win)money+=round(Math.max(0,time))*10
 record=Math.max(record,money);try{localStorage.tifDrive=record}catch{}
 $('info').textContent=(win?'Cursă terminată!':'Timp expirat.')+' '+money+' lei · Record: '+record+' lei';started=false;mode=false;pause()
 }}
}
let m=$('map').getContext('2d')
import {gps,span} from './gps.mjs'
const navigatorMap=gps(),mini=$('map'),sheet=document.createElement('dialog')
sheet.innerHTML='<canvas aria-label="Alege destinația" width="1000" height="1000" style="display:block;width:90vmin;width:min(90vw,90dvh);height:auto"></canvas>'
sheet.style.cssText='padding:0;border:none;max-width:none;max-height:none;background:#111833;border-radius:14px'
document.body.append(sheet)
const big=sheet.firstChild
sheet.oncancel=e=>e.preventDefault()
mini.style.pointerEvents='auto'
mini.onclick=()=>{if(active){sheet.showModal();draw()}}
sheet.onclick=e=>{
 if(e.target===big){
 const r=big.getBoundingClientRect()
 navigatorMap.select(((e.clientX-r.left)/r.width-.5)*span,((e.clientY-r.top)/r.height-.5)*span)
 }
 if(e.target!==big)sheet.close();draw()
}
import regions from './regions.cjs'
import {cityName} from './buildings.js'
import atlas from './atlas.png'
const names=new Intl.DisplayNames(['ro'],{type:'region'})
const sites=regions.map(([code],id)=>{
 const i=Math.floor(id/16)*160-240,j=Math.floor(id/4)%4*160-240,a=id%4<2?-1:1,b=id%2?1:-1
 return {id,name:names.of(code.toUpperCase()),flags:[[i+a*33,j+b*61],[i+a*61,j+b*33]]}
})
const visited=new Set()
try{for(const n of JSON.parse(localStorage.drivePassport||'[]'))if(sites[n])visited.add(n)}catch{}
$('flag').style.backgroundImage='url('+atlas+')'
let lastCountry=-1,job=null,nextJob=9,onFoot=false,shoot=false
const marker=new T.Mesh(new T.OctahedronGeometry(.63),new T.MeshBasicMaterial({color:0xff398d,depthTest:false}))
marker.renderOrder=900;S.add(marker)
function locate(t){
 if(t.foot){const [a,b]=t.actor.last||patrol(t.actor,x,z,0);return [a,b]}
 return [t.actor.position.x,t.actor.position.z]
}
function tour(){
 $('tour').hidden=!active;$('quest').hidden=!active||!job
 marker.visible=false
 if(!active)return
 const before=visited.size
 const cx=round(x/160)*160,cz=round(z/160)*160
 let best=37,id=-1
 for(const s of sites)for(const [a,b] of s.flags){
 const d=hypot(a-x,b-z)
 if((abs(x-cx)<=14&&abs(z-cz)<=14&&abs(a-cx)<=48&&abs(b-cz)<=48)||
 (abs(a-cx)===19&&abs(x-cx)<=14&&abs(z-b)<=36)||
 (abs(b-cz)===19&&abs(z-cz)<=14&&abs(x-a)<=36))visited.add(s.id)
 if(d<best){best=d;id=s.id}
 }
 if(id<0&&lastCountry>=0)id=lastCountry
 if(before!==visited.size||id!==lastCountry||!$('country').textContent){
 lastCountry=id
 if(before!==visited.size){try{localStorage.drivePassport=JSON.stringify([...visited])}catch{}}
 $('city').textContent=id<0?'':cityName(regions[id][0])
 $('flag').hidden=id<0
 if(id>=0)$('flag').style.backgroundPosition=(id%8*100/7)+'% '+(Math.floor(id/8)*100/7)+'%'
 $('country').textContent=(id<0?'Țări':sites[id].name)+' · '+visited.size+'/'+sites.length
 }
 if(job&&(job.actor===player)){job=null;nextJob=sim+10}
 if(!job&&sim>=nextJob){
 const actors=onFoot?walkers.filter(b=>b.pair==null):fleet.filter(g=>!g.bike&&!g.park&&g!==player&&g!==cop&&g.v>1)
 let list=actors.map(actor=>{const t={actor,foot:onFoot},[a,b]=locate(t);return {...t,d:hypot(a-x,b-z)}}).filter(t=>t.d>45&&t.d<165)
 if(list.length){
 job=list[Math.floor(Math.random()*list.length)]
 job.name=['Alex','Matei','Luca','Eric','Radu','Vlad'][Math.floor(Math.random()*6)]
 onFoot=!onFoot
 }}
 $('quest').hidden=!job
 if(!job)return
 const [a,b]=locate(job),d=hypot(a-x,b-z)
 job.ready=d<=(job.foot?8:45)&&(job.foot?!!walk:!walk)
 $('task').textContent=job.name+' · '+(job.foot?'Pe jos':'Mașină')+' · '+Math.ceil(d)+' m / '+(job.foot?8:45)+' m'+(job.foot&&!walk?' · WALK':!job.foot&&walk?' · Urcă':'')
 $('photo').disabled=!job.ready
 const [u,w]=warp(a,b)
 marker.visible=d<110;marker.position.set(u,3.2+.22*sin(clock*4),w)
}
$('photo').onclick=()=>{if(active&&job?.ready)shoot=true}
function capture(){
 shoot=false
 if(!job?.ready)return
 const cam=new T.PerspectiveCamera(46,C.aspect,.08,180),[a,b]=locate(job),[u,w]=warp(a,b),[px,pz]=warp(x,z)
 const angle=Math.atan2(px-u,pz-w),dist=(job.foot?4:8)*Math.max(1,1/C.aspect)
 cam.position.set(u+sin(angle)*dist,job.foot?2:3,w+cos(angle)*dist);cam.lookAt(u,1,w)
 marker.visible=false
 R.render(S,cam)
 const pic=$('snapshot');pic.width=R.domElement.width;pic.height=R.domElement.height
 pic.getContext('2d').drawImage(R.domElement,0,0);pic.hidden=false;setTimeout(()=>pic.hidden=true,2400)
 tell(job.name+' fotografiat! +250 lei');money+=250;job=null;nextJob=sim+24
}

let mapLayer
function draw(){
 const full=sheet.open,canvas=full?big:mini,f=canvas.width/300
 m=canvas.getContext('2d')
 m.setTransform(f,0,0,f,0,0)
 m.fillStyle='#111833';m.fillRect(0,0,300,300);m.save();m.translate(150,150);const angle=heading(x,z,yaw);if(!full)m.rotate(-angle);const scale=full?300/span:.46;m.scale(scale,scale);let [u,w]=warp(x,z);if(!full)m.translate(-u,-w)
 if(!mapLayer){
 mapLayer=document.createElement('canvas');mapLayer.width=mapLayer.height=1800
 const ctx=m;m=mapLayer.getContext('2d');m.translate(900,900)
 m.strokeStyle='#7687aa';m.lineWidth=22
 for(let i=-800;i<=800;i+=160)for(let k of [0,1]){
 m.beginPath();for(let j=-810;j<=810;j+=5)m.lineTo(...warp(k?i:j,k?j:i));m.stroke()}
 mapRing(m)
 for(const px of [-80,80]){
 m.fillStyle='#267656';for(let a=px-48;a<px+48;a+=2)for(let b=32;b<128;b+=2)if(!nearCircle(a+1,b+1,13))m.fillRect(a,b,2,2)
 m.fillStyle='#b9ffbf';m.font='bold 22px Arial';m.fillText(px>0?'A':'F',px-7,86)
 }
 m=ctx
 }
 m.drawImage(mapLayer,-900,-900)
 function dot(a,b,c,r){m.fillStyle=c;m.beginPath();m.arc(...warp(a,b),r,0,2*pi);m.fill()}
 for(const p of chargers){
 m.fillStyle='#22ffbc';m.fillRect(p.u-9,p.w-9,18,18)
 m.fillStyle='#073334';m.font='bold 17px Arial';m.fillText('ϟ',p.u-4,p.w+6)
 }
 for(let g of fleet)if(!g.park)dot(g.position.x,g.position.z,'#ffbd61',7)
 if(walk)dot(options[choice].position.x,options[choice].position.z,'#5affce',16);if(heat)dot(cop.position.x,cop.position.z,'red',14)
 if(mode){let [a,b]=route[stage],f=Math.min(1,250/hypot(a-x,b-z));dot(x+(a-x)*f,z+(b-z)*f,'#54ffde',18)}
 if(job){
 const [a,b]=warp(...locate(job)),k=Math.min(1,245/hypot(a-u,b-w))
 m.beginPath();m.arc(u+(a-u)*k,w+(b-w)*k,18,0,2*pi);m.fillStyle='#ff2988';m.fill();m.strokeStyle='white';m.lineWidth=4;m.stroke()
 }
 navigatorMap.draw(m,u,w)
 m.restore();m.save()
 if(full){m.translate(150+u*scale,150+w*scale);m.rotate(angle);m.scale(.45,.45);m.translate(-150,-150)}
 m.fillStyle='white';m.beginPath();m.moveTo(150,122);m.lineTo(169,171);m.lineTo(150,162);m.lineTo(131,171);m.closePath();m.strokeStyle='#102536';m.lineWidth=6;m.stroke();m.fill();m.restore()
}
import {launch,tickFlight} from './flight.mjs'
import roadster from './roadster.glb'
let roofHeight=1.5,flight=null,nextLaunch=10,airTime=0
const plane=new T.Group()
plane.visible=false;S.add(plane)
const jets=[]
for(const a of [-1,1])for(const b of [-1,1]){
 const jet=new T.Group()
 for(const core of [false,true]){
 const flame=new T.Mesh(new T.ConeGeometry(core?.115:.23,1,16),new T.MeshBasicMaterial({color:core?0x9bffff:0x007aff,transparent:true,opacity:core?.98:.78,depthWrite:false}))
 flame.rotation.z=pi;flame.position.y=-.5;jet.add(flame)
 }
 jets.push(jet)
}
new GLTFLoader().parse(roadster.buffer,'',({scene:m})=>{
 const bounds=new T.Box3().setFromObject(m),size=bounds.getSize(new V)
 m.position.sub(bounds.getCenter(new V));plane.scale.setScalar(4.7/Math.max(size.x,size.z))
 const pivot=new T.Group();pivot.add(m);if(size.x>size.z)pivot.rotation.y=pi/2
 plane.add(pivot);plane.userData.half=size.y*plane.scale.y/2
 for(const [i,jet] of jets.entries()){jet.position.set(i<2?-.72:.72,-plane.userData.half,i%2?1.38:-1.38);plane.add(jet)}
})
function fly(){
 plane.visible=false
 if(!started||!plane.children.length)return
 if(!flight&&sim>=nextLaunch){
 const cars=fleet.filter(g=>!g.park&&!g.bike&&g!==player)
 const average=cars.reduce((sum,g)=>sum+g.cruise,0)/Math.max(1,cars.length)
 flight=launch(x,z,yaw,average*1.1);airTime=sim
 }
 if(!flight)return
 if(parking?.air&&parking.phase!==14)airTime=sim
 while(airTime<sim){const dt=Math.min(.01,sim-airTime);tickFlight(flight,dt);airTime+=dt}
 const [a,b]=warp(flight.x,flight.z)
 if(!parking?.air&&flight.turns&&hypot(flight.x-x,flight.z-z)>185){flight=null;nextLaunch=sim+30;return}
 plane.visible=true
 jets.forEach((jet,i)=>jet.scale.y=1.48+.31*sin(sim*35+i*2)+.16*cos(sim*61+i))
 plane.position.set(a,roofHeight+2+plane.userData.half,b)
 plane.rotation.set(0,-heading(flight.x,flight.z,flight.y),0)
}
$('settings').onclick=()=>{
 if(!active||parking&&parking.phase!==8&&parking.phase!==4)return
 $('manual').checked=manualChoice
 $('consumption').value=consumption
 $('battery').value=+player.soc.toFixed(2);$('delay').value=returnDelay
 keys={};active=false;audio.quiet();$('prefs').showModal()
}
$('prefs').onclose=()=>{
 if($('battery').value!==''&&+$('battery').value!==+player.soc.toFixed(2))player.soc=clamp(+$('battery').value,0,100)
 returnDelay=Math.max(0,Number($('delay').value)||0)
 if($('consumption').value!=='')consumption=clamp(+$('consumption').value,0,100)
 try{localStorage.setItem('tifConsumption',String(consumption));localStorage.tifCameraDelay=returnDelay}catch{}
 resumeGame()
}
$('manual').onchange=e=>{
 manualChoice=e.target.checked
 try{localStorage.tifManual=manualChoice?'1':'0'}catch{}
 routePower=false
 takeOver(true)
 if(turning||parking)return
 manual=manualChoice;clearAssist();pilot={}
 if(!manual&&!walk)resumeSteering()
}
const inSeat=()=>cabin&&started&&!walk&&!parking
const freeLook=orbit(()=>active,()=>inSeat()||walk?.pov,()=>returnDelay,()=>!!walk?.pov)
import {outside,guideRing,mapRing,followEdge} from './ring.mjs'
import {destinations,sights} from './places.js'
const visit=destinations((side,title)=>{
 navigatorMap.select(4*side,80)
 tell(title+' · WALK pe trotuarul '+(side>0?'estic':'vestic')+' → PARC')
},()=>{keys={}})
function gateAngle(){
 if(!walk||walk.ladder||parking||walk.garden||walk.path?.cross||nearCircle(x,z,11.3))return null
 const a=abs(x)
 if(z>=12&&z<=148&&abs(a-12)<.001)return Math.sign(x)*pi/2
 if(z>=12&&z<=148&&abs(a-148)<.001)return -Math.sign(x)*pi/2
 if(a>=12&&a<=148&&abs(z-12)<.001)return pi
 if(a>=12&&a<=148&&abs(z-148)<.001)return 0
 return null
}
const parkGate=()=>gateAngle()!==null
const cityMenu=$('places').onclick
function enterGarden(angle,steering=false){
 walk.garden=Math.sign(x);walk.turn=0;walk.path=null;protect(null)
 yaw=steering?yaw:angle;camYaw=yaw;glide.ready=false;freeLook.home()
 tell('▲ accelerezi · ▼ frânezi · ◀ ▶ rotire · ieși pe trotuar')
}
$('places').onclick=()=>parkGate()?enterGarden(gateAngle()):cityMenu()
function pedestrianStep(dt,turn){
 yaw+=turn*dt*2.15
 walk.cruise=accelerate(walk.cruise||0,keys.w,keys.s||keys[' '],dt)
 const d=walk.cruise*dt,dx=sin(yaw)*d,dz=-cos(yaw)*d
 const oldX=x,oldZ=z
 let waiting=false
 function free(a,b){
 if(Math.max(abs(a),abs(b))>790)return false
 const i=round(a/160)*160,j=round(b/160)*160
 const ax=abs(a-i),az=abs(b-j),n=junction(i,j)
 const side=Math.min(ax,az),rad=n?hypot(ax,az)-n.r:Infinity
 if(rad<8.9)return false
 if(side<10.35){
 const horizontal=ax<az,h=n?n.r+16:12
 if(abs(Math.max(ax,az)-h)>1.55)return false
 const sign=Math.sign(horizontal?b-j:a-i)
 let q=walk.path
 if(!q||q.i!==i||q.j!==j||q.horizontal!==horizontal||q.side!==sign){
 q=walk.path={cross:true,i,j,n,h,horizontal,side:sign,t:side,wait:0,clear:false}
 }
 protect(q)
 if(!q.clear){
 q.wait+=dt
 q.clear=q.wait>.45
 for(let l=-10;l<=10&&q.clear;l+=.4){
 const u=horizontal?i+l:a,w=horizontal?b:j+l
 if(streets.hit(robotBox(u,w),footBox))q.clear=false
 }
 if(!q.clear){waiting=true;return false}
 }

 }else if(side>17.5&&rad>17.5)return false
 return !streets.hit(robotBox(a,b),footBox)
 }
 if(dx&&free(x+dx,z))x+=dx
 if(dz&&free(x,z+dz))z+=dz
 const edge=Math.min(abs(x-round(x/160)*160),abs(z-round(z/160)*160))
 if(edge>=10.35&&!waiting){walk.path=null;protect(null)}
 if(abs(x)>12&&abs(x)<148&&z>12&&z<148&&!nearCircle(x,z,11)&&visit.free(Math.sign(x),x,z))enterGarden(yaw,true)
 const actual=hypot(x-oldX,z-oldZ)
 walk.speed=actual/dt;walk.facing=yaw;camYaw=yaw
 streets.remove(footBox);footBox=streets.add(robotBox(x,z))
 gait(actual,dt,edge<10.35?.04:.19,turn)
}
function gardenStep(dt,turn){
 const side=walk.garden,oldX=x,oldZ=z
 yaw+=turn*dt*2.15
 walk.cruise=accelerate(walk.cruise||0,keys.w,keys.s||keys[' '],dt)
 const d=walk.cruise*dt,dx=sin(yaw)*d,dz=-cos(yaw)*d
 const free=(a,b)=>visit.free(side,a,b)&&!streets.hit(robotBox(a,b),footBox)
 const u=side*(x+dx),w=z+dz
 if((u<12||u>148||w<12||w>148)&&!nearCircle(x,z,11.1)){
 const vertical=u<12||u>148
 if(vertical)x=side*(u<12?12:148);else z=w<12?12:148
 walk.garden=0;walk.path=null;walk.facing=yaw;walk.turn=0;glide.ready=false
 tell('Trotuar · ▲ pentru mers')
 }else{
 if(free(x+dx,z))x+=dx
 if(free(x,z+dz))z+=dz
 }
 streets.remove(footBox);footBox=streets.add(robotBox(x,z))
 const actual=hypot(x-oldX,z-oldZ)
 walk.speed=actual/dt;gait(actual,dt,.26,turn)
 camYaw=yaw
}
const showRing=visit.install(S)
let last=performance.now()
function frame(now){
 let dt=Math.min(.12,(now-last)/1000);last=now;clock+=dt
 batteryAlert();
 if($('placesMenu').open){requestAnimationFrame(frame);return}
 if(active&&conversation.hidden){notice-=dt;if(notice<=0)$('msg').textContent='';let t=Math.min(dt,.12);while(t>1e-8&&active){step(Math.min(t,1/60));t-=1/60}}
 updateShiftVisibility()
 let p=new V(x,0,z),[wx,wz]=warp(x,z)
 updateSignals(sim,walk?.path,wx,wz)
 ribbon(x,z,yaw,pilot,v,started&&!rescue&&!walk&&(!parking||parking.phase===4),manual,body.steer,reverse||recover,parking?.phase===4?player.pull:null)
 for(const g of S.children)if(g.userData.garden)g.visible=g.boundingSphere.center.distanceTo(C.position)<190
 C.near=inSeat()||walk?.garden ? .09 : .4;C.fov=ease(C.fov,(innerWidth<innerHeight?66:58),6,dt);C.updateProjectionMatrix()
 if(!started){glide.follow(C,new V(wx,0,wz),new V(4,2.4,6),new V(-1.6,1,1),dt)}
 else{
 const angle=heading(wx,wz,camYaw)
 const ahead=heading(x+sin(yaw)*7,z-cos(yaw)*7,yaw)
 const diff=Math.atan2(sin(ahead-angle),cos(ahead-angle))
 const lead=angle+diff*.55+camLead*.52
 const bend=turning?-.6:pilot.arc?pilot.arc.side*.65:diff*2.7+camLead*1.1
 const shot=tracking.update(active&&!walk&&!cabin?dt:0,view,v,bend)
 view=shot.view
 const orbit=angle-(walk?0:shot.side),f=new V(sin(orbit),0,-cos(orbit))
 const wide=walk?smooth(clamp((sim-walk.startedAt-2)/2.5,0,1)):0
 const d=walk?3.9+4.4*wide:shot.d,h=walk?2.45+2.35*wide:shot.h,aim=walk?6+wide:shot.aim
 const focus=new V(wx,0,wz)
 let offset=f.multiplyScalar(-d);offset.y=h+body.y*.25
 const aimAt=new V(sin(lead)*aim,walk?1.38:.96+aim*.08,-cos(lead)*aim)
 if(parking){
 const side=parking.phase===2?-.69:-.47
 offset.set(-sin(orbit+side)*8,4.6,cos(orbit+side)*8)
 aimAt.set(0,1,0)
 if(parking.air&&parking.phase>=12){offset.y=3.1;aimAt.y=2.8}
 }
 glide.follow(C,focus,offset,aimAt,dt)
 if(!inSeat()&&!walk?.garden&&!walk?.pov)freeLook(C,glide.center,dt,walk)}
 const inside=cabin&&started&&!walk&&!parking
 company(dt,inside)
 const overview=!inside&&started?clamp((C.position.distanceTo(glide.center)-22)/100,0,1):0
 sky.position.copy(C.position);flock(sim,wx,wz);player.detail();polish(walk?null:player)
 let voices=[]
 for(let g of fleet){
 let a=g.position.x-x,b=g.position.z-z,d=hypot(a,b)
 g.visible=d<(g.bike?68:112)+overview*165||g===player||g===parking?.to||g===options[choice]&&!!walk||g===cop&&heat>0
 if(g.visible&&!g.bike)indicate(g,sideOfTurn(g),sim)
 if(g.low&&g.visible){g.low.visible=d>(g.low.visible?8:10)&&g!==player&&g!==job?.actor&&g!==parking?.to;if(!g.low.visible)g.detail();if(g.shell)g.shell.visible=!g.low.visible}
 if(!g.park)voices.push({d,v:g.v,acc:g===player?body.acc:0,pan:clamp((a*cos(yaw)+b*sin(yaw))/(d+1),-1,1)})
 }
 if(active)audio.mix(voices.sort((a,b)=>a.d-b.d),walk)
 for(const box of crowdBoxes)streets.remove(box)
 crowdBoxes=[]
 let people=[]
 if(active)meet(dt)
 for(let first=0;first<walkers.length;first+=96){
 const group=walkers[first]
 if(abs(group.cx-x)>180||abs(group.cz-z)>180){
 if(group.wasNear){for(let j=first;j<first+96;j++)walkers[j].last=null;group.wasNear=false}
 continue
 }
 group.wasNear=true
 for(let j=first;j<first+96;j++){
 const b=walkers[j]
 if(b.passenger||b===guest?.b||chase.runners.has(b))continue

 const old=b.s
 if(active&&!rescue&&conversation.hidden)b.s+=b.vel*dt
 let [a,c,r]=patrol(b,x,z,active?dt:0)
 const lane=b.pair!=null?5.25:b.vel>0?2:3.65
 const [pa,pc]=footPoint(a,c,lane)
 if(abs(pa-a)+abs(pc-c)>.001){
 const [na,nc]=footPoint(a+sin(r)*.05,c-cos(r)*.05,lane)
 r=Math.atan2(na-pa,pc-nc)
 }
 a=pa;c=pc
 if(b.role)r+=pi
 if(hypot(a-x,c-z)>100){b.last=null;continue}
 if(walk&&abs(x)<24&&z>=48&&z<=112&&abs(a)<20&&x*a>0){
 const delta=c-z
 if(abs(delta)<4)c+=Math.sign(delta||b.vel)*1.8*(1-abs(delta)/4)
 }
 let box=robotBox(a,c)
 if(streets.hit(box)&&b.last){
 b.s=old;[a,c,r]=b.last;box=robotBox(a,c)
 }
 b.last=[a,c,r]
 crowdBoxes.push(streets.add(box))
 people.push({a,c,r,d:hypot(a-x,c-z),b})
 }
 }
 if(guest){
 const {a,c,r,b}=guest
 crowdBoxes.push(streets.add(robotBox(a,c)))
 people.push({a,c,r,d:hypot(a-x,c-z),b,step:guest.path?.length?sin(sim*10):0})
 }
 for(const {a,c,r,b,k=0,lift=0} of chase.runners.values()){
 const f=smooth(k)*.47
 people.push({a:a+(player.position.x-a)*f,c:c+(player.position.z-c)*f,r,b,d:hypot(a-x,c-z),lift,step:sin(sim*13)})
 }
 visiblePeople=people
 people.sort((a,b)=>a.d-b.d)
 renderCrowd(people);if(talkLine){$('speech').hidden=true;audio.robotVoice(talkLine,1,0,'guest'+talkLine)}
 else if(crew.some(o=>o.n===0)&&active&&!walk&&!rescue){$('speech').hidden=true;audio.monologue(inside)}
 else talk(people,C,sim,active&&!parking,walk,x,z)
 beacon.visible=!!walk;gate.visible=mode&&!walk
 if(walk){let target=options[choice];beacon.position.copy(target.position);beacon.position.y=2.65
 $('hud').textContent='OPTIMUS · #'+target.idNo+' · '+round(p.distanceTo(target.position))+' m'}
 else if(mode){let [a,b]=route[stage];gate.position.set(a,0,b);arrow.position.y=4+sin(clock*3)*.6
 $('hud').innerHTML='<b>◆ '+(stage+1)+' / 10</b>　'+round(hypot(a-x,b-z))+' m　'+Math.ceil(time)+' s'}
 else $('hud').textContent=started?'HIGHLAND #'+player.idNo+' • '+(parked?'P':reverse?'R':'D'):'MODEL 3 • HIGHLAND'
 $('speed').textContent=round((walk?walk.speed:abs(v))*3.6);$('cash').textContent=money+' LEI';$('heat').textContent=heat?'★ POLIȚIE '+Math.ceil(heat)+'s':''
 for(let g of S.children)if(g.userData.chunk)g.visible=g.boundingSphere.center.distanceTo(p)<210+overview*220||g.boundingSphere.radius>100
 const q=pilot.plan
 const pct=Math.ceil(player.soc),phase=parking?.phase
 $('charge').hidden=!!walk
 $('charge').classList.toggle('charging',phase===6)
 $('charge').classList.toggle('routing',routePower)
 $('level').style.width=player.soc+'%'
 $('level').style.background=pct<=10?'#ff424f':pct<=20?'#ff982e':'#32da83'
 $('soc').textContent=pct+'%'
 $('plug').textContent=phase===8?'↗':routePower?'×':'⚡'
 $('guide').textContent=!active?'':parking?.air?(phase===13?'ȚINE APĂSAT 1 S · COBORÂRE':phase===14?'COBORÂRE':'SPRE ROADSTER'):parking?.to?['OPRIRE','COBORÂRE','ALERG SPRE #'+parking.to.idNo,'URCARE'][phase-9]:phase>=5?['CONECTARE','⚡ ÎNCĂRCARE','DECONECTARE','▲ IEȘIRE ↗'][phase-5]:routePower?'⚡ SPRE STAȚIE':parking?[parking.station?'⚡ PARCARE':'WALK · '+Math.ceil(abs(parking.origin+parking.delta-player.position[parking.axis]*parking.dir))+' m',parking.front?'PARCARE · D':'PARCARE · R','COBORÂRE','URCARE',player.pull?.stage===2?'◀ AȘTEPT BANDA':'◀ IEȘIRE DIN PARCARE'][parking.phase]:pending!==null?(pending?'R':'D')+' → '+round(target*3.6)+' km/h · ▲▼':uRequest?'FRÂNARE · 180°':recover?'REVENIRE':parked?'P · PARCARE':turning?'↶ 180°':walk?(walk.path?.cross&&!walk.path.clear?'AȘTEAPTĂ · TRECERE':walk.turn?(walk.turn<0?'◀ STÂNGA':'DREAPTA ▶'):'WALK · ↑ ↓'):warning||(q?(q.side<0?'◀ STÂNGA':'DREAPTA ▶')+' · AUTO':pilot.arc?'VIRAJ ASISTAT':manual?'MANUAL':reverse?'◀ MARȘARIER':'↑ GHIDARE ACTIVĂ')
 $('guide').className=!walk&&warning?'danger':''
 $('region').textContent=started?'CITY TOUR'+' · PORT AURORA':'PORT AURORA'
 tour()
 visit.update(x,z)
 const parkButton=parkGate()?'PARC':'LOCURI'
 if($('places').textContent!==parkButton)$('places').textContent=parkButton
 if(walk?.garden)$('guide').textContent=['','Restaurant','Bowling','Bibliotecă'][visit.indoors(x,z)?.i]||(walk.garden>0?'Parcul Aurora':'Parcul Fântânii')
 $('climb').hidden=!active||!walk||!!parking||!!walk.path?.cross
 $('climb').textContent=walk?.ladder?'SCARĂ':'CAȚĂRĂ'
 if(walk?.ladder)$('guide').textContent='▲ Urcă · ▼ Coboară · '+walk.ladder.t.toFixed(1)+' m'
 const landmark=showRing(x,z)
 if(active&&landmark){
 $('quest').hidden=true;marker.visible=false
 $('region').textContent='PORT AURORA'
 $('flag').hidden=true;$('country').textContent='Giratoriu';$('city').textContent='Port Aurora';lastCountry=-2
 if(landmark){
 const [title,city,code]=sights[landmark.i],id=regions.findIndex(v=>v[0]===code)
 $('flag').hidden=false;$('flag').style.backgroundPosition=(id%8*100/7)+'% '+(Math.floor(id/8)*100/7)+'%'
 $('country').textContent=title;$('city').textContent=city
 }
 if(pilot.ring&&!manual){
 const dest=pilot.ring.b.i
 $('guide').textContent='↻ '+(pilot.ring.choice<0?'STÂNGA':pilot.ring.choice>0?'DREAPTA':'ÎNAINTE')+' · ◀ ▶'
 }
 }
 if(parking?.air&&parking.phase===13){
 $('hud').textContent='ROADSTER · AUTO'
 $('speed').textContent=round(flight.v*3.6)
 }
 draw();fly()
 const save=[]
 for(let g of [...fleet,me,gate,beacon])if(g.visible){
 const {x:a,z:b}=g.position;save.push([g,a,b,g.rotation.y])
 if(g===me&&walk?.ladder)continue
 const [u,w]=warp(a,b)
 g.rotation.y=-heading(a,b,-g.rotation.y);g.position.x=u;g.position.z=w}
 if(inside){
 // Driver eye point in car-local space, after the road warp.
 C.position.set(-.37,1.22,-.04).applyQuaternion(player.quaternion).add(player.position)
 C.quaternion.copy(player.quaternion)
 freeLook(C,glide.center,dt,false)
 C.rotateX(-.14)
 C.fov=76;C.updateProjectionMatrix()
 sky.position.copy(C.position)
 }
 if(rescue){
 const q=rescue
 lift.show(q.t,player,C,q.heading,q.side,q.origin);sky.position.copy(C.position)
 $('guide').textContent=q.t<4?'0% · SOS':q.t<8?'EVACUARE':'RIDICARE AUTO'
 $('msg').textContent=''
 }
 if(walk?.garden&&!walk.pov){
 const dx=sin(yaw),dz=-cos(yaw)
 let arm=3.6
 while(arm>.15&&visit.indoors(x,z)&&!visit.free(walk.garden,x-dx*arm,z-dz*arm))arm-=.15
 const [cx,cz]=warp(x-dx*arm,z-dz*arm),[tx,tz]=warp(x+dx*3,z+dz*3)
 C.position.set(cx,2.1+arm*.26,cz)
 C.lookAt(tx,1.63,tz)
 const eye=new V(wx,1.48,wz)
 freeLook(C,eye,dt,true)
 // Trace from the walker to the requested camera, stopping at building walls.
 const ray=C.position.clone().sub(eye),len=ray.length()
 const interior=visit.indoors(x,z)
 for(let t=.12;t<len;t+=.12){
 const a=eye.x+ray.x*t/len,b=eye.z+ray.z*t/len,h=eye.y+ray.y*t/len
 const room=visit.indoors(a,b)
 if((!interior&&visit.treeHit(a,b,h))||(room!==interior&&h<10.4)||(interior&&h>5.56)){
 C.position.copy(eye).addScaledVector(ray,Math.max(.05,t-.15)/len)
 C.lookAt(eye);break
 }
 }
 sky.position.copy(C.position)
 }
 if(walk?.ladder)ladderCamera(dt)
 else if(walk&&!parking)walkCamera(dt,wx,wz)
 showCable(parking,player)
 if(shoot)capture()
 scans(clock,C.position.x,C.position.z)
 const hideBody=walk?.pov&&me.visible&&!parking
 if(hideBody)me.visible=false
 R.render(S,C)
 if(hideBody)me.visible=true
 for(let [g,a,b,r] of save){g.position.x=a;g.position.z=b;g.rotation.y=r}
 requestAnimationFrame(frame)
}
loading(20,'Se încarcă modelele 3D…').then(()=>new GLTFLoader().parse(glb.buffer,'',async ({scene:g})=>{
 await loading(40,'Se pregătește orașul…')
 let bounds=()=>new T.Box3().setFromObject(g),size=bounds().getSize(new V)
 console.log('size',size.toArray().join(','))
 if(size.x>size.z)g.rotation.y=pi/2
 g.scale.setScalar(4.75/Math.max(size.x,size.z))
 let b=bounds(),c=b.getCenter(new V);g.position.set(-c.x,.06-b.min.y,-c.z);roofHeight=b.max.y-b.min.y+.06;await makeFleet(g)
 await loading(100,"Gata de drum");finishLoading()
 $("info").textContent="W ▲ accelerează · S ▼ frânează · A/D: cere virajul următor, repetă pentru anulare. Viteza se menține. Q Chill · H claxon · Glisează în dreapta ↑ D / ↓ R (B) · ține 1 s pentru P · C cameră. E cobori sau urci, Tab alegi mașina. Pe jos: W mergi, A/D alegi sensul."
 $('go').disabled=$('free').disabled=false
 requestAnimationFrame(frame)
},e=>{finishLoading();$('info').textContent=String(e)}))
