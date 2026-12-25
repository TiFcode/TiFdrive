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
 box(i+a*28,3,j+b*28,.18,6,.18,0x232e41);box(i+a*28,6,j+b*28,.6,.7,.6,0xffedb5)
 box(i+a*27,1.2,j+b*8,.6,2.4,.6,0x52383b);box(i+a*27,3.6,j+b*8,3,3.5,3,0x25827d)
 }}
for(let a of [-1,1]){box(a*331,1,0,1,2,665,0x736886);box(0,1,a*331,665,2,1,0x736886)}
const sections={}
for(let t of tiles)(sections[[Math.floor(t[0]/80),Math.floor(t[2]/80)]]??=[]).push(t)
for(let tiles of Object.values(sections)){
const city=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),tiles.length)
tiles.forEach(([x,y,z,w,h,d,c],i)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix();city.setMatrixAt(i,obj.matrix);city.setColorAt(i,new T.Color(c))});city.onBeforeRender=()=>{};S.add(city);city.computeBoundingSphere();city.userData.chunk=true}
const player=new T.Group;S.add(player)
function part(g,x,y,z,w,h,d,c,lit=false){let m=new T.Mesh(cube,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m}
let shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x070817,opacity:.65,transparent:true}));shadow.rotation.x=-pi/2;shadow.scale.set(1.23,2.56,1);shadow.position.y=.055;player.add(shadow)
function car(c,police=false){
 let g=new T.Group;S.add(g);part(g,0,.68,0,2,.86,4.4,c);part(g,0,1.28,.12,1.78,.65,2.6,0x1b2944);part(g,0,1.63,.12,1.8,.12,2.55,c)
 for(let a of [-1,1]){part(g,a*.68,.83,2.2,.53,.2,.04,0xff263c,true);part(g,a*.68,.83,-2.2,.53,.2,.04,0xfff0cc,true)
 for(let b of [-1,1])part(g,a*.91,.38,b*1.35,.27,.76,.76,0x111422)}
 if(police){g.flash=part(g,0,1.8,0,1.5,.25,.5,0xff0000,true);part(g,0,.85,0,2.04,.45,2,0x142141)}
 return g}
