/* Polar exhibition • real-time sky, water and an ice shelf.
   The distant sky uses PenguinTeo's reunion-iceblue.webp. The ocean and
   foreground shelf are shaded in world coordinates on the visitor's GPU.
   The feathered specimen uses its own skinned, orthographic 3D renderer. */
window.PolarScene=(()=>{
'use strict';
const vs=`#version 300 es
out vec2 screen;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(p*2.-1.,0.,1.);
  screen=vec2(p.x,1.-p.y);
}`;
const fs=`#version 300 es
precision highp float;
in vec2 screen;
out vec4 pixel;
uniform sampler2D sky;
uniform sampler2D rng;
uniform float t,aspect,horizon,cold,portrait,softness;
uniform vec2 look;
uniform vec2 res;
float sat(float x){return clamp(x,0.,1.);}
float curve(float a,float b,float x){float v=sat((x-a)/(b-a));return v*v*(3.-2.*v);}
float sampleN(vec2 p){return textureLod(rng,p/512.,0.).r;}
float n(vec2 p){
 vec2 f=fract(p);return sampleN(floor(p)+f*f*(3.-2.*f)+.5);
}
float fBm(vec2 p){
 mat2 u=mat2(1.72,1.12,-1.12,1.72);
 return .54*n(p)+.27*n(u*p)+.13*n(u*u*p)+.06*n(u*u*u*p);
}
const vec3 milk=vec3(.985,.974,.946);
const vec3 silver=vec3(.80,.872,.92);
vec3 air(vec2 uv){
 // Distant environment projected onto a virtual rectilinear camera.
 float sx=clamp(.528*aspect,.43,.947);
 float sy=min(1.47,2.098*sx/aspect);
 float sun=.866-.058*portrait;
 float u=.135+(sun-uv.x)*sx+.015*look.x;
 float v=.428+(uv.y-horizon)*sy+.005*look.y;
 float falloff=curve(.42,.123,v);
 vec3 src=textureLod(sky,vec2(clamp(u,.001,.998),max(.002,v)),softness).rgb;
 float mid=dot(src,vec3(.24,.63,.13));
 src=mix(src,vec3(mid),.15+.22*cold);
 vec3 mist=mix(vec3(.967,.928,.884),vec3(.83,.905,.96),cold);
 vec3 highSky=mix(vec3(.75,.84,.889),vec3(.73,.814,.898),cold);
 float high=curve(.236,-.07,v);
 vec3 col=mix(src,mist,.18+.14*falloff+.23*cold);
 col=mix(col,highSky,high*.98);
 // Wind advects a cloud bank in the upper air, independent of the hills.
 vec2 wind=vec2(uv.x*aspect,uv.y);
 float clouds=fBm(wind*vec2(4.,11.)+vec2(t*.082,-t*.017));
 col=mix(col,vec3(1.,.997,.987),(.075+.40*high)*curve(.30,.75,clouds));
 float ray=length(vec2((uv.x-sun-look.x*.015/sx)*aspect,uv.y-horizon+.18*sy));
 col+=vec3(.109,.071,.025)*exp(-ray*4.)*(1.-cold);
 float haze=curve(.069,.0,abs(uv.y-horizon));
 col=mix(col,mist,.17*haze);
 return col;
}
// Screen ray / horizontal surface intersection. Distances and slopes are
// in a horizontal plane with a nominal eye height of one unit.
vec3 ocean(vec2 uv,float depth){
 float z=1./max(.001,depth);
 vec2 p=vec2((uv.x-.5)*aspect*z,z);
 p+=look*vec2(.19,.11);
 vec2 q=p*vec2(2.32,2.13);
 float wind=t*(.62+cold*.41);
 float rip=n(q*vec2(2.3,4.1)+vec2(wind*1.25,-wind));
 float a=n(q*vec2(.53,1.1)+vec2(-.4*wind,.56*wind));
 float b=sampleN(q*vec2(7.,9.)+wind*vec2(-1.,1.9));
 float cut=curve(125.,44.,z);
 float sl=(rip-.5)*.67+(a-.5)*.62+(b-.5)*.21*cut;
 vec3 normal=normalize(vec3((a-rip)*.054,1.,sl*.064));
 vec3 ray=normalize(vec3((uv.x-.5)*aspect,-depth,1.));
 vec3 halfRay=reflect(ray,normal);
 vec2 env=vec2(.5+halfRay.x/max(.05,halfRay.z),horizon-abs(halfRay.y/halfRay.z));
 vec3 reflection=air(env);
 float fresnel=.044+.956*pow(1.-sat(-dot(normal,ray)),4.);
 vec3 deep=mix(vec3(.339,.544,.668),vec3(.429,.615,.733),cold);
 vec3 water=mix(deep,reflection,.33+.5*fresnel);
 float sun=.866-.058*portrait+look.x*.015/clamp(aspect*.528,.43,.947);
 float dist=abs((uv.x-sun)*aspect+sl*.086);
 float shine=exp(-dist*(16.-depth*14.))*(1.-cold*.80);
 float spark=pow(sat((rip*.68+b*.32-.24)*1.63),7.)*cut;
 water+=vec3(.57,.37,.19)*shine*(.31+.37*sl+2.1*spark);
 water+=vec3(.072,.085,.091)*(sl+spark);
 return mix(water,vec3(.676,.76,.82),curve(.028,.0,depth)*.85);
}
vec3 shelf(vec2 uv,float depth){
 float z=1./max(.022,depth);
 vec2 p=vec2((uv.x-.5)*aspect*z,z)+look*vec2(.075,.08);
 float fine=sampleN(p*vec2(176.,244.));
 float crust=fBm(p*vec2(3.9,17.));
 float grain=fBm(p*vec2(24.,61.));
 float cloud=fBm(p*vec2(1.5,4.2)+vec2(0.,-t*.042));
 vec3 floor=mix(vec3(.665,.761,.862),vec3(1.,.989,.963),.18+.34*cloud+.28*crust);
 float glaze=curve(.74,.945,grain+.16*(crust-.5));
 float ice=curve(.41,.70,grain)*.037+.095*glaze+.026*(fine-.48);
 floor+=vec3(ice)+vec3(.08,.026,-.007)*(1.-cold)*curve(.53,.94,uv.x);
 floor-=vec3(.097,.063,.033)*curve(.54,.22,grain+.19*(crust-.5));
 return floor;
}
void main(){
 vec2 uv=screen;float depth=uv.y-horizon;
 vec3 col;
 if(depth<0.)col=air(uv);
 else{
  // The broken lip of the foreground ice remains fixed in world space.
  float edge=.156+.012*portrait+.023*sin(uv.x*6.+1.);
  edge+=.028*(fBm(vec2(uv.x*aspect*12.+look.x*.152,45.))-.5);
  edge+=.0055*(n(vec2(uv.x*aspect*143.,1.))-.5);
  edge-=.041*curve(.36,.73,uv.x);
  edge+=.011*look.y;
  float d=depth-edge;
  if(d<0.)col=ocean(uv,depth);
  else col=shelf(uv,depth);
  col+=vec3(.09,.073,.034)*curve(.006,0.,abs(d));
 }
 // Fine air perspective, sunlight and spindrift.
 float haze=.048+.092*cold;
 col=mix(col,vec3(.933,.958,.985),haze);
 float paper=(sampleN(uv*res)-.5)*.009;
 pixel=vec4(col+paper,1.);
}`;
// Small tabular ice fragments. Each piece has its own hull, freeboard,
// current and reflected underside. Perspective is shared with the water.
function ice(gl){
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 a;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec4 launch;
 uniform vec4 projection;
 uniform vec2 wind;
 uniform float reflectSide;
 out vec3 light;
 out float elev;
 void main(){
   float aspect=projection.x,h=projection.y,t=projection.z,weather=projection.w;
   float phase=launch.w+t*.32;
   float drift=.011*sin(phase)+.004*sin(.51*t+phase*.71);
   float z=1./launch.y+.37*cos(.632*phase);
   vec3 p=a*launch.z;
   float y=p.y+.012*sin(phase*4.+p.x*1.3)+.009*wind.y;
   float yaw=.056*sin(phase);
   float x=p.x*cos(yaw)+p.z*sin(yaw);
   float X=(launch.x+drift-.5)*aspect*z+x+wind.x*.124;
   float Z=z+p.z*cos(yaw)-p.x*sin(yaw);
   float Y=y*reflectSide;
   gl_Position=vec4(X*2./aspect,(1.-2.*h)*Z-2.*(1.-Y),(Z*.014-.9)*Z,Z);
   vec3 n=normalize(normal);
   float lambert=max(0.,dot(n,normalize(vec3(.76,.70,-.24))));
   float top=smoothstep(.42,.86,n.y);
   vec3 ice=mix(vec3(.33,.59,.71),vec3(.71,.81,.87),lambert);
   light=mix(ice,vec3(.995,.986,.971),top);
   light=mix(light,vec3(.98,.96,.904),lambert*.24*(1.-weather*.8));
   light=mix(light,vec3(.837,.888,.932),.12+.30*smoothstep(13.,53.,z));
   elev=y;
 }`;
 const fragment=`#version 300 es
 precision highp float;
 uniform float reflectSide;
 uniform vec4 projection;
 in vec3 light;
 in float elev;
 out vec4 pixel;
 void main(){
   if(elev<0.)discard;
   float d=fract(sin(dot(gl_FragCoord.xy,vec2(.0291,2.21)))*999.9);
   if(reflectSide<0.){
     float w=sin(gl_FragCoord.y*1.67+projection.z*3.7+d*1.4);
     pixel=vec4(mix(vec3(.225,.372,.50),light,.51),max(0.,.31+.13*w)*exp(-elev*5.));
   }else{
     vec3 c=mix(light*.69,light,smoothstep(0.,.084,elev));
     pixel=vec4(c+.046*(d-.5),.984);
   }
 }`;
 const prog=gl.createProgram();
 for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(kind);gl.shaderSource(sh,code);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(prog,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const buf=[],v=gl.createVertexArray(),id=gl.createBuffer();
 let seed=87452;
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const triangle=(a,b,c,l)=>{
   const [vx,vy,vz]=a.map((f,i)=>b[i]-f),[wx,wy,wz]=a.map((f,i)=>c[i]-f);
   const n=[vy*wz-vz*wy,vz*wx-vx*wz,vx*wy-vy*wx];
   const d=Math.hypot(...n)||1;
   const normal=n.map(e=>e/d);
   for(const p of [a,b,c])buf.push(...p,...normal,...l);
 };
 for(const l of [[.293,.029,.53,0],[.34,.022,.71,17],[.488,.032,.57,42],[.826,.026,.70,6],[.956,.043,.76,12],[.414,.060,.65,21],[.914,.077,.44,16],[.80,.051,.265,22],[.53,.075,.29,31]]){
   const N=22,bottom=[],cap=[],middle=[],rise=.19+r()*.14;
   for(let i=0;i<N;i++){
    const a=i*2*Math.PI/N,f=.79+r()*.24+.08*Math.sin(3*a+l[3]);
    const x=Math.cos(a)*f,z=Math.sin(a)*f*.47;
    bottom.push([x*1.13,-.065,z*1.13]);
    middle.push([x,.083+r()*.027,z]);
    cap.push([x*.83,rise*(.71+.17*x+.30*r()),z*.78]);
   }
   for(let i=0;i<N;i++){
    const j=(i+1)%N;
    for(const [u,w] of [[bottom,middle],[middle,cap]]){
      triangle(u[i],w[i],u[j],l);triangle(u[j],w[i],w[j],l);
    }
    triangle(cap[j],cap[i],[.14,rise*1.02,-.06],l);
   }
 }
 gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,id);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(buf),gl.STATIC_DRAW);
 for(const [ix,sz,off] of [[0,3,0],[1,3,12],[2,4,24]]){
  gl.enableVertexAttribArray(ix);gl.vertexAttribPointer(ix,sz,gl.FLOAT,false,40,off);
 }
 gl.bindVertexArray(null);
 const m=gl.getUniformLocation(prog,'projection'),w=gl.getUniformLocation(prog,'wind'),s=gl.getUniformLocation(prog,'reflectSide');
 return (asp,h,t,degree,x,y)=>{
  gl.useProgram(prog);gl.bindVertexArray(v);
  gl.uniform4f(m,asp,h,t,degree);gl.uniform2f(w,x,y);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  for(const side of [-1,1]){
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(s,side);gl.drawArrays(gl.TRIANGLES,0,buf.length/10);
  }
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
 };
}

function setup(canvas,img){
 const gl=canvas.getContext('webgl2',{alpha:false,depth:true,stencil:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});
 if(!gl)return null;
 const program=gl.createProgram(),parts=[],textures=[];
 function add(kind,src){
   const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);parts.push(s);
 }
 add(gl.VERTEX_SHADER,vs);add(gl.FRAGMENT_SHADER,fs);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 for(const p of parts)gl.deleteShader(p);
 const u={};
 for(const k of 't aspect look horizon cold portrait res softness sky rng'.split(' '))u[k]=gl.getUniformLocation(program,k);
 function tex(index,repeat){
  const id=gl.createTexture();textures.push(id);
  gl.activeTexture(gl.TEXTURE0+index);gl.bindTexture(gl.TEXTURE_2D,id);
  for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 }
 tex(0,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(u.sky,0);
 const random=new Uint8Array(512*512);let seed=937654;
 for(let i=0;i<random.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;random[i]=seed>>>24}
 tex(1,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,random);gl.uniform1i(u.rng,1);
 const floes=ice(gl);
 return {
  draw(t,x,y,cold,h,portrait,blur){
   gl.useProgram(program);
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.uniform1f(u.t,t);gl.uniform1f(u.aspect,canvas.width/canvas.height);gl.uniform2f(u.look,x,y);
   gl.uniform2f(u.res,canvas.width,canvas.height);gl.uniform1f(u.horizon,h);
   gl.uniform1f(u.softness,blur);gl.uniform1f(u.portrait,portrait);gl.uniform1f(u.cold,cold);
   gl.drawArrays(gl.TRIANGLES,0,3);
   if(canvas.width/canvas.height<3.4)floes(canvas.width/canvas.height,h,t,cold,x,y);
  },
  dispose(){
    for(const tr of textures)gl.deleteTexture(tr);
    gl.deleteProgram(program);
  }
 };
}
// One reusable context. Render on demand if the visitor prefers less motion.
let surface,globe,acquire;
function mount(host,url,{small=false,frost=false,still=false}={}){
 if(!surface){
   surface=document.createElement('canvas');surface.setAttribute('aria-hidden','true');
   const img=new Image();img.src=url;
   acquire=img.decode().then(()=>{globe=setup(surface,img)}).catch(e=>console.warn('Static landscape:',e.message));
 }
 host.prepend(surface);host.style.setProperty('--landscape','url("'+url+'")');
 const mist=document.createElement('canvas');mist.className='wind';mist.setAttribute('aria-hidden','true');host.append(mist);
 const air=mist.getContext('2d');
 let width=1,height=1,ratio=1,t=0,x=0,y=0,tx=0,ty=0,cold=frost?1:0,paused=still;
 let raf=0,last=0,dead=false,visible=true,dirty=true;
 let seed=7483;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const motes=Array.from({length:240},()=>({x:rnd(),y:rnd(),s:rnd(),p:rnd()*8,r:rnd()**2}));
 function adjust(){
   width=Math.max(host.clientWidth,1);height=Math.max(host.clientHeight,1);
   ratio=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1710000/(width*height)));
   surface.width=Math.round(width*ratio);surface.height=Math.round(height*ratio);
   mist.width=surface.width;mist.height=surface.height;dirty=true;go();
 }
 function pointer(e){
   if(paused||e.pointerType==='touch')return;
   tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;go();
 }
 function stream(){
   air.clearRect(0,0,mist.width,mist.height);
   air.save();air.scale(ratio,ratio);air.fillStyle='white';
   const n=Math.round((small?22:51)*(1+3*cold)*Math.min(1,width/970+.26));
   for(let i=0;i<n;i++){
     const p=motes[i],a=(p.x+.03*p.r*x-t*(.014+.031*p.s)+Math.sin(t*.75+p.p)*.017)%1;
     const b=(p.y+t*(.019+.036*p.s)*(.68+.87*cold)+.033*p.r*y+Math.cos(t*.92+p.p)*.016)%1;
     const cx=(a<0?a+1:a)*width,cy=(b<0?b+1:b)*height;
     air.globalAlpha=(.45+.43*Math.sin(p.p+.92*t))*(.62+.29*cold);
     const size=(.47+2.25*p.r)*(small?.71:1)*(.65+.48*cold);
     air.beginPath();air.ellipse(cx,cy,size*1.17,size*.89,-.65,0,6.28319);air.fill();
   }
   air.restore();
 }
 function paint(){
   const phone=width<700&&width/height<1.06;
   if(globe){
    globe.draw(t,Math.cos(.17*t)*.12+x*.61,Math.sin(t*.222)*.19+y*.48,cold,small?.56:phone?.502:.478,phone?1:0,small?1.55:0);
    host.classList.add('has-motion');
   }
   stream();
 }
 function frame(time){
   raf=0;if(dead||!visible||document.hidden)return;
   if(!dirty&&last&&time-last<32){go();return}
   const dt=Math.min(.095,last?(time-last)/1000:0);last=time;
   if(!paused)t+=dt;
   x+=(tx-x)*(1-Math.exp(-dt*3));y+=(ty-y)*(1-Math.exp(-dt*3));
   const f=frost?1:0;
   cold=paused?f:cold+(f-cold)*(1-Math.exp(-dt*2.1));
   paint();dirty=false;
   if(!paused)go();
 }
 function go(){if(!dead&&!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
 function wake(){if(!document.hidden){last=0;dirty=true;go()}}
 const observer=new ResizeObserver(adjust);observer.observe(host);
 const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake()});
 visibility.observe(host);
 addEventListener('pointermove',pointer,{passive:true});
 document.addEventListener('visibilitychange',wake);
 acquire.then(()=>{if(!dead){dirty=true;go()}});
 adjust();
 return {
  pause(stop){paused=stop;dirty=true;go()},
  snow(on){frost=on;dirty=true;go()},
  destroy(){dead=true;cancelAnimationFrame(raf);observer.disconnect();visibility.disconnect();surface.remove();mist.remove();
    removeEventListener('pointermove',pointer);document.removeEventListener('visibilitychange',wake)}
 };
}
return {mount};
})();
