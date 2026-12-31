import * as T from 'three'
import paving from './surfaces/concrete_pavement_02Diffuse.jpg'
import pavingN from './surfaces/concrete_pavement_02nor_gl.jpg'
import lawn from './surfaces/grass_groundDiffuse.jpg'
import lawnN from './surfaces/grass_groundnor_gl.jpg'
import road from './surfaces/asphalt_diff.jpg'
import roadN from './surfaces/asphalt_nor_gl.jpg'
import rough from './surfaces/asphalt_rough.jpg'
function load(url,color=false){
 const t=new T.TextureLoader().load(url)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 if(color)t.colorSpace=T.SRGBColorSpace
 return t
}
function ground(diff,normal,color,size){
 const mat=new T.MeshStandardMaterial({map:load(diff,true),normalMap:load(normal),normalScale:new T.Vector2(.62,.62),color,roughness:.92})
 // Use world metres rather than individual box UVs, including across chunk seams.
 mat.customProgramCacheKey=()=> 'ground'+size
 mat.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vec4 surfacePoint=vec4(position,1.);
 #ifdef USE_INSTANCING
 surfacePoint=instanceMatrix*surfacePoint;
 #endif
 vec2 meters=(modelMatrix*surfacePoint).xz/${size.toFixed(2)};
 vMapUv=meters;vNormalMapUv=meters;
 #ifdef USE_ROUGHNESSMAP
 vRoughnessMapUv=meters;
 #endif`)
 }
 return mat
}
export const path=ground(paving,pavingN,0xfff9f0,3.8)
export const grass=ground(lawn,lawnN,0xaffc85,5.6)
export const asphaltMaterial=ground(road,roadN,0xffffff,1800/298)
asphaltMaterial.roughnessMap=load(rough)
