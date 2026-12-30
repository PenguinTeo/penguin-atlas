// A small tileable volume of fibres with mip levels. Mapping in the bind
// pose keeps fine structure on each moving wing, independent of the camera.
// Feather cards and the response of eyes and bills are part of the GLB.
import {Data3DTexture,RedFormat,LinearMipmapLinearFilter,LinearFilter,RepeatWrapping,Matrix4,Vector3} from 'three';
import profiles from './plumage.json';
let volume;
function texture(){
 if(volume)return volume;
 const side=64,bytes=new Uint8Array(side**3);
 let h=27534;
 for(let i=0;i<bytes.length;i++){
    h=Math.imul(h,1664525)+1013904223|0;
    bytes[i]=(h>>>24);
 }
 volume=new Data3DTexture(bytes,side,side,side);
 volume.format=RedFormat;volume.unpackAlignment=1;
 volume.wrapS=volume.wrapT=volume.wrapR=RepeatWrapping;
 volume.magFilter=LinearFilter;
 volume.minFilter=LinearMipmapLinearFilter;volume.generateMipmaps=true;volume.needsUpdate=true;
 return volume;
}
export function finePlumage(mesh,id,cm) {
 const m=mesh.material,c=profiles[id];
 if(!c||!mesh.skeleton)return;
 const rest=new Matrix4().makeScale(100/cm,100/cm,100/cm).multiply(mesh.skeleton.boneInverses[0]);
 const centre=new Vector3().fromArray(c.eyes[0]).lerp(new Vector3().fromArray(c.eyes[1]),.5);
 const forward=new Vector3().fromArray(c.tip).sub(centre).normalize();
 const across=new Vector3().fromArray(c.eyes[1]).sub(new Vector3().fromArray(c.eyes[0])).normalize();
 const top=new Vector3().crossVectors(forward,across).normalize();
 const frame=new Matrix4().makeBasis(across,top,forward).transpose();
 m.customProgramCacheKey=()=> 'plumage-v4';
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{
    coverNoise:{value:texture()},coverRest:{value:rest},coverHead:{value:centre},coverFrame:{value:frame},
    pupilA:{value:new Vector3().fromArray(c.eyes[0])},pupilB:{value:new Vector3().fromArray(c.eyes[1])},
    pupilR:{value:c.eyeRadius},cornea:{value:id==='macaroni'?1:2}
  });
  shader.vertexShader=`uniform mat4 coverRest;
  varying vec3 coverP;
  varying vec3 coverX;
  varying vec3 coverY;
  `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   coverP=(coverRest*vec4(position,1.)).xyz;
   mat3 mv=mat3(modelViewMatrix);
   coverX=normalize(vec3(mv[0].x,mv[1].x,mv[2].x));
   coverY=normalize(vec3(mv[0].y,mv[1].y,mv[2].y));`);
  shader.fragmentShader=`
  uniform highp sampler3D coverNoise;
  uniform vec3 coverHead;
  uniform mat4 coverFrame;
  uniform vec3 pupilA,pupilB;
  uniform float pupilR,cornea;
  varying vec3 coverP,coverX,coverY;
  float combed(vec3 p){
    float seed=texture(coverNoise,p*1.39).r-.5;
    p.xy+=.00235*vec2(sin(dot(p,vec3(62.,-21.,47.))),sin(dot(p,vec3(13.,37.,-78.))))+.0019*seed;
    vec3 s=p*vec3(5.55,5.55,.80);
    float a=texture(coverNoise,s).r-.5;
    float b=texture(coverNoise,s*1.86+vec3(.32,.39,.63)).r-.5;
    float c=texture(coverNoise,s*.506).r-.5;
    return (a*.85+b*.73+c*.4+seed*.1);
  }
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 p=coverP;
    vec3 hp=(coverFrame*vec4(p-coverHead,0.)).xyz;
    float face=1.-smoothstep(.093,.236,length(hp));
    vec3 body=vec3(p.x-.05*p.y,p.z-.10*p.y,p.y);
    float grains=mix(combed(body),combed(hp*1.72),face);
    float fur=1.;
    #ifdef USE_ROUGHNESSMAP
      fur=smoothstep(.66,.835,roughnessFactor);
    #endif
    float dark=1.-smoothstep(.03,.38,dot(diffuseColor.rgb,vec3(.24,.64,.12)));
    float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.35);
    vec3 satin=(.35+.65*dark)*vec3(.028,.038,.047)*rim;
    vec3 glints=vec3(.018,.021,.024)*max(0.,grains+.085)*dark;
    vec3 pale=outgoingLight*(1.-dark)*.11;
    outgoingLight=max(vec3(0.),outgoingLight+fur*((satin+outgoingLight)*grains*(.34+.445*dark)+satin+glints+pale));
    // Small sky reflection in the iris. No changes to the eye shape or
    // to eyes hidden by the long crests. Coordinates follow the camera.
    #ifdef USE_ROUGHNESSMAP
     vec3 leftIris=p-pupilA,rightIris=p-pupilB;
     vec3 nearIris=(cornea>1.5&&dot(leftIris,leftIris)>dot(rightIris,rightIris))?rightIris:leftIris;
     if(dot(nearIris,nearIris)<pupilR*pupilR*.905){
       vec2 f=vec2(dot(coverX,nearIris),dot(coverY,nearIris))/pupilR;
       vec2 sky=f-vec2(-.26,.25);
       float glint=.37*exp(-dot(sky,sky)*66.)+.050*exp(-dot(sky,sky)*7.);
       outgoingLight+=vec3(.80,.93,1.)*glint*(1.-smoothstep(.54,.86,length(nearIris)/pupilR));
     }
    #endif
    #include <opaque_fragment>`);
 };
}
