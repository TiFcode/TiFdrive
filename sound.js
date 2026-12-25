import street from './city.mp3'
import horn from './horn.mp3'
import foot from './step.mp3'
let ctx,bus,voices=[],muted=false
const bg=new Audio(street),beep=new Audio(horn),step=new Audio(foot)
bg.loop=true;beep.volume=.49;step.volume=.6
function play(el){if(!muted){el.currentTime=0;el.play().catch(()=>{})}}
export function honk(){play(beep)}
export function tread(){play(step)}
export function enable(){
 if(!ctx){
 ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination)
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
export function quiet(){bg.pause();ctx?.suspend()}
export function mute(){muted=!muted;muted?quiet():enable();return muted}
export function mix(cars,walk){
 if(!ctx||muted)return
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
