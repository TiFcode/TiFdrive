import {footprint} from './collision.mjs'
import {approach,signal,move} from './pilot.mjs'
const {abs,hypot}=Math
const side=k=>k==='x'?'z':'x'
function clearPlan(g){
 if(g.pull?.stage===0){g.pull=null;g.cruiseLimit=null}
}
// Retreat as a queue, not just the first vehicle in a bumper-to-bumper line.
function makeSpace(first,cars,now,player){
 let g=first
 const k=g.axis,l=side(k)
 for(let i=0;g&&i<14;i++){
 if(g===player||g.detour||g.bend||g.pull?.stage>0||g.passUntil>now||g.v>2)break
 clearPlan(g)
 g.backUntil=now+3.4;g.waitUntil=now+6
 let best=null,dist=12
 for(const o of cars){
 if(o.axis!==k||o.dir!==g.dir||abs(o.position[l]-g.position[l])>2.7)continue
 const d=(g.position[k]-o.position[k])*g.dir
 if(d>0&&d<dist){best=o;dist=d}
 }
 g=best
 }
}
export function cooperate(cars,now,player,cop,grid){
 const owners=new Map(cars.map(g=>[g.bounds,g]))
 for(const g of cars){
 const {x,z}=g.position
 if(g.idleAt==null||hypot(x-g.idleX,z-g.idleZ)>.55){
 g.idleX=x;g.idleZ=z;g.idleAt=now
 }
 }
 for(const g of cars){
 if(g.detour||g===player||g===cop||now-g.idleAt<9.9999||g.retryAt>now||g.waitUntil>now||g.passUntil>now)continue
 g.retryAt=now+1
 clearPlan(g)
 if(g.pull?.stage===1){g.pull.undo=true;continue}
 if(g.pull?.stage===3){g.pull.undo=true;continue}
 if(g.pull)continue
 const p=g.position,k=g.axis,l=side(k)
 const j=approach(p.x,p.z,-g.rotation.y)
 if(j.d>=15&&j.d<21&&signal(j.i,j.j,j.a,now)!==2)continue
 let other=null,dist=14
 for(const o of cars){
 if(o===g||abs(o.position[l]-p[l])>3.7)continue
 const d=(o.position[k]-p[k])*g.dir
 if(d>0&&d<dist){other=o;dist=d}
 }
 const hit=owners.get(g.contact)
 if(hit)other=hit
 if(g.bend&&escapeTurn(g,cars,grid,now))continue
 if(g.bend&&other&&other!==player&&other!==cop&&other.axis!==g.axis&&!other.bend){
 makeSpace(other,cars,now,player);continue
 }
 if(!other)continue
 if(other===player&&Math.abs(player.v)<.1&&Math.abs(Math.cos(other.rotation.y-g.rotation.y))>.95){
 if(dist<10)makeSpace(g,cars,now,player);else bypass(g,cars,grid);continue
 }
 if(other===player||other===cop||other.passUntil>now||other.v>1)continue
 if(other.axis===k&&other.dir!==g.dir&&hit){
 // Two compressed lanes: back one queue up and move both towards their own curb.
 g.widenUntil=other.widenUntil=now+9
 g.passUntil=now+6;makeSpace(other,cars,now,player)
 continue
 }
 if(other.axis===k&&other.dir===g.dir){
 // The head of the queue must move first. Leave a gap for its maneuver.
 if(other.bend||other.pull?.stage===1||other.backUntil>now||dist<9)makeSpace(g,cars,now,player)
 else if(now-other.idleAt>9&&!cars.some(o=>o.detour&&o.position.distanceTo(p)<30))bypass(g,cars,grid)
 continue
 }
 if(other.bend||other.pull?.stage>0){makeSpace(g,cars,now,player);continue}
 if(cars.some(o=>o.passUntil>now&&o.position.distanceTo(p)<23))continue
 g.passUntil=now+6
 makeSpace(other,cars,now,player)
 }
}

