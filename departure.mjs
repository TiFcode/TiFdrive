import {footprint} from './collision.mjs'
// Search complete reverse/forward paths, not just the destination on the lane.
export function departure(g,grid){
 const {k,side,dir,sign,road}=g.pull
 const base=k==='x'?dir*Math.PI/2:dir<0?0:Math.PI
 const start=g.position[k]*dir,depth=(g.position[side]-road)*sign
 const angle=Math.atan2(Math.sin(-g.rotation.y-base),Math.cos(-g.rotation.y-base))
 for(let i=0;i<=24;i++)for(const run of [10,8,6,5]){
 const back=i*.25,n=Math.ceil(back*12),steps=run*12,path=[]
 for(let j=-n;j<=steps;j++){
 const u=Math.max(j/steps,0),b=j<0?1+j/n:1
 const along=start-back*b+run*u
 const lateral=depth+(4-depth)*u*u*(3-2*u)
 const a=k==='x'?along*dir:road+sign*lateral,z=k==='z'?along*dir:road+sign*lateral
 const y=base+angle*(n?1-b:1-u)-Math.atan(3.6*u*u*(1-u))
 if(grid.hit(footprint(a,z,y),g.bounds))break
 path.push({a,z,y,reverse:j<0})
 if(j===steps)return path
 }
 }
}
