import assert from "node:assert/strict"
import {nearbyBay} from "./charging.js"
import {Streets} from './collision.mjs'
const grid=new Streets()
let far=0,worst=0,total=0
for(const line of [-160,0,160])for(const axis of ['x','z'])for(const dir of [-1,1])for(let o=-276;o<276;o+=8){
 if(Math.abs(o-160*Math.round(o/160))<27)continue
 total++
 const result=nearbyBay(grid,axis,line,dir,o,null,false)
 if(!result)far++;else worst=Math.max(worst,result.d)
}
console.log({total,far,worst})
assert(worst<=30 && far/total<.05)
