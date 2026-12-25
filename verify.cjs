const pw=require('playwright-core'),assert=require('node:assert')
;(async()=>{
let b=await pw.chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{let p=await b.newPage({viewport:{width:720,height:460}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
await p.goto(process.argv[2]||'file://'+process.cwd()+'/index.html')
p.setDefaultTimeout(90000)
await p.waitForFunction(()=>!document.querySelector('#free').disabled)
let r=await p.evaluate(async()=>{
const el=id=>document.getElementById(id),click=id=>el(id).click(),key=(k,on=true)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k})),tick=()=>new Promise(r=>requestAnimationFrame(r)),wait=async n=>{while(n--)await tick()}
click('free');click('power');let power=el('power').textContent;click('power');click('horn');key('w');await wait(5);key('w',false);await tick();let a=el('speed').textContent;await wait(2);let b=el('speed').textContent
key('s');await wait(5);key('s',false);let c=el('speed').textContent;key('e');key('w');await wait(3);key('w',false)
return [power,a,b,c,el('hud').textContent,Array.from(document.querySelectorAll('audio')).length]})
console.log(r);assert(r[0]==='CHILL'&&+r[1]>0&&r[1]===r[2]&&+r[3]<+r[2]&&r[4].includes('OPTIMUS'))
await p.screenshot({path:'walk.jpg'})
let h=await p.evaluate(async()=>{for(let k of ['pick','enter'])document.getElementById(k).click();await new Promise(r=>requestAnimationFrame(r));return document.querySelector('#hud').textContent});console.log(h);assert(h.includes('HIGHLAND')&&!h.includes('#1 •'))
await p.screenshot({path:'ride.jpg'});assert(!errors.length)
}finally{await b.close()}})()
