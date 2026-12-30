// Short, overlapping feather groups. Geometry and masks are generated here,
// from the posed mesh and species landmarks, never from field photographs.
// The layer has its own glTF PBR primitive and uses the bird's original skin.
import sharp from 'sharp';
import {barbs} from './barbs.mjs';
import {readFile} from 'node:fs/promises';
import {Vector3} from 'three';
const profiles=JSON.parse(await readFile(new URL('../model/plumage.json',import.meta.url),'utf8'));
const clamp=x=>Math.max(0,Math.min(1,x));
function ramp(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function random(seed){
 return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296};
}
const byte=v=>Math.round(clamp(v/255)*255);
const linear=v=>Math.round(65535*Math.pow(clamp(v/255),2.2));
const unit=v=>new Vector3().fromArray(v);
const distance=(x,y,z,c)=>Math.hypot(x-c[0],y-c[1],z-c[2]);
function capsule(a,b,r){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],sq=dx*dx+dy*dy+dz*dz;
 return (x,y,z)=>{
  x-=a[0];y-=a[1];z-=a[2];
  const t=clamp((x*dx+y*dy+z*dz)/sq);
  return Math.hypot(x-t*dx,y-t*dy,z-t*dz)/((1-.395*t)*r);
 };
}
function mask(id){
 const b=profiles[id],e=b.eyes;
 const ctr=unit(e[0]).lerp(unit(e[1]),.5);
 const center=ctr.toArray();
 const fore=unit(b.tip).sub(ctr);
 if(b.lower)fore.lerp(unit(b.lower).sub(ctr),.5);
 fore.normalize();
 const beak=capsule(b.base,b.tip,b.radius);
 const gape=b.lower?capsule(b.base,b.lower,b.radius):null;
 const cr=['northern-rockhopper','southern-rockhopper','eastern-rockhopper','royal','macaroni','fiordland','snares','erect-crested'].includes(id);
 function evaluate(x,y,z){
   const watch=distance(x,y,z,center)<.4;
   const eyes=watch?Math.min(distance(x,y,z,e[0]),distance(x,y,z,e[1]))/b.eyeRadius:100;
   const bill=watch?Math.min(beak(x,y,z),gape?gape(x,y,z):100):100;
   const ankle=ramp(b.feet-.018,b.feet+.042,y);
   const face=watch?ramp(.242,.093,Math.hypot(x-ctr.x,y-ctr.y,z-ctr.z)):0;
   const feather=ramp(1.36,2.3,eyes)*ramp(1.08,1.59,bill)*ankle;
   const gloss=Math.min(.35+.65*ramp(.58,1.31,eyes),.64+.36*ramp(.94,1.5,bill),.83+.17*ankle);
   return {eyes,bill,face,feather,gloss};
 }
 return {evaluate,fore,cr,ctr};
}
// The rachis and a fan of tapering, slanted barbs are expressed as
// cutouts on a small deterministic 4 by 2 feather atlas. Texture edges
// have a transparent guard strip for mip filtering.
let vanePng;
async function vanes(){
 if(vanePng)return vanePng;
 const w=128,h=224,W=4*w,H=2*h;
 const img=Buffer.alloc(W*H*4);
 const roll=random(520113);
 for(let k=0;k<8;k++){
  const x0=k%4*w,y0=Math.floor(k/4)*h;
  const lean=roll()*.19-.095,curl=roll()*.115;
  const a=roll()*.13+.73,phase=roll()*13;
  const fn=(t,x)=>.55*Math.sin(21*x+3*t+phase)+.24*Math.sin(48*x-4*t+k)+.17*Math.sin(117*x+5*t+k);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const t=(y+.5)/h;
   const u=2*(x+.5)/w-1-lean*Math.sin(3*t)-curl*t*t;
   const v=Math.abs(u),s=u*(.90+.23*t)+Math.sign(u)*.17*(.4-t);
   const wisps=fn(t,s);
   const taper=(a+.067*Math.sin(t*5.4))*Math.pow(Math.max(.0001,1-Math.pow(t,1.94)),.57);
   const tip=.92-.27*v*v+.088*wisps-.065*Math.cos(u*27+phase)*Math.sin(u*11);
   const half=taper+(.075+.127*t)*wisps+.024*Math.sin(140*u+k+5*t);
   const alpha=ramp(-.15,.15,half-v)*ramp(tip+.08,tip-.08,t)*ramp(.016,.10,t)*ramp(.991,.936,v);
   const barbs=.56*Math.sin(58*s+3*t)+.24*Math.sin(123*s+phase)+.2*Math.cos(239*s);
   const shaft=ramp(.041,.004,Math.abs(u))*.37;
   const l=byte(243-8*Math.pow(v,1.5)+9*barbs+6*wisps+6*shaft+roll()*5);
   const ix=((y+y0)*W+x0+x)*4;
   img[ix]=img[ix+1]=img[ix+2]=l;img[ix+3]=byte(alpha*255);
  }
 }
 vanePng=await sharp(img,{raw:{width:W,height:H,channels:4}}).png({palette:true,colours:128,dither:0}).toBuffer();
 return vanePng;
}
// Raise broad highlights on the feather coat into a soft satin response.
// Preserve the separate optical response of eyes, beaks and feet.
async function roughness(src,protect,pos,uv,scale,high){
 const side=high?3072:1536;
 const {data,info:{width:w,height:h}}=await sharp(src.getImage()).resize(side,side,{fit:'inside'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const gloss=new Uint8Array(w*h).fill(255);
 for(let i=0;i<pos.length/3;i++){
  const q=protect.evaluate(pos[3*i]/scale,pos[3*i+1]/scale,pos[3*i+2]/scale);
  if(q.gloss>=.999)continue;
  const a=byte(q.gloss*255),cx=Math.floor(uv[2*i]*w),cy=Math.floor(uv[i*2+1]*h);
  const radius=Math.ceil(w*.0031);
  for(let y=Math.max(0,cy-radius);y<=Math.min(h-1,cy+radius);y++)for(let x=Math.max(0,cx-radius);x<=Math.min(w-1,cx+radius);x++){
   const k=y*w+x;if(gloss[k]>a)gloss[k]=a;
  }
 }
 for(let j=0;j<gloss.length;j++){
  const i=j*3,p=gloss[j]/255;
  data[i]=255;data[i+1]=byte((212+data[i+1]*.099)*p);data[i+2]=0;
 }
 src.setImage(await sharp(data,{raw:{width:w,height:h,channels:3}}).jpeg({quality:92,chromaSubsampling:'4:4:4'}).toBuffer()).setMimeType('image/jpeg');
}
function medianChannel(a,off,stride,color){
 // Filtering over neighbouring texels reduces isolated baked glints.
 const u=off+color;
 if(off<=stride||off>=a.length-stride-3)return a[u];
 return .5*a[u]+.125*(a[u-3]+a[u+3]+a[u-stride]+a[u+stride]);
}
export async function coat(doc,id,high=false){
 const root=doc.getRoot(),mesh=root.listMeshes()[0],surface=mesh.listPrimitives()[0];
 const material=surface.getMaterial();
 const uv=surface.getAttribute('TEXCOORD_0').getArray(),pos=surface.getAttribute('POSITION').getArray();
 const nrm=surface.getAttribute('NORMAL').getArray(),ind=surface.getIndices().getArray();
 const bones=surface.getAttribute('JOINTS_0').getArray(),weight=surface.getAttribute('WEIGHTS_0').getArray();
 const H=root.getExtras().referenceCm/100;
 const protect=mask(id);
 await roughness(material.getMetallicRoughnessTexture(),protect,pos,uv,H,high);
 material.setRoughnessFactor(1).setMetallicFactor(0).setNormalScale(.45);
 const {data:rgb,info:{width:W,height:T}}=await sharp(material.getBaseColorTexture().getImage()).resize(3072,3072,{fit:'inside',withoutEnlargement:true}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const seed=[...id].reduce((n,s)=>Math.imul(n,23)+s.charCodeAt(0),913);
 const rand=random(seed);
 const boosts=Number(process.env.VANE_DENSITY||1),rho=(high?58500:25200)*boosts;
 const positions=[],normals=[],colors=[],uvs=[],joint=[],weights=[],index=[];
 const normal=new Vector3(),fibre=new Vector3(),side=new Vector3(),pt=new Vector3(),r=new Vector3(),s=new Vector3(),faceNormal=new Vector3();
 const axis=new Vector3(),wind=new Vector3(),aim=new Vector3();
 const pivot=root.listSkins()[0].listJoints().map(j=>unit(j.getTranslation()).multiplyScalar(1/H));
 const {fore,ctr,cr}=protect;
 let count=0;
 for(let k=0;k<ind.length;k+=3){
   const i=ind[k],j=ind[k+1],l=ind[k+2],a=i*3,b=j*3,c=l*3;
   r.set(pos[b]-pos[a],pos[b+1]-pos[a+1],pos[b+2]-pos[a+2]);
   s.set(pos[c]-pos[a],pos[c+1]-pos[a+1],pos[c+2]-pos[a+2]);
   faceNormal.crossVectors(r,s);
   const area=faceNormal.length()/(2*H*H);
   if(area<1e-11)continue;
   const nearEye=pos[a+1]/H>ctr.y-.128;
   const targets=Math.floor(area*rho*(nearEye?2.20:1)+rand());
   if(!targets)continue;
   faceNormal.normalize();
   for(let step=0;step<targets;step++){
     const zeta=Math.sqrt(rand()),A=1-zeta,B=rand()*zeta,C=zeta-B;
     const x=(pos[a]*A+pos[b]*B+pos[c]*C)/H,y=(pos[a+1]*A+pos[b+1]*B+pos[c+1]*C)/H,z=(pos[a+2]*A+pos[b+2]*B+pos[c+2]*C)/H;
     if(y>.9972)continue;
     const {face,feather}=protect.evaluate(x,y,z);
     if(rand()>feather||feather===0)continue;
     const U=uv[2*i]*A+uv[2*j]*B+uv[2*l]*C,V=uv[2*i+1]*A+uv[2*j+1]*B+uv[2*l+1]*C;
     const ix=(Math.min(T-1,Math.max(0,Math.floor(V*T)))*W+Math.min(W-1,Math.max(0,Math.floor(U*W))))*3;
     const red=medianChannel(rgb,ix,W*3,0),green=medianChannel(rgb,ix,W*3,1),blue=medianChannel(rgb,ix,W*3,2);
     const crest=cr&&red-blue>43&&green-blue>20&&y>ctr.y-.075;
     const warmth=(id==='emperor'||id==='king')&&y>.54&&red-blue>35&&green-blue>26;
     if(red-green>26&&red-blue>22&&red>67&&!warmth&&!crest)continue;
     if(crest&&rand()<.44)continue;
     if(y<.205&&red>82&&red-green>18)continue;
     const light=ramp(78,180,green);
     const w1=weight[4*i+1]*A+weight[4*j+1]*B+weight[4*l+1]*C;
     const which=bones[4*i+1]||bones[4*j+1]||bones[4*l+1];
     const flipper=w1/255;
     if(flipper>.3&&rand()<.52)continue;
     normal.set(nrm[a]*A+nrm[b]*B+nrm[c]*C,nrm[a+1]*A+nrm[b+1]*B+nrm[c+1]*C,nrm[a+2]*A+nrm[b+2]*B+nrm[c+2]*C).normalize();
     if(normal.dot(faceNormal)<.41)continue;
     pt.set(x,y,z);
     const wave=.118*Math.sin(x*37+z*26+y*22)+.06*Math.cos(z*57-y*26);
     wind.set(.19*x+wave,-1,-.20-.23*Math.cos(x*8));
     const towardsHead=face*(.46+.53*ramp(ctr.y-.11,ctr.y+.05,y));
     aim.copy(fore).multiplyScalar(-1);aim.y-=.23;
     wind.lerp(aim,towardsHead);
     if(flipper>.01&&which)wind.lerp(aim.subVectors(pt,pivot[which]).normalize(),flipper);
     wind.addScaledVector(normal,-normal.dot(wind));
     if(wind.lengthSq()<.0001)continue;
     wind.normalize();
     side.crossVectors(wind,normal).normalize();
     const curl=(rand()-.5)*(.235+.11*light);
     fibre.copy(wind).addScaledVector(side,curl).normalize();
     side.crossVectors(fibre,normal).normalize();
     const down=(.0125+.0025*light)*(1-.47*face)*(1-.42*flipper)*(crest?.66:1);
     const len=down*(.6+rand()*.71);
     const width=len*(.056+rand()*.071);
     const loft=len*(.138+.06*light+.085*rand())*(1-.26*face)*(1-.17*flipper);
     const shift=(rand()-.5)*width*.76;
     const roll=Math.floor(rand()*8),u0=(roll%4)/4,v0=Math.floor(roll/4)/2;
     const scatter=(rand()-.50)*(.17-.073*light);
     const lift=(1-light)*(3.25+rand()*6.5);
     const tone=rand()-.5;
     for(let corner=0;corner<4;corner++){
       const tip=(corner>=2),sgn=corner%2?1:-1;
       const off=(tip?1:-.052)*len;
       r.copy(pt).addScaledVector(fibre,off).addScaledVector(side,sgn*width+(tip?shift:0)).addScaledVector(normal,tip?loft:-.00056);
       positions.push(r.x*H,Math.min(r.y,.99965)*H,r.z*H);
       axis.copy(normal).addScaledVector(side,sgn*.08+tone*.16).addScaledVector(fibre,tip?-.06:.067).normalize();
       normals.push(axis.x,axis.y,axis.z);
       const val=(tip?1.167:.932)+scatter;
       colors.push(linear(red*val+lift),linear(green*val+lift),linear(blue*val+lift*1.14));
       uvs.push(u0+(sgn>0?.2495:.0005),v0+(tip?.499:.001));
       const w=Math.round(w1);
       weights.push(255-w,w,0,0);joint.push(0,w?which:0,0,0);
     }
     const v=count*4;
     index.push(v,v+1,v+2,v+2,v+1,v+3);
     count++;
   }
 }
 const buffer=root.listBuffers()[0],label=id+' contour plumage';
 const tex=doc.createTexture('Vanes').setImage(await vanes()).setMimeType('image/png');
 const m=doc.createMaterial(label).setAlphaMode('MASK').setAlphaCutoff(.32).setBaseColorTexture(tex).setMetallicFactor(0).setRoughnessFactor(.91).setDoubleSided(false);
 const att=(type,arr,norm=false)=>doc.createAccessor('',buffer).setType(type).setArray(arr).setNormalized(norm);
 const layer=doc.createPrimitive().setMaterial(m).setIndices(att('SCALAR',new Uint32Array(index)))
   .setAttribute('POSITION',att('VEC3',new Float32Array(positions)))
   .setAttribute('NORMAL',att('VEC3',new Float32Array(normals)))
   .setAttribute('COLOR_0',att('VEC3',new Uint16Array(colors),true))
   .setAttribute('TEXCOORD_0',att('VEC2',new Float32Array(uvs)))
   .setAttribute('WEIGHTS_0',att('VEC4',new Uint8Array(weights),true))
   .setAttribute('JOINTS_0',att('VEC4',new Uint8Array(joint)));
 mesh.addPrimitive(layer);
 await barbs(surface,profiles[id],protect,H,high);
 const meta={...root.getExtras(),featherGroups:count,plumageDetail:'Directional microtexture baked into albedo and tangent normal maps.',plumage:'Short contour feather clusters, procedural vanes attached to the body and flippers. Illustrative density, not a feather count.',
   plumageReferences:['https://www.antarctica.gov.au/about-antarctica/animals/penguins/','https://doi.org/10.1098/rspb.2015.2033']};
 root.setExtras(meta);root.listNodes().find(n=>n.getMesh()===mesh).setExtras(meta);
 return count;
}
