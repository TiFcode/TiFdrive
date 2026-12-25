import {drive,state,clamp,ease,suspension} from './dynamics.mjs'
import * as audio from './sound.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import glb from './model.glb'
const $=id=>document.getElementById(id),R=new T.WebGLRenderer({antialias:false}),S=new T.Scene,C=new T.PerspectiveCamera(63,1,.09,520),V=T.Vector3,pi=Math.PI,{sin,cos,abs,hypot,round}=Math
R.domElement.id='world';document.body.append(R.domElement)
onresize=()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setPixelRatio(Math.min(1.5,devicePixelRatio));R.setSize(innerWidth,innerHeight)};onresize()
S.fog=new T.FogExp2(0xffb49e,.006)
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture
S.add(new T.HemisphereLight(0xffeeff,0xaab4ea,1.65))
const sun=new T.DirectionalLight(0xffdbac,2.4);sun.position.set(-80,55,40);S.add(sun)
let sky=new T.Mesh(new T.SphereGeometry(440,40,28),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 c=mix(vec3(1.,.69,.55),vec3(.34,.32,.69),smoothstep(.0,.44,h));float r=distance(d,normalize(vec3(-.04,.105,-1.)));gl_FragColor=vec4(c+vec3(1.,.65,.24)*(.8*(1.-smoothstep(.069,.071,r))+.33*exp(-9.*r)),1.);}`}))
S.add(sky)
let seed=144,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const cube=new T.BoxGeometry,tiles=[],obj=new T.Object3D
function box(x,y,z,w,h,d,c){tiles.push([x,y,z,w,h,d,c])}
const B=320,L=80
box(0,-.17,0,680,.3,680,0x35384c)
for(let i=-B;i<=B;i+=L){
 for(let j=-B;j<B;j+=8)if(abs(j%80)>=16&&abs(j%80)<=64){
 box(i,.01,j,.15,.02,4,0xffcb71);box(j,.01,i,4,.02,.15,0xffcb71)
 }
 for(let j=-B;j<B;j+=L){
 for(let a of [-1,1]){
 box(i+8*a,.01,j+40,.14,.02,58,0xffefdc);box(j+40,.01,i+8*a,58,.02,.14,0xffefdc)
 }
 for(let k=-6;k<=6;k+=2){box(i+k,.02,j+12,1,.02,3,0xbcbdca);box(j+12,.02,i+k,3,.02,1,0xbcbdca)}
 }
}
for(let i=-280;i<=280;i+=80)for(let j=-280;j<=280;j+=80){
 box(i,.09,j,60,.2,60,0x9b8e9c)
 let neon=[0xff6589,0x43f9e4,0xffb64c,0x9293ff][Math.floor(rnd()*4)]
 for(let a of [-1,1])for(let b of [-1,1]){
 let x=i+a*13,z=j+b*13,h=7+Math.floor(rnd()**2*20)*3,w=20+rnd()*5,col=[0x414463,0x625574,0x345074,0x76667b][Math.floor(rnd()*4)]
 box(x,h/2,z,w,h,w,col);box(x,h+.3,z,w+.5,.6,w+.5,0x252b46);box(x,h+1,z,9,3,8,col)
 for(let y=2;y<h;y+=3){
 box(x,y,z,w+.1,1.45,w+.1,y===2?0x15203a:0x273652)
 for(let k=-8;k<10;k+=4)if(rnd()<.33){
 let c=rnd()<.65?0xffcd86:0x79b5d2
 box(x+k,y,z+b*w/2,2.8,1.13,.14,c);box(x+a*w/2,y,z+k,.14,1.13,2.8,c)
 }}
 box(x,3.55,z,w+.6,.32,w+.6,neon)
 box(i+a*29.4,3,j+b*29.4,.18,6,.18,0x232e41);box(i+a*29.4,6,j+b*29.4,.6,.7,.6,0xffedb5)
 box(i+a*25,1.2,j+b*8,.6,2.4,.6,0x52383b);box(i+a*25,3.6,j+b*8,3,3.5,3,0x25827d)
 }}
for(let a of [-1,1]){box(a*331,1,0,1,2,665,0x736886);box(0,1,a*331,665,2,1,0x736886)}
// Grates and asphalt patches are at the same coordinates as the contact profiles.
for(let i=-320;i<=320;i+=80)for(let j=-320;j<=320;j+=80)for(let a of [-1,1]){
 if(j<320)for(let k=-2;k<=2;k++){
 box(i+a*3.2+k*.19,.016,j+24,.145,.03,.95,0x151a25)
 box(j+24,.016,i+a*3.2+k*.19,.95,.03,.145,0x151a25)}
 if(j>-320)for(let k=-2;k<=2;k++){
 let w=1.95-abs(k)*.4
 box(i+a*4.8+k*.35,.015,j-29,.36,.025,w*.7,0x202231)
 box(j-29,.015,i+a*4.8+k*.35,w*.7,.025,.36,0x202231)}
}
const sections={}
for(let t of tiles)(sections[[Math.floor(t[0]/80),Math.floor(t[2]/80)]]??=[]).push(t)
for(let tiles of Object.values(sections)){
const city=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),tiles.length)
tiles.forEach(([x,y,z,w,h,d,c],i)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix();city.setMatrixAt(i,obj.matrix);city.setColorAt(i,new T.Color(c))});city.onBeforeRender=()=>{};S.add(city);city.computeBoundingSphere();city.userData.chunk=true}
let player=new T.Group;S.add(player)
function part(g,x,y,z,w,h,d,c,lit=false){let m=new T.Mesh(cube,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m}
let shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x070817,opacity:.65,transparent:true}));shadow.rotation.x=-pi/2;shadow.scale.set(1.23,2.56,1);shadow.position.y=.055;player.add(shadow)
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
let walkers=[]
for(let i=-280;i<=280;i+=80)for(let j=-280;j<=280;j+=80)for(let k=0;k<2;k++)
 walkers.push({cx:i,cz:j,s:rnd()*224,vel:(k?1:-1)*(1+rnd()*.65)})
const crowd=Array.from({length:14},robot)
function sidewalk(b){
 let n=(b.s%224+224)%224,k=Math.floor(n/56),q=n%56-28
 return [b.cx+[q,28,-q,-28][k],b.cz+[-28,q,28,-q][k],pi/2*(k+1)+(b.vel<0?pi:0)]
}
function footpath(px,pz){
 let best=Infinity,at
 for(let b of walkers){let a=clamp(px-b.cx,-28,28),c=clamp(pz-b.cz,-28,28)
 for(let s of [28+a,84+c,140-a,196-c]){
 let t={cx:b.cx,cz:b.cz,s,vel:1},[u,w]=sidewalk(t),d=hypot(px-u,pz-w)
 if(d<best){at=t;best=d}
 }}
 return at
}
let fleet=[],cop,walk=null,choice=0,options=[],stride=0,chill=false,reverse=false,camYaw=0,camLead=0,body=state(),lastStep=0
const beacon=new T.Mesh(new T.ConeGeometry(.45,1,6),new T.MeshBasicMaterial({color:0x55ffcc}));S.add(beacon);beacon.rotation.z=pi
function makeFleet(model){
 let palette=[0xefefed,0xbc242d,0x31578b,0x464952,0x9ca5b1]
 for(let i=0;i<36;i++){
 let g=i?new T.Group:player;S.add(g);let shell=model.clone()
 shell.traverse(o=>{if(o.isMesh&&/doorl2sub11|hoodsub00021/i.test(o.material.name)){o.material=o.material.clone();o.material.color.set(palette[i%5])}})
 g.add(shell);g.shell=shell
 if(i)g.add(shadow.clone())
 g.idNo=i+1;g.dir=i%4<2?1:-1;g.axis=i%2?'x':'z';g.position[g.axis]=rnd()*640-320
 g.position[i%2?'z':'x']=((i*5)%9-4)*80+g.dir*(i%2?4:-4)
 g.rotation.y=i%2?-pi/2*g.dir:g.dir>0?pi:0;g.v=8+rnd()*9;g.cruise=g.v
 if(i===0){g.position.set(4,0,64);g.rotation.y=0;g.v=0}
 g.home=[g.position.clone(),g.rotation.y,g.v];fleet.push(g)
 }
 cop=fleet.at(-1);cop.flash=part(cop,0,1.47,0,1.2,.15,.33,0x147cff,true);cop.flash.visible=false
}
const gate=new T.Group;S.add(gate);let ring=new T.Mesh(new T.TorusGeometry(6,.25,8,48),new T.MeshBasicMaterial({color:0x45ffdc}));ring.rotation.x=pi/2;ring.position.y=.3;gate.add(ring)
gate.add(new T.Mesh(new T.CylinderGeometry(6,6,40,32,1,true),new T.MeshBasicMaterial({color:0x35ffce,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide})))
let arrow=new T.Mesh(new T.ConeGeometry(1.2,2,5),ring.material);arrow.rotation.z=pi;gate.add(arrow)
let keys={},active=false,started=false,mode=false,x=4,z=64,yaw=0,v=0,money=0,time=0,stage=0,heat=0,cool=0,view=0,notice=0,clock=0,record=0
try{record=+localStorage.tifDrive||0}catch{}
const route=[[4,-4],[156,-4],[156,-164],[-84,-164],[-84,76],[-244,76],[-244,236],[76,236],[76,76],[4,76]]
function tell(t){$('msg').textContent=t;notice=2}
const gap=t=>abs(t-round(t/L)*L),blocked=(a,b)=>Math.max(abs(a),abs(b))>327||Math.min(gap(a),gap(b))>7.55
function resetBody(){body=state();camYaw=yaw;camLead=0;reverse=false;keys={};$('reverse').textContent='D → R'}
function ui(){
 $('enter').textContent=walk?'E · Urcă':'E · Coboară'
 $('pick').hidden=!walk
 for(let k of ['reverse','horn','power'])$(k).hidden=!!walk
 $('power').textContent=chill?'CHILL':'STANDARD'
}
function stopPursuit(){heat=0;cop.flash.visible=false}
function change(){
 if(!active)return
 if(!walk){
 player.position.set(x,0,z);player.rotation.set(0,-yaw,0);player.v=0;player.park=true;if(player===cop)cop.retired=true;v=0;walk=footpath(x,z)
 ;[x,z,yaw]=sidewalk(walk);me.visible=true;stride=0;lastStep=-.46;choice=0
 options=fleet.slice().sort((a,b)=>a.position.distanceToSquared(me.position.set(x,0,z))-b.position.distanceToSquared(me.position))
 options.splice(options.indexOf(player),1);options.unshift(player)
 tell('Pe trotuar · A/D schimbă sensul · W mergi')
 }else{
 player=options[choice];if(player===cop)stopPursuit()
 player.park=false;x=player.position.x;z=player.position.z;yaw=-player.rotation.y;v=player.v
 walk=null;me.visible=false;cool=2;tell('Highland #'+player.idNo)
 }
 resetBody();ui()
}
function pause(){active=false;keys={};audio.quiet();$('panel').hidden=false;$('resume').hidden=!started}
function play(run){
 stopPursuit()
 for(let g of fleet){g.position.copy(g.home[0]);g.rotation.set(0,g.home[1],0);g.v=g.home[2];g.park=false;g.retired=false}
 player=fleet[0];walk=null;me.visible=false;mode=run;x=4;z=64;yaw=v=money=heat=cool=stage=0;time=110;started=true;resetBody();ui();resumeGame();tell(run?'Treci prin balizele turcoaz':'E · Coboară și explorează')
}
function resumeGame(){active=true;$('panel').hidden=true;audio.enable()}
$('enter').onclick=change
$('pick').onclick=()=>{if(walk)choice=(choice+1)%options.length}
$('horn').onclick=()=>{if(active&&!walk)audio.honk()}
$('power').onclick=()=>{chill=!chill;ui()}
$('reverse').onclick=()=>{if(abs(v)>.1)return tell('Oprește înainte de a schimba sensul');reverse=!reverse;$('reverse').textContent=reverse?'R → D':'D → R'}
$('mute').onclick=()=>{$('mute').textContent=audio.mute()?'Sunet OFF':'Sunet ON'}
$('resume').onclick=resumeGame;$('go').onclick=()=>play(true);$('free').onclick=()=>play(false);$('menu').onclick=()=>active?pause():started&&resumeGame();$('cam').onclick=()=>view=(view+1)%3
const aliases={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
onkeydown=e=>{let k=e.key.toLowerCase();keys[aliases[k]||k]=1;if(!e.repeat){if(k==='escape')$('menu').click();if(k==='c')$('cam').click();if(k==='tab')e.preventDefault();let action={h:'horn',e:'enter',tab:'pick',m:'mute',q:'power',b:'reverse'}[k];if(active&&action)$(action).click();if(k==='r'&&active&&!walk){x=round(x/L)*L;z=round(z/L)*L;v=yaw=0;resetBody()}if(k==='enter'&&!started)$('go').click()}}
onkeyup=e=>{let k=e.key.toLowerCase();keys[aliases[k]||k]=0}
onblur=()=>{if(active)pause()};oncontextmenu=e=>e.preventDefault()
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1;b.className='on'};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{keys[b.dataset.k]=0;b.className=''}})
function pursuit(dt){
 let p=cop.position,dx=x-p.x,dz=z-p.z
 heat=Math.max(0,heat-dt)
 cop.flash.material.color.set(Math.floor(clock*7)%2?0xff0033:0x0055ff)
 if(!walk&&hypot(dx,dz)<2.7&&abs(v)<3){money=Math.max(0,money-200);time-=5;v=0;stopPursuit();tell('Prins • penalizare')}
 if(!heat){if(!walk&&abs(v)>=3){money+=300;tell('Ai scăpat! +300 lei')}stopPursuit();cop.park=true;cop.v=0;return}
 // Follow streets via intersection centers.
 let tx=round(x/L)*L,tz=round(z/L)*L
 if(abs(p.x-tx)<.2&&gap(x)<7.6)tz=z
 if(abs(p.z-tz)<.2&&gap(z)<7.6)tx=x
 let k=gap(p.x)>.15?'x':gap(p.z)>.15?'z':abs(tx-p.x)>abs(tz-p.z)?'x':'z'
 let n=(k==='x'?tx:tz)-p[k];cop.v=9
 if(n){p[k]+=clamp(n,-9*dt,9*dt);cop.rotation.y=k==='x'?-Math.sign(n)*pi/2:n>0?pi:0}
}
function step(dt){
 let turn=(keys.d||0)-(keys.a||0)
 if(walk){
 if(turn)walk.vel=turn
 let dir=keys.w?1:keys.s?-1:0
 walk.s+=walk.vel*dir*dt*2.35;stride+=abs(dir)*dt
 ;[x,z,yaw]=sidewalk(walk)
 if(dir&&stride-lastStep>.46){audio.tread();lastStep=stride}
 if(!dir)lastStep=stride-.45
 me.position.set(x,.19,z);me.rotation.y=-yaw;pose(me,dir*sin(stride*6.83))
 camYaw+=Math.atan2(sin(yaw-camYaw),cos(yaw-camYaw))*(1-Math.exp(-9*dt))
 }else{
 let gas=keys.w,brake=keys.s||keys[' ']
 v=drive(body,v,dt,gas&&!reverse,brake,gas&&reverse,turn,chill)
 yaw+=body.rate*dt
 let xx=x+sin(yaw+body.slip)*v*dt,zz=z-cos(yaw+body.slip)*v*dt
 if(!blocked(xx,zz)){x=xx;z=zz}else{v=body.acc=0}
 suspension(body,x,z,yaw,v,dt)
 player.position.set(x,body.y,z);player.rotation.set(body.pitch,-yaw,body.roll,'YXZ');player.v=v
 camYaw=ease(camYaw,yaw,7,dt);camLead=ease(camLead,clamp(body.rate*.46,-.47,.47),5,dt)
 }
 cool-=dt
 for(let g of fleet){
 if(g===player||g.park||g===cop&&heat)continue
 let p=g.position,k=g.axis
 p[k]+=dt*g.dir*g.v;if(abs(p[k])>326)p[k]=-326*g.dir
 if(!walk&&cool<=0&&hypot(x-p.x,z-p.z)<3.15){
 v*=.42;body.acc=0;cool=3
 if(!heat&&cop!==player&&!cop.retired){
 heat=23;cop.park=false;cop.flash.visible=true
 cop.position.set(round(x/L)*L+(x>0?-160:160),0,round(z/L)*L);tell('Patrulă la distanță • 23 s')
 }}
 }
 if(heat)pursuit(dt)
 if(mode){
 time-=dt;let [a,b]=route[stage]
 if(!walk&&hypot(x-a,z-b)<7){stage++;money+=150;tell('Baliză • +150 lei')}
 if(stage===route.length||time<=0){
 let win=stage===route.length;if(win)money+=round(Math.max(0,time))*10
 record=Math.max(record,money);try{localStorage.tifDrive=record}catch{}
 $('info').textContent=(win?'Cursă terminată!':'Timp expirat.')+' '+money+' lei · Record: '+record+' lei';started=false;mode=false;pause()
 }}
}
const m=$('map').getContext('2d')
function draw(){
 m.fillStyle='#111833';m.fillRect(0,0,300,300);m.save();m.translate(150,150);m.rotate(-yaw);m.scale(.52,.52);m.translate(-x,-z)
 m.fillStyle='#586482';for(let i=-320;i<=320;i+=80){m.fillRect(i-9,-330,18,660);m.fillRect(-330,i-9,660,18)}
 function dot(a,b,c,r){m.fillStyle=c;m.beginPath();m.arc(a,b,r,0,2*pi);m.fill()}
 for(let g of fleet)dot(g.position.x,g.position.z,'#ffb566',4)
 if(walk)dot(options[choice].position.x,options[choice].position.z,'#5affce',11);if(heat)dot(cop.position.x,cop.position.z,'red',10)
 if(mode){let [a,b]=route[stage],f=Math.min(1,250/hypot(a-x,b-z));dot(x+(a-x)*f,z+(b-z)*f,'#54ffde',14)}
 m.restore();m.fillStyle='white';m.beginPath();m.moveTo(150,130);m.lineTo(163,165);m.lineTo(150,158);m.lineTo(137,165);m.fill()
}
let last=performance.now()
function frame(now){
 let dt=Math.min(.12,(now-last)/1000);last=now;clock+=dt
 if(active){notice-=dt;if(notice<=0)$('msg').textContent='';let t=dt;while(t>0&&active){step(Math.min(t,.01));t-=.01}}
 let p=new V(x,0,z)
 if(!started){C.position.set(x+4,2.4,z+6);C.lookAt(x-1.6,1,z+1)}
 else{
 let f=new V(sin(camYaw),0,-cos(camYaw)),lead=camYaw+camLead
 let d=walk?3.9:[8,13,2.8][view]+Math.min(1.7,abs(v)*.041),h=walk?2.45:[3.5,7,2.1][view]
 while(d>1.5&&Math.min(gap(x-f.x*d),gap(z-f.z*d))>13)d-=.3
 C.position.copy(p).addScaledVector(f,-d);C.position.y=h+body.y*.25;C.lookAt(x+sin(lead)*6,walk?1.38:1,z-cos(lead)*6)}
 sky.position.copy(C.position)
 let voices=[]
 for(let g of fleet){
 let a=g.position.x-x,b=g.position.z-z,d=hypot(a,b)
 g.visible=d<112||g===player||g===options[choice]&&!!walk||g===cop&&heat>0
 voices[g.idNo-1]={d,v:g.v,acc:g===player?body.acc:0,pan:clamp((a*cos(yaw)+b*sin(yaw))/(d+1),-1,1)}
 }
 if(active)audio.mix(voices,walk)
 let people=[]
 for(let b of walkers){if(active)b.s+=b.vel*dt
 let [a,c,r]=sidewalk(b),d=hypot(a-x,c-z);if(d<85)people.push({a,c,r,d,b})}
 people.sort((a,b)=>a.d-b.d)
 crowd.forEach((g,i)=>{let o=people[i];g.visible=!!o;if(o){g.position.set(o.a,.19,o.c);g.rotation.y=-o.r;pose(g,sin(o.b.s*4))}})
 beacon.visible=!!walk;gate.visible=mode&&!walk
 if(walk){let target=options[choice];beacon.position.copy(target.position);beacon.position.y=2.65
 $('hud').textContent='OPTIMUS · #'+target.idNo+' · '+round(p.distanceTo(target.position))+' m'}
 else if(mode){let [a,b]=route[stage];gate.position.set(a,0,b);arrow.position.y=4+sin(clock*3)*.6
 $('hud').innerHTML='<b>◆ '+(stage+1)+' / 10</b>　'+round(hypot(a-x,b-z))+' m　'+Math.ceil(time)+' s'}
 else $('hud').textContent=started?'HIGHLAND #'+player.idNo+' • '+(reverse?'R':'D'):'MODEL 3 • HIGHLAND'
 $('speed').textContent=round(abs(v)*3.6);$('cash').textContent=money+' LEI';$('heat').textContent=heat?'★ POLIȚIE '+Math.ceil(heat)+'s':''
 for(let g of S.children)if(g.userData.chunk)g.visible=g.boundingSphere.center.distanceTo(p)<210||g.boundingSphere.radius>100
 draw();R.render(S,C);requestAnimationFrame(frame)
}
new GLTFLoader().parse(glb.buffer,'',({scene:g})=>{
 let bounds=()=>new T.Box3().setFromObject(g),size=bounds().getSize(new V)
 console.log('size',size.toArray().join(','))
 if(size.x>size.z)g.rotation.y=pi/2
 g.scale.setScalar(4.75/Math.max(size.x,size.z))
 let b=bounds(),c=b.getCenter(new V);g.position.set(-c.x,.06-b.min.y,-c.z);makeFleet(g)
 $("info").textContent="W ▲ accelerează · S ▼ frânează · A/D virează. Viteza se menține. Q Chill · H claxon · B marșarier · C cameră. E cobori sau urci, Tab alegi mașina. Pe jos: W mergi, A/D alegi sensul."
 $('go').disabled=$('free').disabled=false
 requestAnimationFrame(frame)
},e=>{$('info').textContent=String(e)})