// A stopped driver is not an instruction to queue forever. Check a short
// passing corridor before committing, then keep checking every movement.
function pose(q,t){
 const u=Math.min(1,t/7,(28-t)/7),s=u*u*(3-2*u)
 const a=q.start+q.dir*t,b=q.line-q.sign*q.width*s
 const angle=q.y-Math.atan(q.width*6*u*(1-u)/7)*(t<14?1:-1)
 return q.axis==='x'?[a,b,angle]:[b,a,angle]
}
function bypass(g,cars,grid){
 const k=g.axis,l=side(k),p=g.position
 if(!grid||g.bend||g.detour||Math.abs(p[k])>280)return
 const q={axis:k,dir:g.dir,sign:k==='x'?g.dir:-g.dir,start:p[k],line:p[l],y:-g.rotation.y,t:0}
 for(const width of [2.8,-2.8,3.6,-3.6,4.6,5.6]){
 q.width=width
 let ok=true
 for(let n=1;n<=112;n++){
 const [x,z,y]=pose(q,n/4)
 if(grid.hit(footprint(x,z,y,g.bike),g.bounds)){ok=false;break}
 }
 if(!ok)continue
 if(cars.some(o=>o!==g&&o.axis===k&&o.dir!==g.dir&&Math.abs(o.position[l]-q.line+q.sign*width)<3.5&&
 (o.position[k]-q.start)*q.dir>0&&(o.position[k]-q.start)*q.dir<32+8*Math.abs(o.v)))continue
 g.detour=q;return
 }
}
export function passStep(g,dt){
 const q=g.detour
 if(q.points){
 q.t=Math.min(q.length,q.t+dt*3)
 const n=q.t/q.length*(q.points.length-1),i=Math.min(q.points.length-2,Math.floor(n)),u=n-i
 const a=q.points[i],b=q.points[i+1]
 g.position.set(a.x+(b.x-a.x)*u,0,a.z+(b.z-a.z)*u)
 g.rotation.y=-(a.y+(b.y-a.y)*u);g.v=3
 if(q.t===q.length){
 g.axis=abs(Math.sin(b.y))>.5?'x':'z'
 g.dir=Math.round(g.axis==='x'?Math.sin(b.y):-Math.cos(b.y))
 g.detour=null
 }
 return
 }
 q.t=Math.min(28,q.t+dt*3.5)
 const [x,z,y]=pose(q,q.t)
 g.position.set(x,0,z);g.rotation.y=-y;g.v=3.5
 if(q.t===28)g.detour=null
}

// Sample both sides of the intended turn. End on the original outgoing
// lane, not the incoming heading, and admit only a swept, free corridor.
function escapeTurn(g,cars,grid,now){
 if(!grid||!g.bend?.arc||cars.some(o=>o!==g&&o.detour&&o.position.distanceTo(g.position)<24))return false
 for(const lateral of [1.4,-1.4,2.4,-2.4,3.8,-3.8,5,-5]){
 const state={...g.bend,arc:{...g.bend.arc}},points=[]
 const length=Math.max(10,state.arc.r*Math.PI/2-state.arc.s+7)
 const count=Math.ceil(length/.18)
 let ok=true
 for(let n=0;n<=count;n++){
 if(n)move(state,length/count,3)
 const t=n/count,s=Math.sin(Math.PI*t),off=lateral*s*s
 const x=state.x+Math.cos(state.y)*off,z=state.z+Math.sin(state.y)*off
 const y=state.y+Math.atan(lateral*Math.PI*Math.sin(2*Math.PI*t)/length)
 if(grid.hit(footprint(x,z,y,g.bike),g.bounds)){ok=false;break}
 points.push({x,z,y})
 }
 if(ok){
 g.detour={points,t:0,length};g.bend=null;g.passUntil=now+length/3
 return true
 }
 }
 return false
}
