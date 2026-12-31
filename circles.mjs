const {abs,hypot}=Math
export const nodes=[[0,-160],[160,-160],[160,0],[160,160],[0,160],[-160,160],[-160,0],[-160,-160]].map(([x,z],i)=>({x,z,i,r:[31,96,28,47,28,36,41,28][i],arms:[]}))
const at=new Map(),local=new Map()
export const junction=(x,z)=>at.get(x*4096+z)
export function nearCircle(x,z,pad=0){
 const list=pad>60?nodes:local.get(Math.round(x/160)*4096+Math.round(z/160))
 if(list)for(const n of list){
 const dx=x-n.x,dz=z-n.z,r=n.r+pad
 if(r>0&&dx*dx+dz*dz<r*r)return n
 }
}
// Wrap each sidewalk around the island instead of crossing its carriageway.
export function footPoint(x,z,lane=0){
 const n=nearCircle(x,z,11+lane)
 if(!n)return [x,z]
 const dx=x-n.x,dz=z-n.z,k=(n.r+11+lane)/Math.max(.01,hypot(dx,dz))
 return [n.x+dx*k,n.z+dz*k]
}
// Alternate plazas with conventional intersections in the outer districts.
const outer=[]
for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
 if(Math.max(abs(a),abs(b))<=1)continue
 outer.push({x:a*160,z:b*160,rank:((a+b)&1)*101+((a+5)*47+(b+5)*31)%97})
}
for(const {x,z} of outer.sort((a,b)=>a.rank-b.rank).slice(0,42)){
 const i=nodes.length
 nodes.push({x,z,i,r:28+i*7%11,arms:[]})
}

for(const n of nodes){
 at.set(n.x*4096+n.z,n)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 const k=(n.x/160+i)*4096+n.z/160+j
 if(!local.has(k))local.set(k,[])
 local.get(k).push(n)
 }
}
