const pw=require('playwright-core'),assert=require('node:assert')
;(async()=>{const browser=await pw.chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:720,height:410},hasTouch:true})
await p.goto(process.argv[2]||'file://'+process.cwd()+'/index.html')
await p.waitForFunction(()=>!document.querySelector('#free').disabled,null,{timeout:60000})
await p.evaluate(()=>{document.querySelector('#free').click();window.requestAnimationFrame=()=>0})
const r=await p.locator('#reverse').boundingBox();assert(r.x>600)
const session=await p.context().newCDPSession(p)
const gear=()=>p.getAttribute('#reverse','aria-valuetext')
async function swipe(dy){
 const point={x:r.x+25,y:r.y+r.height/2}
 for(const type of ['touchStart','touchMove','touchEnd']){
 if(type==='touchMove')point.y+=dy
 await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[point]})
 }
 await p.waitForTimeout(100)
}
await swipe(0);assert.equal(await gear(),'Drive')
await swipe(48);assert.equal(await gear(),'Reverse')
await swipe(-48);assert.equal(await gear(),'Drive')
await p.keyboard.press('b');assert.equal(await gear(),'Reverse')
console.log('Touch D/R and keyboard OK',r)
}finally{await browser.close()}})()
