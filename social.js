import {lines,passing} from './dialogue.mjs'
import {robotVoice} from './sound.js'
import * as T from 'three'
import {warp} from './pilot.mjs'

export function pairs(walkers){
 for(let i=0;i<walkers.length;i+=256)for(let k=0;k<4;k++)for(let j=0;j<3;j++){
 const id=i/256*12+k*3+j
 for(let r=0;r<2;r++)Object.assign(walkers[i+64*k+10+20*j+r],{s:k*136+23+44*j+r*1.65,vel:0,pair:id,role:r})
 }
}
const bubble=document.createElement('div')
bubble.id='speech';document.body.append(bubble)
let current=null
const point=new T.Vector3()
export function talk(people,camera,time,active,walk,px,pz){
 bubble.hidden=true
 if(!active){robotVoice(null);current=null;return}
 const [u,w]=warp(px,pz)
 let pick=null,best=Infinity
 for(const {a,c,b,d} of people){
 if(d>45)break
 if(b.pair==null&&!walk)continue
 const key=b.pair??-b.serial,turn=Math.floor((time+Math.abs(key)*1.7)/4.8)
 if(b.pair!=null&&b.role!==turn%2)continue
 const [x,z]=warp(a,c),distance=Math.hypot(x-u,z-w)
 if(distance>(b.pair==null?12:24))continue
 const score=distance+(b.pair==null?4:0)-(key===current?4:0)
 if(score<best){best=score;pick={b,key,turn,x,z,distance}}
 }
 if(!pick){current=null;robotVoice(null);return}
 const {b,key,turn,x,z,distance}=pick
 current=key
 const text=b.pair==null?passing[(turn+b.serial)%passing.length]:lines[(key*137+Math.floor(turn/4))%lines.length][turn%4]
 robotVoice(text,distance,b.role??b.serial%2,key+':'+turn)
 camera.updateMatrixWorld()
 point.set(x,2.25,z).project(camera)
 if(point.z>1||point.z<0||Math.abs(point.x)>.88||point.y<-.45||point.y>.36)return
 bubble.hidden=false;bubble.textContent=text
 const at=(1+point.x)*innerWidth/2,left=Math.max(90,Math.min(innerWidth-90,at))
 bubble.style.left=left+'px';bubble.style.top=(1-point.y)*innerHeight/2+'px';bubble.style.setProperty('--tip',(at-left)+'px')
}
