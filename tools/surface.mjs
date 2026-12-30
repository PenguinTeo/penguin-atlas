// Species-specific finishing of the generated mesh. All masks are evaluated
// on the 3D surface, then baked into its UVs for both GLB editions. No field
// photo, reference artwork or photo-booth texture is changed.
import sharp from 'sharp';
const clamp=t=>Math.max(0,Math.min(1,t));
const soft=t=>{const v=clamp(t);return v*v*(3-2*v)};
const fade=(lo,hi,v)=>soft((v-lo)/(hi-lo));
function between(x,a,b,width) {
 return fade(a-width,a+width,x)*fade(b+width,b-width,x);
}
// Piecewise measurements in a local coordinate frame through the beak.
function profile(y,stops,boundary) {
 if(y<stops[0][0])return stops[0][boundary];
 for(let i=1;i<stops.length;i++) {
  const [v,u]=[stops[i-1],stops[i]];
  if(y<=u[0])return v[boundary]+(u[boundary]-v[boundary])*(y-v[0])/(u[0]-v[0]);
 }
 return stops[stops.length-1][boundary];
}
function contour(stops,y,z,width) {
 return between(y,stops[0][0],stops[stops.length-1][0],width)*
   between(z,profile(y,stops,1),profile(y,stops,2),width);
}
function head(yaw,roll,cx,cy,cz){
 const a=Math.PI*yaw/180,b=Math.PI*roll/180,s=Math.sin(a),c=Math.cos(a),p=Math.sin(b),q=Math.cos(b);
 return (x,y,z)=>{
  x-=cx;y-=cy;z-=cz;
  const d=x*c-z*s;
  return [d*q+y*p,y*q-d*p,x*s+z*c];
 };
}
const emperor=head(49.523,1.648,.02739,.88024,.09868);
const king=head(-41.337,-4.027,-.00356,.88033,.05287);
const african=head(-46.75,-4.509,-.05045,.88293,.06095);
// Both eyes and the tip of the bent bill define this local frame.
// A vertical mirror plane would cut across the face of the tilted bird.
function chinstrap(x,y,z){
 x+=.16359199;y-=.87674635;z-=.3560831;
 return [.83829*x+.54371*y-.04064*z,-.4472*x+.7283*y+.51923*z,.31190*x-.41709*y+.85367*z];
}
const snares=head(85.7682,8.711,-.01609,.87567,.28918);
const pinkGape=[
 [-.038,.171,.18],[-.024,.154,.169],[-.014,.137,.153],[-.006,.128,.144],[.003,.143,.167],[.006,.164,.172]
];
const thread=[
 [-.051,.037],[-.043,.022],[-.039,.013],[-.035,.001],[-.030,-.01],[-.025,-.017],[-.02,-.024],
 [-.015,-.028],[-.010,-.031],[-.005,-.038],[0,-.042],[.005,-.049],[.01,-.054],[.014,-.056]
];
const auricular=[
 [-.072,.006,.023],[-.054,-.013,.035],[-.031,-.050,.024],[-.016,-.062,.003],[.004,-.069,-.014],
 [.024,-.073,-.004],[.042,-.069,.002],[.059,-.060,-.002],[.069,-.042,-.012],[.072,-.030,-.025]
];
const spoon=[
 [-.071,-.034,-.028],[-.060,-.050,-.035],[-.045,-.065,-.045],[-.031,-.078,-.047],
 [-.014,-.085,-.042],[.003,-.088,-.035],[.016,-.082,-.030],[.031,-.069,-.030],
 [.040,-.058,-.032],[.044,-.049,-.039]
];
const whiteArc=[
 [-.099,-.008,.079],[-.078,-.029,.075],[-.055,-.039,.028],[-.032,-.043,.004],
 [-.010,-.044,-.002],[.011,-.042,.004],[.032,-.035,.013],[.054,-.021,.031],
 [.070,-.006,.042],[.080,.012,.042],[.087,.038,.041]
];
// One illustrative spot pattern, not an identifier for a photographed bird.
const dots=[
 [-87,618,5],[-39,602,7],[13,625,5],[61,599,8],[93,574,6],
 [-122,557,5],[-91,551,7],[-38,542,5],[28,556,7],[73,531,5],
 [-126,489,7],[-101,465,5],[-60,485,9],[-7,504,6],[47,476,6],[99,489,7],
 [-75,428,6],[-27,423,5],[21,447,6],[71,409,8],[82,393,4],
 [-134,387,6],[-95,372,6],[-27,383,7],[12,360,5],[50,355,5],
 [-93,315,5],[-62,339,7],[-43,299,5],[-1,317,8],[34,303,5],
 [-56,245,4],[13,262,5],[77,283,4]
];
const humboldtDots=[[-93,557,4],[-46,512,5],[40,522,6],[65,470,5],[-29,398,4],[89,382,4],[-71,347,6],[22,364,5],[-89,453,5],[84,548,4],[1,440,5],[11,499,4]];
const galapagosDots=[[-81,537,6],[42,493,7],[-24,421,5],[-137,467,6],[102,382,5],[-31,356,5]];
function spots(list,x,y,z,g){
 if(g<75)return 0;
 x*=1000;y*=1000;
 let amount=0;
 for(const [u,v,size] of list){
  if(Math.abs(y-v)>size*1.55||Math.abs(x-u)>size*1.5)continue;
  const a=(x-u+.25*(y-v)*Math.sin(u))/size,b=(y-v)/(size*(.99+.27*Math.sin(v)));
  const d=Math.sqrt(a*a+b*b)+.08*Math.cos(5*a+b*3)+.07*Math.sin(7*b-a)+.04*Math.sin(z*5200);
  amount=Math.max(amount,fade(1.23,.62,d));
 }
 return amount*fade(85,152,g);
}
function dorsal(y,z,centre,width,low,high) {
 return between(y,low,high,.05)*fade(centre+width,centre-width,z);
}
const brush={
 emperor:{
  area:(x,y,z)=>y>.645,
  paint(x,y,z,r,g,b,tone,mix){
   const [l,v,w]=emperor(x,y,z);
   // A paler gradient than on a King Penguin. Replace the lost far ear.
   const a=fade(.019,.052,l)*contour(auricular,v,w,.0045)*fade(-.081,-.025,v);
   const k=fade(-.05,.04,v);
   mix(242+tone,210-13*k+tone,128-63*k+tone,a*.99);
   const warm=fade(24,95,r-b)*fade(4,39,g-b)*fade(102,175,r)*fade(.067,.042,w);
   mix(246+tone,217+tone,157-55*fade(.794,.942,y)+tone,warm*.583);
   const centre=.010-.16*(w-.09)-2.05*Math.pow(w-.09,2);
   const stripe=between(w,.077,.166,.005)*between(v,centre-.0049,centre+.0049,.0015)*fade(.004,.012,l);
   mix(210+tone,130+tone,114+tone,stripe*.95);
  }},
 king:{
  area:(x,y,z)=>y>.76,
  paint(x,y,z,r,g,b,tone,mix){
   const [l,v,w]=king(x,y,z);
   const a=fade(-.02,-.05,l)*contour(spoon,v,w,.0026);
   const smudge=fade(-.006,-.022,l)*between(v,-.099,-.018,.017)*between(w,-.045,.02,.011)*fade(10,47,r-b);
   mix(30+tone,30+tone,34+tone,smudge*.99);
   const k=fade(-.069,.037,v);
   mix(223+20*k+tone,89+24*k+tone,12+tone*.4,a);
  }},
 african:{
  area:(x,y,z)=>y>.135,
  paint(x,y,z,r,g,b,tone,mix){
   if(y>.765) {
    const [l,v,w]=african(x,y,z);
    const a=fade(-.038,-.071,l)*contour(whiteArc,v,w,.005);
    mix(205+tone,204+tone,201+tone,a*.98);
   }
   const shade=dorsal(y,z,-.032,.060,.218,.804);
   mix(36+(r-91)*.45,39+(g-91)*.45,45+(b-91)*.45,shade*.94);
   if(z>.018&&y<.66) {
     const a=spots(dots,x,y,z,g);
     mix(34+tone,35+tone,38+tone,a);
   }
  }},
 humboldt:{
  area:(x,y,z)=>y>.28&&y<.62&&z>.10&&Math.abs(x)<.15,
  paint(x,y,z,r,g,b,tone,mix){
   const a=spots(humboldtDots,x,y,z,g);
   mix(39+tone,39+tone,42+tone,a*.91);
  }},
 magellanic:{
  area:(x,y,z)=>y<.861&&y>.075&&z<.202,
  paint(x,y,z,r,g,b,tone,mix){
   // Do not let the photographed breast repeat on the dorsal side.
   const line=profile(y,[[.1,-.178],[.3,-.062],[.48,.034],[.59,.078],[.75,.159],[.821,.159]],1);
   const a=dorsal(y,z,line,.043,.14,.788)*fade(.207,.166,Math.abs(x));
   mix(36+(r-96)*.144+tone*.48,38+(g-96)*.144+tone*.48,43+(b-96)*.144+tone*.48,a);
  }},
 snares:{
  area:(x,y,z)=>y>.73&&z>.12,
  paint(x,y,z,r,g,b,tone,mix){
   const [l,v,w]=snares(x,y,z);
   const k=v+(l>0?.008:0);
   const a=contour(pinkGape,k,w,.0024)*fade(.006,.021,Math.abs(l));
   mix(212+tone,145+tone,148+tone,a*.94);
  }},
 macaroni:{
  area:(x,y,z)=>y>.35&&y<.63&&Math.abs(x)>.168,
  paint(x,y,z,r,g,b,tone,mix){
   const a=fade(16,4,Math.abs(r-41)+Math.abs(g-46)+Math.abs(b-53));
   mix(40+tone,42+tone,46+tone,a*.82);
  }},
 fiordland:{
  area:(x,y,z)=>y>.117&&y<.81,
  paint(x,y,z,r,g,b,tone,mix){
   const inside=between(y,.242,.618,.033)*between(Math.abs(x),.161,.248,.016)*fade(16,3,Math.abs(r-41)+Math.abs(g-46)+Math.abs(b-53));
   mix(40+tone,45+tone,53+tone,inside*.94);
   const n=fade(.23,.185,Math.abs(x));
   const a=dorsal(y,z,.017,.096,.18,.73)*n;
   mix(34+(r-111)*.19+tone*.5,39+(g-111)*.19+tone*.5,46+(b-111)*.19+tone*.5,a*.96);
  }},
 galapagos:{
  area:(x,y,z)=>y>.224&&y<.72&&z>-.171,
  paint(x,y,z,r,g,b,tone,mix){
   // The narrow transverse band sits below the black bib.
   const s=.030-.008*Math.cos(x*12);
   const d=y-.644+.85*x*x;
   const a=between(d,-s*.68,s*.68,.005)*fade(.13,.31,z)*fade(.229,.19,Math.abs(x));
   mix(35+tone,34+tone,39+tone,a);
   if(z>-.036)mix(37+tone,40+tone,45+tone,spots(galapagosDots,x,y,z,g)*.82);
  }},
 chinstrap:{
  area:(x,y,z)=>y>.685&&z>.095,
  paint(x,y,z,r,g,b,tone,mix){
   const [l,v,w]=chinstrap(x,y,z);
   // Follow the existing dark contour. Preserve both eyes, bill and cheeks.
   const d=Math.abs(w-profile(v,thread,1));
   const stripe=fade(.0033,.0011,d)*between(v,-.03,.011,.004)*fade(-.047,-.075,l);
   mix(26+tone,28+tone,32+tone,stripe*.76);
  }}
};


