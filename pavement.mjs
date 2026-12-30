export function patrol(b,px,pz,dt){
 const n=((b.s%544)+544)%544,k=Math.floor(n/136),q=n%136-68
 const dx=[q,68,-q,-68][k],dz=[-68,q,68,-q][k]
 // Continuous nested circuits: no lane swaps or teleporting at a corner.
 const distance=Math.hypot(b.cx+dx-px,b.cz+dz-pz)
 const target=Math.min(1,Math.max(0,(11-distance)/6))
 b.yielding=(b.yielding??target)+(target-(b.yielding??target))*(1-Math.exp(-4*dt))
 const lane=b.pair!=null?5.25:b.vel>0?1.72+.65*b.yielding:3.52+.44*b.yielding
 const f=(68-lane)/68
 return [b.cx+dx*f,b.cz+dz*f,Math.PI/2*(k+1)+(b.vel<0?Math.PI:0)]
}
