import {nodes,route,sample,road} from './ring.mjs'
let total=0,bad=0
for(const a of nodes)for(const b of a.arms)for(const c of [-1,1]){
 const q=route(a,b.to.i,c)
 for(let s=0;s<q.total;s+=.2){
 const {x,z}=sample(q,s);total++
 if(!road(x,z)){if(!bad)console.log(a.i,b.to.i,c,x,z);bad++}
 }
}
console.log({total,bad});if(bad)process.exit(1)