// Rasterise directly over the GLB's unflipped glTF UVs. A short gutter
// extends edits past chart seams. No per-frame projection or overlay.
export async function plumage(id,prim,cfg) {
 if(!brush[id])return false;
 const {area,paint}=brush[id];
 const mat=prim.getMaterial(),tex=mat.getBaseColorTexture();
 const {data:rgb,info:{width:W,height:H}}=await sharp(tex.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const pos=prim.getAttribute('POSITION').getArray(),uv=prim.getAttribute('TEXCOORD_0').getArray(),idx=prim.getIndices().getArray();
 const p=new Float32Array(pos.length);
 const a=cfg.forward*Math.PI/180, s=Math.sin(a),c=Math.cos(a);
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
 for(let k=0;k<pos.length;k+=3){
   const x=pos[k],z=pos[k+2];p[k]=c*x+s*z;p[k+1]=pos[k+1];p[k+2]=-s*x+c*z;
   for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[k+j]);hi[j]=Math.max(hi[j],p[k+j])}
 }
 const h=hi[1]-lo[1],cx=(lo[0]+hi[0])*.5,cz=(lo[2]+hi[2])*.5;
 for(let k=0;k<p.length;k+=3){
  p[k]=(p[k]-cx)/h;p[k+1]=(p[k+1]-lo[1])/h;p[k+2]=(p[k+2]-cz)/h;
 }
 let red,green,blue;
 const mix=(r,g,b,t)=>{
  if(t<=.0001)return;
  red+=(r-red)*t;green+=(g-green)*t;blue+=(b-blue)*t;
 };
 const byte=x=>Math.max(0,Math.min(255,Math.round(x)));
 const applied=new Uint8Array(W*H);
 const use=[];
 for(let j=0;j<idx.length;j+=3){
  const i=idx[j]*3;
  if(area(p[i],p[i+1],p[i+2]))use.push(j);
 }
 for(const spread of [0])for(const j of use){
   const i0=idx[j],i1=idx[j+1],i2=idx[j+2];
   const x0=uv[i0*2]*W-.5,y0=uv[i0*2+1]*H-.5,x1=uv[i1*2]*W-.5,y1=uv[i1*2+1]*H-.5,x2=uv[i2*2]*W-.5,y2=uv[i2*2+1]*H-.5;
   const ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-bx*ay;
   if(Math.abs(det)<1e-8)continue;
   const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-spread)),right=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)+spread));
   const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-spread)),bottom=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)+spread));
   const e0=spread*Math.hypot(x2-x1,y2-y1)/Math.abs(det);
   const e1=spread*Math.hypot(bx,by)/Math.abs(det);
   const e2=spread*Math.hypot(ax,ay)/Math.abs(det);
   const u=3*i0,v=3*i1,w=3*i2;
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
     const k=x+y*W;if(applied[k])continue;
     const f1=((x-x0)*by-(y-y0)*bx)/det,f2=((y-y0)*ax-(x-x0)*ay)/det;
     if(f1 < -e1 || f2 < -e2 || f1+f2>1+e0)continue;
     applied[k]=1;
     const h1=spread?clamp(f1):f1,h2=spread?Math.min(1-h1,clamp(f2)):f2,h0=1-h1-h2;
     const px=p[u]*h0+p[v]*h1+p[w]*h2,py=p[u+1]*h0+p[v+1]*h1+p[w+1]*h2,pz=p[u+2]*h0+p[v+2]*h1+p[w+2]*h2;
     const offset=3*k;red=rgb[offset];green=rgb[offset+1];blue=rgb[offset+2];
     // Restrained high-frequency variation on unobserved feathers.
     const seed=Math.imul(k,0x27807569);
     const grain=((seed^(seed>>>13))&255)/27-4.74;
     const tone=grain+3.6*Math.sin(1277*px+345*pz+158*py)*Math.cos(py*341+px*213);
     paint(px,py,pz,red,green,blue,tone,mix);
     if(Math.abs(red-rgb[offset])+Math.abs(green-rgb[offset+1])+Math.abs(blue-rgb[offset+2])>8)applied[k]=2;
     rgb[offset]=byte(red);rgb[offset+1]=byte(green);rgb[offset+2]=byte(blue);
   }
 }
 // Continue the changed colour into the texture gutter. Without this
 // guard, smaller mip levels show pale lines at UV chart boundaries.
 let border=[];
 const neighbours=[-1,1,-W,W];
 for(let k=W;k<(H-1)*W;k++){
  if(applied[k]!==2)continue;
  if(!(applied[k-1]&&applied[k+1]&&applied[k-W]&&applied[k+W]))border.push(k);
 }
 for(let pass=0;pass<13&&border.length;pass++){
  const next=[];
  for(const k of border)for(const step of neighbours){
   const to=k+step;
   if(to<0||to>=W*H||applied[to])continue;
   applied[to]=3;
   rgb[3*to]=rgb[3*k];rgb[3*to+1]=rgb[3*k+1];rgb[3*to+2]=rgb[3*k+2];next.push(to);
  }
  border=next;
 }
 tex.setImage(await sharp(rgb,{raw:{width:W,height:H,channels:3}}).jpeg({quality:97,chromaSubsampling:'4:4:4'}).toBuffer()).setMimeType('image/jpeg');
 return true;
}
