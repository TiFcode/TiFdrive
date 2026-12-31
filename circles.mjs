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
 if(!lane){const q=crossingAt(x,z);if(q)return q.point}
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

// A logical 24 m crossing connects the two diagonal sidewalk corners.
// Follow the curb, cross in a straight line, then follow the opposite curb.
export function crossingAt(x,z){
 const n=junction(Math.round(x/160)*160,Math.round(z/160)*160)
 if(!n)return
 const dx=x-n.x,dz=z-n.z
 if(Math.abs(Math.max(abs(dx),abs(dz))-12)>1e-5)return
 const horizontal=abs(dz)>=abs(dx),side=Math.sign(horizontal?dz:dx)
 const R=n.r+11,h=n.r+16,edge=Math.hypot(h,12)
 const angle=Math.atan2(12,h),arc=(Math.PI/4-angle)*R,total=12+edge-R+arc
 const u=horizontal?dx:dz,t=abs(u)*total/12
 let a=t,b=h
 if(t>12){
 const r=Math.max(R,edge-(t-12)),phi=angle+Math.max(0,t-12-edge+R)/R
 a=r*Math.sin(phi);b=r*Math.cos(phi)
 }
 a*=Math.sign(u);b*=side
 return {point:[n.x+(horizontal?a:b),n.z+(horizontal?b:a)],horizontal,side,n,h,t,total}
}
export function onZebra(x,z){
 const n=nearCircle(x,z,21)
 if(!n)return false
 const a=abs(x-n.x),b=abs(z-n.z)
 return Math.min(a,b)<11&&abs(Math.max(a,b)-n.r-16)<4.8
}
