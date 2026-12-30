// Feather microstructure for readers that only support core glTF 2.0.
// Rasterise a continuous, combed scalar field in rest space onto the existing
// UV layout. The same field gives the albedo its grain and perturbs the
// tangent normals. No screen coordinates, external image or extra texture.
import {Vector3} from 'three';
import sharp from 'sharp';
const clamp=v=>v<0?0:v>1?1:v;
const byte=x=>x<=0?0:x>=255?255:Math.round(x);
const fade=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const vol=new Float32Array(64*64*64);
let seed=182739;
for(let i=0;i<vol.length;i++){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;vol[i]=seed/4294967296-.5;
}
function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);
 x-=i;y-=j;z-=k;
 const a=i&63,b=(i+1)&63,e=(j&63)<<6,f=((j+1)&63)<<6,c=(k&63)<<12,d=((k+1)&63)<<12;
 return (1-z)*((1-y)*((1-x)*vol[a+e+c]+x*vol[b+e+c])+y*((1-x)*vol[a+f+c]+x*vol[b+f+c]))+
    z*((1-y)*((1-x)*vol[a+e+d]+x*vol[b+e+d])+y*((1-x)*vol[a+f+d]+x*vol[b+f+d]));
}
function comb(X,Y,Z,scale,hi){
 const curl=noise(X*54+21,Y*54,Z*44);
 const x=scale*(X+.0026*curl+.00154*Math.sin(Z*52+X*29-Y*14));
 const y=scale*(Y-.0021*curl+.00173*Math.sin(Z*63-X*43+Y*26));
 const z=scale*Z;
 let value=noise(x,y,z*.161)*.91+noise(x*.46+7,y*.46,z*.068)*.51+
        noise(x*1.91,y*1.91+9,z*.29)*.71+curl*.15;
 if(hi)value+=noise(x*3.53,y*3.53,z*.61)*.49;
 return value;
}
function flow(b,mask){
 const mid=mask.ctr;
 const row=new Vector3().subVectors(new Vector3().fromArray(b.eyes[1]),new Vector3().fromArray(b.eyes[0])).normalize();
 const axis=mask.fore;
 const up=new Vector3().crossVectors(axis,row).normalize();
 row.crossVectors(up,axis).normalize();
 const dot=(v,x,y,z)=>v.x*x+v.y*y+v.z*z;
 return (x,y,z,t,hi)=>{
   let d=0;
   // Combing follows the long contour on the flanks, converging at the tail.
   if(t<.999)d=comb(x-.08*x*y,z-.09*y,y,285,hi);
   if(t>.001){
    x-=mid.x;y-=mid.y;z-=mid.z;
    const u=dot(row,x,y,z),v=dot(up,x,y,z),w=dot(axis,x,y,z);
    const head=comb(u*(1+.57*w),v-.08*w-.46*w*w,w,hi?510:417,hi);
    d+=(head-d)*t;
   }
   return d;
 };
}
export async function barbs(surface,profile,mask,height,high){
 const mat=surface.getMaterial(),tex=mat.getBaseColorTexture(),ntex=mat.getNormalTexture();
 const {data:rgb,info:{width:W,height:H}}=await sharp(tex.getImage(),{limitInputPixels:100000000}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const ind=surface.getIndices().getArray(),uv=surface.getAttribute('TEXCOORD_0').getArray(),pos=surface.getAttribute('POSITION').getArray();
 const n=pos.length/3,F=new Float32Array(n),face=new Float32Array(n);
 for(let i=0;i<n;i++){
   const x=pos[3*i]/height,y=pos[3*i+1]/height,z=pos[3*i+2]/height;
   const c=mask.evaluate(x,y,z);
   F[i]=fade(1.04,1.55,c.eyes)*fade(1.016,1.38,c.bill)*fade(profile.feet+.004,profile.feet+.065,y);
   face[i]=c.face;
 }
 const vals=new Uint8Array(W*H),pattern=flow(profile,mask);
 for(let j=0;j<ind.length;j+=3){
   const i=ind[j],k=ind[j+1],l=ind[j+2];
   const x0=uv[2*i]*W-.5,y0=uv[2*i+1]*H-.5,x1=uv[k*2]*W-.5,y1=uv[k*2+1]*H-.5,x2=uv[l*2]*W-.5,y2=uv[l*2+1]*H-.5;
   const ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-bx*ay;
   if(Math.abs(det)<1e-7)continue;
   const xL=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),xH=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)));
   const yL=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),yH=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)));
   const a=i*3,b=k*3,c=l*3;
   for(let v=yL;v<=yH;v++){
    for(let u=xL;u<=xH;u++){
     const off=v*W+u;
     const B=((u-x0)*by-(v-y0)*bx)/det,C=((v-y0)*ax-(u-x0)*ay)/det,A=1-B-C;
     if(A<-.000004||B<-.000004||C<-.000004)continue;
     const strength=F[i]*A+F[k]*B+F[l]*C;
     const m=off*3,r=rgb[m],g=rgb[m+1],blue=rgb[m+2];
     if(strength<.005||(r>72&&r-g>33&&r-blue>27&&g-blue<26)){vals[off]=128;continue}
     const x=(pos[a]*A+pos[b]*B+pos[c]*C)/height,y=(pos[a+1]*A+pos[b+1]*B+pos[c+1]*C)/height,z=(pos[a+2]*A+pos[b+2]*B+pos[c+2]*C)/height;
     const t=face[i]*A+face[k]*B+face[l]*C;
     const grain=pattern(x,y,z,t,high);
     const dark=fade(151,39,g);
     const warmth=fade(19,65,r-blue);
     const amplitude=(1-.41*warmth)*(.92+.19*t);
     const f=strength*amplitude*(grain*(31+9*dark)+dark*(4.2+Math.max(0,grain)*9));
     vals[off]=Math.max(1,byte(128+f*2.4));
    }
   }
 }
 // Continue the field into the empty UV gutters only. Adjacent UV charts
 // remain independent and receive their own material definition.
 let border=[];
 for(let o=W;o<(H-1)*W;o++){
  if(vals[o]&&!(vals[o+1]&&vals[o-1]&&vals[o-W]&&vals[o+W]))border.push(o);
 }
 const neighbours=[1,-1,W,-W];
 for(let q=0;q<(high?8:4);q++){
   const next=[];
   for(const off of border)for(const step of neighbours){
    const c=off+step;
    if(c>=0&&c<vals.length&&!vals[c]){vals[c]=vals[off];next.push(c)}
   }
   border=next;
 }
 for(let o=0;o<vals.length;o++){
   if(!vals[o]){vals[o]=128;continue}
   const j=3*o,delta=(vals[o]-128)/2.4;
   rgb[j]=byte(rgb[j]+delta*.94);rgb[j+1]=byte(rgb[j+1]+delta);rgb[j+2]=byte(rgb[j+2]+delta*1.06);
 }
 tex.setImage(await sharp(rgb,{raw:{width:W,height:H,channels:3}}).jpeg({quality:high?96:92,chromaSubsampling:'4:4:4'}).toBuffer()).setMimeType('image/jpeg');
 const {data:nm,info:{width:w,height:h}}=await sharp(ntex.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const relief=await sharp(vals,{raw:{width:W,height:H,channels:1}}).resize(w,h,{fit:'fill'}).greyscale().raw().toBuffer();
 for(let off=w+1;off<relief.length-w-1;off++){
   const k=off*3;
   const dx=(relief[off+1]-relief[off-1])*.44,dy=(relief[off+w]-relief[off-w])*.44;
   const x=nm[k]-127.5-dx,y=nm[k+1]-127.5+dy,z=Math.max(9,nm[k+2]-127.5);
   const normal=127.5/Math.sqrt(x*x+y*y+z*z);
   nm[k]=byte(127.5+x*normal);nm[k+1]=byte(127.5+y*normal);nm[k+2]=byte(127.5+z*normal);
 }
 ntex.setImage(await sharp(nm,{raw:{width:w,height:h,channels:3}}).jpeg({quality:high?96:92,chromaSubsampling:'4:4:4'}).toBuffer()).setMimeType('image/jpeg');
}
