import street from './city.mp3'
import horn from './horn.mp3'
import foot from './shoes.mp3'
let ctx,bus,voices=[],muted=false
const bg=new Audio(street),beep=new Audio(horn)
bg.loop=true;beep.volume=.49
function play(el){if(!muted){el.currentTime=0;el.play().catch(()=>{})}}
export function honk(){play(beep)}
let shoes,bag=[]
export function enable(){
 if(!ctx){
 ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination)
 fetch(foot).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>shoes=b).catch(()=>{})
 fetch(rotorRecording).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>rotorBuffer=b).catch(()=>{})
 for(let i=0;i<36;i++){
 let pan=ctx.createStereoPanner(),gain=ctx.createGain()
 gain.gain.value=0;gain.connect(pan);pan.connect(bus)
 let tones=[1,2.025,5.08].map((ratio,k)=>{
 let o=ctx.createOscillator(),level=ctx.createGain()
 level.gain.value=[.52,.24,.065][k];o.connect(level);level.connect(gain);o.start()
 return {o,ratio}})
 voices.push({tones,gain,pan})}}
 if(!muted){ctx.resume();bg.volume=.23;bg.play().catch(()=>{})}
}
export function quiet(){robotVoice(null);window.speechSynthesis?.cancel();bg.pause();ctx?.suspend()}
export function mute(){muted=!muted;muted?quiet():enable();return muted}
export function mix(cars,walk){
 if(!ctx||muted)return
 birdsong()
 bg.volume=walk?.5:.23
 let now=ctx.currentTime
 voices.forEach(({tones,gain,pan},i)=>{
 let car=cars[i],speed=Math.abs(car?.v||0)
 gain.gain.setTargetAtTime(car&&car.d<70?Math.min(1,speed/4)*(.053+.035*Math.abs(car.acc||0)/6)/(1+car.d*.22):0,now,.08)
 if(!car)return
 pan.pan.setTargetAtTime(car.pan,now,.08)
 tones.forEach(({o,ratio})=>o.frequency.setTargetAtTime((62+speed*8.95)*ratio,now,.07))
 })
}
// Short, non-musical HMI signals. Separate cadence for immediate braking.
export function warning(urgent){
 if(!ctx||muted)return
 for(let i=0;i<(urgent?4:2);i++){
 const o=ctx.createOscillator(),level=ctx.createGain(),t=ctx.currentTime+i*(urgent?.135:.28)
 o.type='sine';o.frequency.value=urgent?1120:690
 level.gain.setValueAtTime(0,t);level.gain.linearRampToValueAtTime(urgent?.115:.085,t+.009)
 level.gain.exponentialRampToValueAtTime(.0001,t+.12)
 o.connect(level);level.connect(bus);o.start(t);o.stop(t+.13)
 }}
export function reversePulse(){
 if(!ctx||muted)return
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.frequency.value=820;o.connect(g);g.connect(bus)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11,t+.012);g.gain.setValueAtTime(.11,t+.47);g.gain.linearRampToValueAtTime(0,t+.5)
 o.start(t);o.stop(t+.5)
}
export function tread(){
 if(!shoes||muted)return
 if(!bag.length)bag=Array.from({length:Math.round(shoes.duration/.48)},(_,i)=>i)
 const i=bag.splice(Math.floor(Math.random()*bag.length),1)[0]
 const src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=shoes;src.playbackRate.value=.95+Math.random()*.1
 g.gain.value=.45+.21*Math.random();src.connect(g);g.connect(bus);src.start(0,i*.48,.474)
}
export function skid(){
 if(!ctx||muted)return
 const t=ctx.currentTime,amp=ctx.createGain()
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.072,t+.055);amp.gain.exponentialRampToValueAtTime(.0001,t+.78);amp.connect(bus)
 for(const hz of [895,936,1410]){
 const o=ctx.createOscillator();o.type='triangle'
 for(let i=0;i<42;i++)o.frequency.linearRampToValueAtTime(hz*(1+.11*Math.sin(i*.27)-i*.004+Math.random()*.046),t+i*.018)
 o.connect(amp);o.start(t);o.stop(t+.8)
 }
}
export const audible=()=>!!ctx&&!muted&&ctx.state==='running'

import chorus from './birds.mp3'
let song,remaining=[],loading=false,nextCall=0
function birdsong(){
 if(!song){
 if(!loading){loading=true;fetch(chorus).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>song=b).catch(()=>{loading=false})}
 return
 }
 if(ctx.currentTime<nextCall)return
 if(!remaining.length)remaining=Array.from({length:48},(_,i)=>i)
 const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
 const clip=remaining.splice(Math.floor(Math.random()*remaining.length),1)[0]
 src.buffer=song;pan.pan.value=Math.random()*1.7-.85;gain.gain.value=.18+Math.random()*.16
 src.connect(gain);gain.connect(pan);pan.connect(bus);src.start(0,clip*2.5,2.49)
 nextCall=ctx.currentTime+2.7+Math.random()*3.4
}

import speech from './voices.json'
let speaking=null
export function robotVoice(text,distance,role,key){
 if(!text||!audible()||!speech[text]){
 if(speaking){
 speaking.gain.gain.setTargetAtTime(0,ctx.currentTime,.025)
 speaking.source?.stop(ctx.currentTime+.12)
 speaking=null
 }
 return
 }
 const volume=.32*Math.max(0,1-distance/24)**1.55
 if(speaking?.key===key){
 speaking.gain.gain.setTargetAtTime(volume,ctx.currentTime,.09)
 return
 }
 robotVoice(null)
 const gain=ctx.createGain(),line=speaking={key,gain}
 gain.gain.value=0;gain.gain.setTargetAtTime(volume,ctx.currentTime,.06)
 const bytes=Uint8Array.from(atob(speech[text]),c=>c.charCodeAt(0))
 ctx.decodeAudioData(bytes.buffer).then(buffer=>{
 if(speaking!==line||!audible())return
 const src=line.source=ctx.createBufferSource()
 src.buffer=buffer;src.playbackRate.value=role?1.055:.96
 src.connect(gain);gain.connect(bus)
 src.onended=()=>{src.disconnect();gain.disconnect();line.source=null;line.finished=true}
 src.start()
 }).catch(()=>{if(speaking===line)speaking=null})
}

import chargePrompt from './please-charge.mp3'
const lowBattery=new Audio(chargePrompt)
export function chargeReminder(){if(audible())play(lowBattery)}
import rotorRecording from './chinook.mp3'
let rotorBuffer,rotorSource,rotorGain
export function rotorSound(distance){
 if(distance==null){
 if(rotorSource){rotorSource.stop();rotorSource.disconnect();rotorGain.disconnect();rotorSource=null}
 return
 }
 if(!audible()||!rotorBuffer)return
 if(!rotorSource){
 rotorSource=ctx.createBufferSource();rotorGain=ctx.createGain()
 rotorSource.buffer=rotorBuffer;rotorSource.loop=true
 rotorGain.gain.value=0;rotorSource.connect(rotorGain);rotorGain.connect(bus);rotorSource.start()
 }
 rotorGain.gain.setTargetAtTime(.94/(1+(distance/29)**2),ctx.currentTime,.075)
}
const stories=Object.keys(speech).filter(t=>t.length>26)
let chapter=0
export function monologue(inside){
 if(speaking?.finished)chapter=(chapter+1)%stories.length
 robotVoice(stories[chapter],inside?0:14,0,'ride'+chapter)
}
