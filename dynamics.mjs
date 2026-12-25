const {abs,sign,min,max,sin,cos,tan,atan,exp,round}=Math
export const clamp=(n,l,h)=>max(l,min(h,n))
export const ease=(a,b,k,t)=>b+(a-b)*exp(-k*t)
export function state(){return {steer:0,acc:0,rate:0,roll:0,pitch:0,y:0,vy:0,slip:0}}
export function drive(s,v,t,gas,brake,reverse,turn,chill){
 const speed=abs(v),mass=1750,drag=(.245*speed*speed+170)/mass
 let target=gas?min(chill?2:5.96,(chill?64000:201000)/mass/max(speed,1))-drag:reverse?-2.8:0
 if(brake) target=-sign(v)*8.8
 if(!gas&&!reverse&&!brake)s.acc=0
 if(brake&&s.acc*v>0)s.acc=0
 s.acc=ease(s.acc,target,brake?10:chill?2.6:7,t)
 const lock=min(.54,atan(2.875*8.6/max(1,speed*speed)))
 s.steer=ease(s.steer,turn*lock,turn?6.6:10,t)
 const grip=Math.sqrt(max(.12,1-(s.acc/9.6)**2))
 const lim=8.8*grip/max(speed,1)
 s.rate=ease(s.rate,clamp(v*tan(s.steer)/2.875,-lim,lim),11,t)
 s.slip=atan(.49*tan(s.steer))
 let next=clamp(v+t*s.acc,-7,201/3.6)
 if(brake&&v*next<=0){s.acc=0;return 0}
 return next
}
export function relief(x,z){
 let h=.009*sin(x*1.72+z*1.26)+.005*cos(x*3.1-z*3.16)+.014*sin(x*.34+z*.44)
 for(let [a,b] of [[x,z],[z,x]]){
 let p=a-round(a/160)*160,q=b-round(b/160)*160
 if(abs(p)<9){
 h-=.043*max(0,1-((abs(p)-3.2)**2+(q-24)**2)/.39)
 h-=.064*max(0,1-((abs(p)-4.8)**2/1.1+(q+29)**2/.55))
 }}
 return h
}
export function suspension(s,x,z,yaw,v,t){
 const wheel=(a,b)=>relief(x+a*cos(yaw)+b*sin(yaw),z+a*sin(yaw)-b*cos(yaw))
 const fl=wheel(-.8,1.44),fr=wheel(.8,1.44),rl=wheel(-.8,-1.44),rr=wheel(.8,-1.44)
 const y=(fl+fr+rl+rr)*.25
 s.vy+=((y-s.y)*235-19*s.vy)*t;s.y+=s.vy*t
 s.roll=ease(s.roll,(fr+rr-fl-rl)/3.2+.006*v*s.rate,8,t)
 s.pitch=ease(s.pitch,(fl+fr-rl-rr)/5.76+.006*s.acc,8,t)
}
