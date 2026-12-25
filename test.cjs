const pw=require('playwright-core');(async()=>{
let b=await pw.chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{let p=await b.newPage({viewport:{width:850,height:490}});p.on('pageerror',e=>console.log(e.message));p.on('console',m=>console.log(m.text().slice(0,130)))
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForSelector('#go:enabled',{timeout:60000});await p.waitForTimeout(1200);await p.screenshot({path:'menu.jpg'});await p.evaluate(()=>document.querySelector('#go').click());await p.keyboard.down('w');await p.waitForTimeout(2200);console.log(await p.locator('footer').innerText());await p.screenshot({path:'drive.jpg'});await p.keyboard.up('w');await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelector('#free').click());await p.waitForTimeout(500);console.log(await p.locator('#hud').innerText())
}finally{await b.close()}})()
