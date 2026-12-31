import {nodes,junction} from './circles.mjs'
import {warp} from './pilot.mjs'
const points=[],anchors=new Map()
function point(x,z){
 const key=Math.round(x*100)+':'+Math.round(z*100)
 if(!anchors.has(key)){
 const [u,w]=warp(x,z),p={u,w,edges:[]}
 points.push(p);anchors.set(key,p)
 }
 return anchors.get(key)
}
function chain(count,at,both){
 let last
 for(let i=0;i<=count;i++){
 const p=point(...at(i/count))
 if(last){last.edges.push(p);if(both)p.edges.push(last)}
 last=p
 }
}
for(const {x,z,r} of nodes)chain(4*Math.ceil(r/3),t=>[x+r*Math.cos(t*2*Math.PI),z-r*Math.sin(t*2*Math.PI)],false)
for(let x=-800;x<=800;x+=160)for(let z=-800;z<=800;z+=160)
for(const [a,b] of [[1,0],[0,1]]){
 if(x+a*160>800||z+b*160>800)continue
 const start=junction(x,z)?.r||0,end=160-(junction(x+a*160,z+b*160)?.r||0)
 chain(Math.ceil((end-start)/4),t=>[x+a*(start+t*(end-start)),z+b*(start+t*(end-start))],true)
}
const dist=(a,b)=>Math.hypot(a.u-b.u,a.w-b.w)
function nearest(u,w){
 const q={u,w}
 return points.reduce((a,b)=>dist(a,q)<dist(b,q)?a:b)
}
export const span=2*Math.max(...points.map(p=>Math.max(Math.abs(p.u),Math.abs(p.w))))+40
export function gps(){
 let goal,start,path=[]
 return {
 select(u,w){goal=nearest(u,w);start=null},
 clear(){goal=null},
 draw(m,u,w){
 if(!goal)return
 const here=nearest(u,w)
 if(dist(here,goal)<8){goal=null;return}
 if(start!==here){
 start=here
 const cost=new Map([[start,0]]),prev=new Map(),queue=new Set([start])
 while(queue.size){
 let p
 for(const q of queue)if(!p||cost.get(q)<cost.get(p))p=q
 if(p===goal)break
 queue.delete(p)
 for(const q of p.edges){
 const d=cost.get(p)+dist(p,q)
 if(d<(cost.get(q)??Infinity)){cost.set(q,d);prev.set(q,p);queue.add(q)}
 }
 }
 path=[]
 for(let p=goal;p;p=prev.get(p))path.push(p)
 }
 m.save();m.lineCap=m.lineJoin='round';m.beginPath()
 for(const p of path)m.lineTo(p.u,p.w)
 m.globalAlpha=.75;m.strokeStyle='#ffde35';m.lineWidth=15;m.stroke()
 m.globalAlpha=1;m.beginPath();m.arc(goal.u,goal.w,13,0,Math.PI*2);m.fillStyle='#ffb200';m.fill();m.lineWidth=4;m.strokeStyle='white';m.stroke();m.restore()
 }
 }
}

// Shortest road corridor to the city perimeter; use the reverse for approach.
export function airCorridor(u,w){
 const start=nearest(u,w),seen=new Map([[start,null]]),queue=[start]
 let end=start
 for(const p of queue){
 end=p
 if(Math.max(Math.abs(p.u),Math.abs(p.w))>=800)break
 for(const q of p.edges)if(!seen.has(q)){queue.push(q);seen.set(q,p)}
 }
 const path=[]
 for(let p=end;p;p=seen.get(p))path.push({u:p.u,w:p.w})
 path.reverse()
 path.unshift({u,w})
 const last=path[path.length-1]
 path.push({u:last.u+(Math.abs(last.u)>=800?Math.sign(last.u)*16:0),w:last.w+(Math.abs(last.w)>=800?Math.sign(last.w)*16:0)})
 let total=0
 path.forEach((p,i)=>{if(i)total+=dist(path[i-1],p);p.s=total})
 return {total,at(s){
 const i=path.findIndex(p=>p.s>=s)
 if(i<=0)return i===0?path[0]:path[path.length-1]
 const a=path[i-1],b=path[i],k=(s-a.s)/(b.s-a.s)
 return {u:a.u+(b.u-a.u)*k,w:a.w+(b.w-a.w)*k}
 }}
}
