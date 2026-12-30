import {projection} from './contact.js';
import {finePlumage} from './undercoat.js';
import {
  AnimationMixer, Box3, DirectionalLight, HemisphereLight, Group, Matrix4,
  CustomBlending, OneFactor, ZeroFactor, OneMinusSrcAlphaFactor,
  OrthographicCamera, Scene, WebGLRenderer, SRGBColorSpace, Vector3, Euler, Color
} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
import {binary, exportModel} from './binary.js';

export {exportModel};
const settings=ATLAS_CAMERAS;
const rad=d=>d*Math.PI/180;
export const speciesIds=Object.keys(settings);
export const defaultYaw=id=>rad(settings[id]?.[0]||0);
export const sideYaw=id=>rad(settings[id]?.[3]||90);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

function release(obj){
  const textures=new Set(),materials=new Set();
  obj.traverse(child=>{
    if(!child.isMesh)return;
    child.geometry.dispose();child.skeleton?.dispose();
    materials.add(child.material);
  });
  for(const m of materials){
    for(const t of Object.values(m))if(t?.isTexture)textures.add(t);
    m.dispose();
  }
  for(const t of textures){t.dispose();t.source.data?.close?.()}
  obj.removeFromParent();
}

function frame(box,yaw,pitch){
 const c=box.getCenter(new Vector3()),size=box.getSize(new Vector3());
 // Keep the point of interest fixed while rotating in a close-up.
 const matrix=new Matrix4().makeRotationFromEuler(new Euler(pitch,yaw,0,'XYZ'));
 const centre=c.clone().applyMatrix4(matrix.invert());
 return {yaw,pitch,x:-c.x,y:-c.y,width:size.x,height:size.y,ax:centre.x,ay:centre.y,az:centre.z};
}

// Measure the rig in its rest pose; quantised glTF positions alone do
// not include the scale and offset stored in inverse bind matrices.
function measure(id,rig,mixer){
 const [,degrees,crop]=settings[id],yaw=rad(degrees),pitch=.035;
 const side=new Matrix4().makeRotationFromEuler(new Euler(pitch,yaw,0,'XYZ'));
 const top=new Matrix4().makeRotationFromEuler(new Euler(1.32,.10,0,'XYZ'));
 const head=new Box3(),above=new Box3(),full=new Box3();
 const p=new Vector3(),q=new Vector3();
 let radius=0,openRadius=0;
 const contacts=[];
 const outline=new Float32Array(96);
 function support(x,z){
   const sector=Math.floor((Math.atan2(z,x)+Math.PI)*48/Math.PI)%48;
   if(outline[sector*2]**2+outline[sector*2+1]**2<x*x+z*z){
     outline[sector*2]=x;outline[sector*2+1]=z;
   }
 }
 rig.updateMatrixWorld(true);
 rig.traverse(n=>{
   if(!n.isMesh)return;
   n.frustumCulled=false;
   if(n.material.alphaTest>.1)return; // Keep pose framing stable as feather density changes.
   const weights=n.geometry.getAttribute('skinWeight'),joints=n.geometry.getAttribute('skinIndex');
   for(let i=0;i<n.geometry.attributes.position.count;i++){
     n.getVertexPosition(i,p).applyMatrix4(n.matrixWorld);
     if(p.y<-.93)contacts.push([p.x,p.y,p.z]);
     full.expandByPoint(p);above.expandByPoint(q.copy(p).applyMatrix4(top));
     radius=Math.max(radius,Math.hypot(p.x,p.z));support(p.x,p.z);
     // Raised flippers must not enlarge the head view.
     if(p.y>crop*2-1&&(!weights||((joints.getX(i)===0?weights.getX(i):0)+(joints.getY(i)===0?weights.getY(i):0)>.85))){
        head.expandByPoint(q.copy(p).applyMatrix4(side));
     }
   }
 });
 if(head.isEmpty())head.copy(full);
 // The toe/tail contact patch needs to follow the orbit, including birds
 // standing on one foot. Exclude lifted toes and the long back feathers.
 let count=0,cx=0,cz=0;
 for(const [x,y,z] of contacts)if(y<full.min.y+.03&&z>-.36){cx+=x;cz+=z;count++}
 const ground=[cx/(count||1),full.min.y,cz/(count||1)];
 mixer.setTime(.85);rig.updateMatrixWorld(true);
 rig.traverse(n=>{
  if(!n.isMesh||n.material.alphaTest>.1)return;
  for(let i=0;i<n.geometry.attributes.position.count;i++){
    n.getVertexPosition(i,p).applyMatrix4(n.matrixWorld);
    openRadius=Math.max(openRadius,Math.hypot(p.x,p.z));
  }
 });
 mixer.setTime(0);rig.updateMatrixWorld(true);
 return {outline:Array.from(outline),head:frame(head,yaw,pitch),above:frame(above,.10,1.32),crown:full.max.y,sole:full.min.y,radius,openRadius,ground};
}

