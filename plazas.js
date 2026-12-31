import * as T from 'three'
export const titles=[]
for(const motif of ['Spirala','Poarta','Coloana','Orbita','Floarea','Coroana','Fântâna'])
for(const theme of ['Zorilor','Mării','Lunii','Soarelui','Pădurii','Nopții'])titles.push(motif+' '+theme)
export function sculpture(root,k){
 const family=Math.floor(k/6),v=k%6,n=3+v
 const enamel=new T.MeshStandardMaterial({color:[0xcf5122,0x148db1,0xabbccc,0xffb813,0x329976,0x624fbc][v],metalness:.48,roughness:.27})
 const stone=new T.MeshStandardMaterial({color:0xf6e3c2})
 function add(geo,y,mat=enamel){
 const o=new T.Mesh(geo,mat);o.position.y=y;root.add(o);return o
 }
 add(new T.CylinderGeometry(11,13,1.8,48),1,stone)
 const hoop=new T.TorusGeometry(8,.73,8,48)
 const block=new T.BoxGeometry(1,1,1)
 if(family===0||family===6){
 for(let j=0;j<(family? n:2);j++){
 const pts=[]
 for(let i=0;i<=40;i++){
 const u=i/40,a=2*Math.PI*(family?j/n:j/2+u*(1+v*.27))
 const r=family?10*u:6-2*u
 pts.push(new T.Vector3(r*Math.cos(a),2+(family?4*u*(1-u)*(13+v):u*(22+v*5)),r*Math.sin(a)))
 }
 add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,.94,8),0,j%2?stone:enamel)
 }
 }else if(family===1){
 for(let i=0;i<n;i++){
 const z=(i-(n-1)/2)*2.5,h=14+i*2
 for(let side of [-1,1]){
 const o=add(block,h/2+2,i%2?stone:enamel);o.position.set(side*6,h/2+2,z);o.scale.set(1.7,h,1.5)
 }
 const lintel=add(block,h+2);lintel.position.z=z;lintel.scale.set(14,2,1.5)
 }
 }else if(family===2){
 for(let i=0;i<n*3;i++){
 const o=add(new T.OctahedronGeometry(1),4+i*4,i%2?stone:enamel);o.scale.set(5,2.7,5);o.rotation.y=i*.44
 }
 }else{
 add(new T.CylinderGeometry(.8,2,14,16),8,stone)
 for(let i=0;i<n;i++){
 const a=i*2*Math.PI/n,o=add(hoop,family===5?9:15)
 o.rotation.order='YXZ';o.rotation.y=a;o.rotation.x=family===3?i*.42:family===4?.72:-.3
 if(family!==3){o.position.x=6*Math.sin(a);o.position.z=6*Math.cos(a);o.scale.set(.36,1,.6)}
 }
 add(new T.IcosahedronGeometry(2+v*.3,2),family===5?19:15,stone)
 }
}
