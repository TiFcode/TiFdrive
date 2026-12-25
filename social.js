import {dialogues} from "./dialogue.mjs"
import * as T from 'three'
import {warp} from './pilot.mjs'
import {audible} from './sound.js'
const lines=[...dialogues,
 ['De ce avem două brațe?','Ca să putem da o mână de ajutor!','Și cu cealaltă?','Salutăm un prieten!'],
 ['Azi am învățat un pas nou.','Îmi arăți și mie?','Sigur. Începem încet.','Uite, doi roboți care dansează!'],
 ['Ce ai în memoria ta preferată?','Prima zi când am ajutat un om.','Eu am salvat primul nostru salut.','Ce frumos că ne-am întâlnit!'],
 ['Mi-am încărcat bateria la soare.','Eu mi-am încărcat-o cu o idee!','Construim o grădină solară?','Da! Și lăsăm loc pentru flori.'],
 ['Ce superputere ai alege?','Să înțeleg toate limbile.','Începem cu limbajul semnelor?','Da! Așa putem vorbi cu mai mulți prieteni.'],
 ['Am o idee pentru următorul update.','Ce adăugăm?','Mai mult timp pentru joacă!','Votez da cu ambele brațe!'],
 ['Îmi place să fiu robot.','Ce îți place cel mai mult?','Pot învăța câte ceva în fiecare zi.','Atunci azi învățăm împreună!'],
 ['Ce auzi cu senzorii tăi?','Păsările și pașii noștri.','Parcă ținem ritmul împreună.','Orașul e orchestra noastră!']
]
export function pairs(walkers){
 for(let i=0;i<walkers.length;i+=256)for(let k=0;k<4;k++)for(let j=0;j<3;j++){
 const id=i/256*12+k*3+j
 for(let r=0;r<2;r++)Object.assign(walkers[i+64*k+10+20*j+r],{s:k*136+23+44*j+r*1.65,vel:0,pair:id,role:r})
 }
}
const passing=['Azi îmi antrenez curiozitatea!','Pas cu pas, învăț să merg mai bine.','Un salut îmi încarcă bateria!','Am loc în memorie pentru un prieten nou.','Ce bine e să explorăm împreună!','Senzorii mei au găsit o zi minunată!','Fiecare robot are un talent.','Azi aleg să ajut!','Îmi place să descopăr orașul.','Ce frumos sună pașii noștri!']
const bubble=document.createElement('div')
bubble.id='speech';document.body.append(bubble)
let last='',until=0,pair=-1
const point=new T.Vector3()
export function talk(people,camera,time,active,walk){
 bubble.hidden=true
 if(!active)return
 camera.updateMatrixWorld()
 const candidates=[]
 for(const {a,c,b,d} of people){
 if(d>(walk?19:23))break
 if(b.pair==null&&(!walk||d>12))continue
 const turn=Math.floor((time+(b.pair??b.serial)*1.7)/4.8)
 if(b.pair!=null&&b.role!==turn%2)continue
 const [x,z]=warp(a,c)
 point.set(x,2.25,z).project(camera)
 if(point.z>1||point.z<0||Math.abs(point.x)>.88||point.y<-.45||point.y>.36)continue
 candidates.push({b,turn,x:(1+point.x)*innerWidth/2,y:(1-point.y)*innerHeight/2,d})
 }
 const pick=candidates.find(c=>c.b.pair!=null&&c.b.pair===pair)||candidates.find(c=>c.b.pair!=null)||candidates.find(c=>-c.b.serial===pair)||candidates[0]
 if(!pick)return
 const {b,turn,x,y}=pick;pair=b.pair??-b.serial
 const text=b.pair==null?passing[(turn+b.serial)%passing.length]:lines[(pair*137+Math.floor(turn/4))%lines.length][turn%4]
 bubble.hidden=false;bubble.textContent=text
 const left=Math.max(90,Math.min(innerWidth-90,x))
 bubble.style.left=left+'px';bubble.style.top=y+'px';bubble.style.setProperty('--tip',(x-left)+'px')
 if(audible()&&last!==text&&time>=until&&window.speechSynthesis&&!speechSynthesis.speaking){
 const voice=new SpeechSynthesisUtterance(text);voice.lang='ro-RO';voice.volume=.16;voice.pitch=b.role?1.12:.9
 speechSynthesis.speak(voice);last=text;until=time+3.8
 }
}
