import {doors,robotBox,runPath} from './transfer.js'
const {hypot,abs,min,max,atan2,sin,PI}=Math
const entrances=[0,1,3,3,1,3,1,3,0,0]
export function pursuit(){
 const runners=new Map()
 let cursor=0
 function invite(b,slot){
 if(runners.has(b)||b.passenger)return
 const [a,c,r]=b.last
 runners.set(b,{a,c,r,b,slot,door:entrances[slot]??(slot%2?3:1),retry:0,stall:0})
 }
 function update(dt,sim,car,grid,board){
 if(!runners.size||dt<=0)return
 // One expensive detour search per frame. Everyone still advances every frame.
 const batch=[...runners.values()],priority=batch[cursor++%batch.length]
 const speed=abs(car.v)
 const occupied=new Set()
 for(const g of batch){
 const goal=doors(car,()=>true,g.door)[0]
 if(!goal)continue
 const distance=hypot(goal.x-g.a,goal.z-g.c)
 if(g.boarding!=null){
 g.a=goal.x;g.c=goal.z
 g.k=min(1,(sim-g.boarding)/.65)
 if(g.k>=1){board(g.b,g.slot);runners.delete(g.b)}
 else occupied.add(g.door)
 continue
 }
 if(distance<.48&&!occupied.has(g.door)&&!batch.some(o=>o.door===g.door&&o.boarding!=null)){
 g.boarding=sim;occupied.add(g.door);continue
 }
 if(distance<1.1&&occupied.has(g.door))continue
 if(g.target&&hypot(goal.x-g.target.x,goal.z-g.target.z)>1.35)g.path=null
 const pace=max(5.2,speed+3.8,min(24,distance*.68))
 let budget=dt*pace
 while(budget>.0001){
 const dest=g.path?.[0]||goal
 const dx=dest.x-g.a,dz=dest.z-g.c,len=hypot(dx,dz)
 if(len<.01){if(g.path?.length){g.path.shift();continue}break}
 const step=min(.24,budget,len),a=g.a+dx*step/len,c=g.c+dz*step/len
 if(!g.jump&&grid.hit(robotBox(a,c))){
 g.stall+=dt
 if(g.stall>.48){
 g.jump=sim;g.path=null;g.stall=0
 }else if(g===priority&&sim>=g.retry){
 g.retry=sim+.3;g.target=goal
 g.path=runPath(grid,null,car,{x:g.a,z:g.c},null,[goal],true)?.slice(1)
 }
 break
 }
 g.r=atan2(dx,-dz);g.a=a;g.c=c;budget-=step
 if(step===len&&g.path?.length)g.path.shift()
 }
 if(g.jump!=null){
 const t=min(1,(sim-g.jump)/.85)
 g.lift=2.3*sin(PI*t)
 if(t>=1){g.jump=null;g.lift=0}
 }
 }
 }
 return {runners,invite,update}
}
