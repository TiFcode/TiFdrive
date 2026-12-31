export function accelerate(speed,gas,brake,dt){
 return Math.max(0,Math.min(4.5,speed+dt*(brake?-4.6:gas?2.3:0)))
}
const nearest=t=>Math.round(t/160)*160
export function segment(x,z,yaw,side=0){
 const y=yaw+side*Math.PI/2,a=Math.round(Math.sin(y)),b=-Math.round(Math.cos(y)),s=x*a+z*b
 const end=Math.min(...[-12,12].map(offset=>Math.floor((s-offset+.001)/160+1)*160+offset))
 if(end>788)return null
 const d=end-s,u=x+a*d,w=z+b*d
 return {y,a,b,d,u,w,cross:Math.abs(nearest(x)-x)<13&&Math.abs(nearest(z)-z)<13&&d<25&&Math.abs((s+end)/2-nearest((s+end)/2))<12,i:nearest((u+x)/2),j:nearest((w+z)/2)}
}