let traffic=Array.from({length:34},(_,i)=>{let g=car([0xffae35,0x237bbb,0xb63c45,0xeae3e1,0x323049][i%5]);g.dir=i%4<2?1:-1;g.axis=i%2?'x':'z';g.position[g.axis]=rnd()*640-320;g.position[i%2?'z':'x']=((i*5)%9-4)*80+g.dir*(i%2?4:-4);g.rotation.y=i%2?-pi/2*g.dir:g.dir>0?pi:0;g.v=8+rnd()*10;return g})
let cop=car(0xfafafa,true);cop.visible=false
const gate=new T.Group;S.add(gate);let ring=new T.Mesh(new T.TorusGeometry(6,.25,8,48),new T.MeshBasicMaterial({color:0x45ffdc}));ring.rotation.x=pi/2;ring.position.y=.3;gate.add(ring)
gate.add(new T.Mesh(new T.CylinderGeometry(6,6,40,32,1,true),new T.MeshBasicMaterial({color:0x35ffce,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide})))
let arrow=new T.Mesh(new T.ConeGeometry(1.2,2,5),ring.material);arrow.rotation.z=pi;gate.add(arrow)
let keys={},active=false,started=false,mode=false,x=4,z=64,yaw=0,v=0,money=0,time=0,stage=0,heat=0,cool=0,view=0,notice=0,clock=0,record=0
try{record=+localStorage.tifDrive||0}catch{}
const route=[[4,-4],[156,-4],[156,-164],[-84,-164],[-84,76],[-244,76],[-244,236],[76,236],[76,76],[4,76]]
function tell(t){$('msg').textContent=t;notice=2}
function pause(){active=false;keys={};$('panel').hidden=false;$('resume').hidden=!started}
function play(run){mode=run;x=4;z=64;yaw=v=money=heat=cool=stage=0;time=110;started=true;resumeGame();tell(run?'Treci prin balizele turcoaz':'Explorează orașul')}
function resumeGame(){active=true;$('panel').hidden=true}
$('resume').onclick=resumeGame;$('go').onclick=()=>play(true);$('free').onclick=()=>play(false);$('menu').onclick=()=>active?pause():started&&resumeGame();$('cam').onclick=()=>view=(view+1)%3
const aliases={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
onkeydown=e=>{let k=e.key.toLowerCase();keys[aliases[k]||k]=1;if(!e.repeat){if(k==='escape')$('menu').click();if(k==='c')$('cam').click();if(k==='r'&&active){x=round(x/L)*L;z=round(z/L)*L;v=yaw=0}if(k==='enter'&&!started)$('go').click()}}
onkeyup=e=>{let k=e.key.toLowerCase();keys[aliases[k]||k]=0}
onblur=()=>{if(active)pause()};oncontextmenu=e=>e.preventDefault()
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1;b.className='on'};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{keys[b.dataset.k]=0;b.className=''}})
const gap=t=>abs(t-round(t/L)*L),blocked=(a,b)=>Math.max(abs(a),abs(b))>328||Math.min(gap(a),gap(b))>9
function step(dt){
 let sign=Math.sign(v),brake=keys[' '],turn=(keys.d||0)-(keys.a||0)
 v+=((keys.w?(v<0?26:13):0)-(keys.s?(v>0?27:9):0))*dt
 v=Math.sign(v)*Math.max(0,abs(v)-(brake?32:1.6+abs(v)*.06)*dt);v=Math.max(-12,Math.min(49,v))
 yaw+=turn*dt*(brake?2.9:1.87)*Math.min(1,abs(v)/5)*sign
 let xx=x+sin(yaw)*v*dt,zz=z-cos(yaw)*v*dt
 if(!blocked(xx,zz)){x=xx;z=zz}else{if(!blocked(xx,z))x=xx;if(!blocked(x,zz))z=zz;v*=-.23}
 cool-=dt
 for(let g of traffic){let p=g.position,k=g.axis;p[k]+=dt*g.dir*g.v;if(abs(p[k])>326)p[k]=-326*g.dir
 if(cool<=0&&hypot(x-p.x,z-p.z)<3.35){
 v*=-.45;cool=2;heat=20;tell('POLIȚIE • Scapă de patrulă')
 if(!cop.visible){cop.visible=true;cop.position.set(round(x/L)*L,0,round(z/L)*L);if(hypot(cop.position.x-x,cop.position.z-z)<15)cop.position.x+=x>0?-30:30}
 }}
 if(heat>0){
 let p=cop.position,dx=x-p.x,dz=z-p.z,dist=hypot(dx,dz)
 heat=Math.max(0,heat-dt);cop.flash.material.color.set(Math.floor(clock*7)%2?0xff0033:0x0055ff)
 let tx=x,tz=z
 if(gap(x)>9&&gap(p.z)>9||gap(z)>9&&gap(p.x)>9){tx=round(p.x/L)*L;tz=round(p.z/L)*L}
 let axis=abs(tx-p.x)>abs(tz-p.z)?'x':'z'
 for(let k of [axis,axis==='x'?'z':'x']){
 let delta=(k==='x'?tx:tz)-p[k],n=Math.sign(delta)*Math.min(abs(delta),dt*17)
 if(n&&!blocked(p.x+(k==='x'?n:0),p.z+(k==='z'?n:0))){p[k]+=n;cop.rotation.y=k==='x'?-Math.sign(n)*pi/2:n>0?pi:0;break}}
 if(dist<3.6){money=Math.max(0,money-200);time-=5;v=heat=0;tell('Prins • penalizare')}
 else if(!heat){money+=300;tell('Ai scăpat! +300 lei')}
 cop.visible=heat>0}
 if(mode){
 time-=dt;let [a,b]=route[stage]
 if(hypot(x-a,z-b)<7){stage++;money+=150;tell('Baliză • +150 lei')}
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
 for(let g of traffic)dot(g.position.x,g.position.z,'#ffb566',4)
 if(heat)dot(cop.position.x,cop.position.z,'red',10)
 if(mode){let [a,b]=route[stage],f=Math.min(1,250/hypot(a-x,b-z));dot(x+(a-x)*f,z+(b-z)*f,'#54ffde',14)}
 m.restore();m.fillStyle='white';m.beginPath();m.moveTo(150,130);m.lineTo(163,165);m.lineTo(150,158);m.lineTo(137,165);m.fill()
}
let last=performance.now()
function frame(now){
 let dt=Math.min(.12,(now-last)/1000);last=now;clock+=dt
 if(active){notice-=dt;if(notice<=0)$('msg').textContent='';while(dt>0&&active){step(Math.min(dt,.02));dt-=.02}}
 player.position.set(x,0,z);player.rotation.y=-yaw
 let f=new V(sin(yaw),0,-cos(yaw)),p=player.position
 if(!started){C.position.set(x+4,2.4,z+6);C.lookAt(x-1.6,1,z+1)}
 else{
 let d=[8,13,2.8][view],h=[3.5,7,2.1][view]
 while(d>2&&blocked(x-f.x*d,z-f.z*d))d-=.4
 C.position.copy(p).addScaledVector(f,-d);C.position.y=h;C.lookAt(x+f.x*6,1,z+f.z*6)}
 sky.position.copy(C.position)
 gate.visible=mode
 if(mode){let [a,b]=route[stage];gate.position.set(a,0,b);arrow.position.y=4+sin(clock*3)*.6
 $('hud').innerHTML='<b>◆ '+(stage+1)+' / 10</b>　'+round(hypot(a-x,b-z))+' m　'+Math.ceil(time)+' s'}
 else $('hud').textContent=started?'CONDUS LIBER':'MODEL 3 • HIGHLAND'
 $('speed').textContent=round(abs(v)*3.6);$('cash').textContent=money+' LEI';$('heat').textContent=heat?'★ POLIȚIE '+Math.ceil(heat)+'s':''
 for(let g of S.children)if(g.userData.chunk)g.visible=g.boundingSphere.center.distanceTo(p)<210||g.boundingSphere.radius>100;draw();R.render(S,C);requestAnimationFrame(frame)
}
new GLTFLoader().parse(glb.buffer,'',({scene:g})=>{
 let bounds=()=>new T.Box3().setFromObject(g),size=bounds().getSize(new V)
 console.log('size',size.toArray().join(','))
 if(size.x>size.z)g.rotation.y=pi/2
 g.scale.setScalar(4.75/Math.max(size.x,size.z))
 let b=bounds(),c=b.getCenter(new V);g.position.set(-c.x,.06-b.min.y,-c.z);player.add(g)
 $('info').textContent='10 balize în 110 secunde. Evită traficul și scapă de poliție. '+(matchMedia('(pointer:coarse)').matches?'▲ Accelerează · ▼ Frână / marșarier':'WASD / săgeți · Spațiu: frână · C: cameră · R: redresare · Esc: pauză')
 $('go').disabled=$('free').disabled=false
 requestAnimationFrame(frame)
},e=>{$('info').textContent=String(e)})
