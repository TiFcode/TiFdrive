const {abs,hypot}=Math
export const nodes=[[0,-160],[160,-160],[160,0],[160,160],[0,160],[-160,160],[-160,0],[-160,-160]].map(([x,z],i)=>({x,z,i,r:[31,96,28,47,28,36,41,28][i],arms:[]}))
export const junction=(x,z)=>nodes.find(n=>n.x===x&&n.z===z)
export const nearCircle=(x,z,pad=0)=>nodes.find(n=>abs(x-n.x)<n.r+pad&&abs(z-n.z)<n.r+pad&&hypot(x-n.x,z-n.z)<n.r+pad)
// Wrap each sidewalk around the island instead of crossing its carriageway.
export function footPoint(x,z,lane=0){
 const n=nearCircle(x,z,11+lane)
 if(!n)return [x,z]
 const dx=x-n.x,dz=z-n.z,k=(n.r+11+lane)/Math.max(.01,hypot(dx,dz))
 return [n.x+dx*k,n.z+dz*k]
}