export function makeStage(canvas,{pixelRatio=1,preserve=false}={}){
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:preserve});
 renderer.setPixelRatio(pixelRatio);renderer.setClearColor(0,0);renderer.outputColorSpace=SRGBColorSpace;
 const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,.01,40);
 camera.position.z=6;
 // Broad polar sky and ground bounce. Separate the navy dorsal plumage
 // from the background without clipping the white breast.
 scene.add(new HemisphereLight(0xe4f4ff,0xb7c4c9,1.28));
 const coolTone=new Color(),lights=[];
 const light=(col,power,x,y,z)=>{
   const l=new DirectionalLight(col,power);
   l.position.set(x,y,z);scene.add(l);lights.push([l,col,power]);
 };
 light(0xfff1da,2.04,-3.8,5.1,5.7);
 light(0xc3e2ff,.72,3.1,1.1,3.7);
 light(0xffda9e,3.02,3.4,3.9,-4.2);
 light(0xb0d8ff,1.72,-3.5,1,-4.1);
 const orbit=new Group();scene.add(orbit);
 let shadow,detail,aspect=1,bird,mixer,bounds,aperture=-1,version=0,pending;
 function clear(){
   if(bird){
    mixer?.stopAllAction();mixer?.uncacheRoot(bird);release(bird);
    bird=mixer=bounds=detail=undefined;aperture=-1;
   }
 }
 function cancel(){
   version++;pending?.abort();pending=null;clear();renderer.clear();
 }
 async function use(id) {
   cancel();const ticket=version;pending=new AbortController();
   const bytes=await binary(id,pending.signal);
   const gltf=await loader.parseAsync(bytes,'');
   if(ticket!==version){release(gltf.scene);throw new DOMException('Stale model','AbortError')}
   pending=null;
   const obj=gltf.scene,meta=gltf.parser.json.extras;
   if(!meta?.referenceCm||!gltf.animations.length){release(obj);throw Error('Missing rig or reference')}
   obj.scale.setScalar(200/meta.referenceCm);obj.position.y=-1;
   mixer=new AnimationMixer(obj);mixer.clipAction(gltf.animations[0]).play();mixer.setTime(0);
   obj.traverse(n=>{
    if(!n.isMesh)return;
    if(!BARE_PBR)finePlumage(n,id,meta.referenceCm);
    if(!BARE_PBR&&n.material.alphaTest>.1){
      detail=n;
      // The mask chooses multisample coverage. Preserve the opacity of
      // the underlying bird so a pale page cannot shine through its coat.
      const m=n.material;
      if(renderer.getContext().getContextAttributes().antialias===true){
        m.alphaToCoverage=true;
        m.blending=CustomBlending;
        m.blendSrc=OneFactor;m.blendDst=ZeroFactor;
        m.blendSrcAlpha=OneFactor;m.blendDstAlpha=OneMinusSrcAlphaFactor;
      }
    }
    for(const t of [n.material.map,n.material.normalMap])if(t)t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   });
   bounds=measure(id,obj,mixer);
   bird=obj;orbit.add(bird);
   return bounds;
 }
 function resize(w,h){
   w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));
   aspect=w/h;renderer.setSize(w,h,false);
 }
 function draw({yaw=0,pitch=0,zoom=1,open=0,x=0,y=0,ax=0,ay=0,az=0,span=0,base=0,sun=false,roll=0,frost=0,group=false}={}){
   if(!bird)return;
   let half=1.136/zoom;
   if(span){
     half=(bounds.crown-bounds.sole)/(2*span);
     if(!sun)pitch=0;
     y=-bounds.sole-2*base*half;
     if(pitch&&sun){
       const [gx,gy,gz]=bounds.ground;
       const projected=gz*Math.cos(yaw)-gx*Math.sin(yaw);
       y+=gy*(1-Math.cos(pitch))+projected*Math.sin(pitch)+.15*Math.abs(Math.sin(pitch));
     }
   }
   const cool=[0xeaf3ff,0xc3e2ff,0xd6e7ff,0xd9efff];
   for(const [i,[l,col,power]] of lights.entries()){
     l.color.set(col);
     l.intensity=power;
     if(frost){l.color.lerp(coolTone.set(cool[i]),frost);if(i===2)l.intensity*=1-.42*frost}
     if(group){
       l.intensity=power*[.85,1.15,1.55,1.18][i];
       if(i===2)l.color.set(0xffdfa8);
     }
   }
   camera.top=half;camera.bottom=-half;camera.right=half*aspect;camera.left=-camera.right;camera.updateProjectionMatrix();
   orbit.rotation.set(pitch,yaw,roll,roll?'ZXY':'XYZ');
   orbit.position.set(-ax,-ay,-az).applyQuaternion(orbit.quaternion);
   orbit.position.x+=x;orbit.position.y+=y;
   if(open!==aperture){mixer.setTime(open*.85);aperture=open}
   if(sun){
     shadow??=projection(renderer);
     shadow.draw(scene,camera,span?-2*base*half:bounds.sole+y,detail);
   }else renderer.render(scene,camera);
 }
 return {canvas,use,resize,draw,cancel,framing:()=>bounds,destroy(){cancel();shadow?.dispose();renderer.dispose()}};
}
