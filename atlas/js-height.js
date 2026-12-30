/* One vertical scale for the wall, catalog, comparison and model exports.
   The camera booth deliberately keeps its own perspective and posing controls. */
window.PenguinScale=(()=>{
'use strict';
const bounds=window.PenguinBounds;
const groupRef='https://www.asoc.org/learn/rockhopper-penguins/';
const shared=b=>b.slug==='southern-rockhopper'||b.slug==='eastern-rockhopper';
const range=b=>shared(b)?'45–55':b.height;
function cm(b){
 const [low,high=low]=range(b).split('–').map(Number);
 return Math.round((low+high)/2)
}
const mark=b=>shared(b)?'*':'';
const widthInCm=b=>{
 const [,,top,base,,w,,,rotated]=bounds[b.slug];
 return cm(b)*Math.max(w/(base-top),rotated)
};
const orbitWidth=b=>cm(b)*Math.max(bounds[b.slug][6],widthInCm(b)/cm(b));
const order=(a,b)=>cm(b)-cm(a)||a.idx-b.idx;
const fmt=v=>Number(v.toFixed(5));
function art(b,asset,esc,name,loading){return cutout(b,asset,esc,name,loading,true)}
function cutout(b,asset,esc,name,loading='eager',drawing=false){
 const [w,h,top,base,cx]=drawing?bounds[b.slug][10]||bounds[b.slug]:bounds[b.slug],n=base-top,path=(drawing?'reunion/':'plates/')+b.slug+'.webp';
 const pos='--crop-h:'+fmt(100*h/n)+'%;--crop-b:'+fmt(100*(base-h)/n)+'%;--crop-x:'+fmt(-100*cx/w)+'%';
 return '<img class="booth-bird" draggable="false" data-file="'+path+'" src="'+asset(path)+'" loading="'+loading+'" alt="'+esc(name)+'" width="'+w+'" height="'+h+'" style="'+pos+'">'
}
function frame(sprite,id,i,centred=true){
 const f=bounds[id][7],top=f[2*i],foot=f[2*i+1];
 // Recenter the visible silhouette in narrow columns. In the individual
 // viewer the camera stays on the same fixed axis as its WebGL counterpart.
 if(centred)sprite.style.transform='translateX('+fmt(-100*bounds[id][9][i]/380)+'%)';
 sprite.style.height=fmt(46000/(foot-top))+'%';
 sprite.style.bottom=fmt(100*(foot-460)/(foot-top))+'%';
}
function ticks(max,unit,step=30){
 let html='';
 for(let cm=0;cm<=max;cm+=step){
  html+='<span class="graduation" style="bottom:'+fmt(cm*unit)+'px"><span>'+cm+'</span></span>';
 }
 return html
}
// The same pixels/cm value must fit every row, including fully extended
// flippers and all turn angles. Only the inter-bird space is distributed.
function plan(width,height,one,zoom,en){
 const w=width,h=height,phone=w<720,compact=w<1050||h<490;
 const latin=one?w>620:w>=1180&&h>=600;
 const small=w<370,top=phone?24:36,tail=(phone?one?52:38:latin?70:en?52:44)+(en&&latin?26:0);
 const pad=small?5:phone?8:w<1000?17:Math.min(w*.036,68);
 const margin=phone?24:36,span=w-pad*2-margin-2;
 const counts=one?[19]:w>=1100||w>=916&&h<740?[9,10]:w>=765?[6,6,7]:w>=357?[4,5,5,5]:[3,4,4,4,4];
 const birds=window.Atlas.species.slice().sort(order);
 let index=0;
 const groups=counts.map(n=>{
  const row=birds.slice(index,index+n);index+=n;
  return {row,max:cm(row[0])}
 });
 const gap=phone?(small?4:5):compact?9:13;
 const minHeight=phone?.99:compact?1.39:1.7;
 const total=groups.reduce((sum,g)=>sum+g.max,0);
 const spare=phone?4:10;
 const byHeight=(h-counts.length*(tail+top)-spare)/total;
 const labelWidth=b=>{
  const latinMin=latin?Math.min(141,Math.max(92,b.scientific.length*5.55)):0;
  const zh=phone?(small?11:12):compact?13:15;
  return Math.max(latinMin,en?(phone?62:92):Math.min(zh*b.name.length+6,phone?74:118),phone?54:72)
 };
 const floor=b=>{
  if(en&&w>=357&&w<390){
   if(b.slug.endsWith('rockhopper'))return 68;
   if(b.slug==='galapagos')return 58;
   if(b.slug==='little')return 43
  }
  if(!en&&b.slug==='galapagos'&&w>=388&&w<725)return Math.ceil(7*Math.min(13,w*.0302))+4;
  return Math.min(labelWidth(b),span/Math.max(...counts)-1)
 };
 const need=(row,u)=>row.map(b=>Math.max(floor(b),widthInCm(b)*u+gap));
 let unit;
 if(one){
  unit=Math.min(6.5,Math.max(2.15,byHeight),Math.max(2.7,span/112));
 }else{
  let lo=0,hi=6.5;
  for(let i=0;i<15;i++){
   const x=(lo+hi)/2;
   if(groups.some(g=>need(g.row,x).reduce((a,b)=>a+b,0)>span))hi=x;
   else lo=x
  }
  unit=Math.min(lo,Math.max(minHeight,byHeight));
 }
 unit*=zoom;
 const scaled=one?Math.max(span,...groups.map(({row})=>row.reduce((acc,b)=>acc+Math.max(labelWidth(b)+gap,widthInCm(b)*unit+unit*9),0))):Math.max(1,zoom)*span;
 for(const g of groups){
  const sizes=one?g.row.map(b=>Math.max(labelWidth(b)+gap,widthInCm(b)*unit+unit*9)):need(g.row,unit);
  const extra=(scaled-sizes.reduce((a,b)=>a+b,0))/sizes.length;
  g.widths=sizes.map(v=>v+Math.max(0,extra))
 }
 const content=total*unit+groups.length*(top+tail);
 const padding=Math.max(0,(h-content)/(groups.length*2));
 return {groups,latin,phone,compact,pad,margin,unit,scaled,top,tail,padding,content}
}
function mount(o){
 const {root,birds,t,nameOf,smallName,turnTile,asset,esc,getZoom,setZoom,getLine,setLine}=o;
 const one=s=>root.querySelector(s);
 const shell=one('.wall-scroll'),stage=one('.scale-stage'),rowButton=one('[data-do="line-mode"]');
 const en=t(false,true);
 const items=new Map();
 for(const b of birds){
  const link=document.createElement('a');
  link.className='wall-spec height-spec'+(b.slug==='emperor'?' hero-spec':'');
  link.href='#model/'+b.slug;link.dataset.id=b.slug;link.dataset.cm=cm(b);
  const label=nameOf(b)+' · '+cm(b)+' cm'+mark(b)+' · '+t('查看 3D 标本','Open model');
  link.setAttribute('aria-label',label);
  link.title=nameOf(b)+' · '+range(b)+' cm'+mark(b)+' · '+b.scientific;
  const short=smallName(b);
  link.innerHTML='<span class="height-tag" aria-hidden="true">'+cm(b)+'<small> cm'+mark(b)+'</small></span>'+
   '<span class="wall-bird measured">'+cutout(b,asset,esc,nameOf(b))+'</span>'+
   '<span class="species-label"><b>'+esc(short)+'</b><i>'+b.scientific.split(' ').map(k=>'<span>'+k+'</span>').join(' ')+'</i></span>';
  turnTile(link,b.slug);
  const illuminate=()=>{
   const row=link.closest('.scale-row');
   row.style.setProperty('--guide',link.style.getPropertyValue('--bird-h'));
   row.classList.add('reading-scale')
  };
  const leave=()=>link.closest('.scale-row')?.classList.remove('reading-scale');
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')illuminate()});
  link.addEventListener('focus',illuminate);
  link.addEventListener('blur',leave);link.addEventListener('pointerleave',leave);
  items.set(b.slug,link)
 }
 let last='',raf=0;
 function arrows(){
  const end=shell.scrollWidth-shell.clientWidth;
  one('[data-do="line-prev"]').disabled=shell.scrollLeft<2;
  one('[data-do="line-next"]').disabled=shell.scrollLeft>end-2
 }
 function render(){
  const w=shell.clientWidth,h=shell.clientHeight,line=getLine(),zoom=getZoom();
  const key=[w,h,line,zoom].join('/');
  if(key===last||!w||!h)return;
  last=key;
  const active=document.activeElement?.closest('.height-spec')?.dataset.id;
  const p=plan(w,h,line,zoom,en);
  const {unit,scaled,top,tail,pad,margin,padding}=p;
  root.classList.toggle('single-line',line);
  root.classList.toggle('short-plate',!p.latin);
  root.classList.toggle('compact-plate',p.compact);
  stage.style.cssText='--axis:'+margin+'px;--tag:'+top+'px;--tail:'+tail+'px;--marg:'+pad+'px;width:'+fmt(scaled+2*pad+margin)+'px;min-height:'+Math.floor(h)+'px';
  rowButton.setAttribute('aria-pressed',line);
  rowButton.querySelector('span').textContent=line?t('看全图','Fit all'):t('排成一行','One row');
  one('#wallPct').textContent=Math.round(zoom*100)+'%';
  one('[data-do="wall-minus"]').disabled=zoom<=.7;
  one('[data-do="wall-plus"]').disabled=zoom>=2.5;
  const rows=p.groups.map(({row,max,widths})=>{
   const box=document.createElement('div');
   box.className='scale-row';box.style.height=fmt(max*unit+top+tail)+'px';
   box.style.marginBlock=fmt(padding)+'px';
   box.style.setProperty('--range-h',fmt(max*unit)+'px');
   const topTick=Math.floor(max/30)*30;
   box.innerHTML='<div aria-hidden="true" class="scale-axis">'+ticks(max,unit)+'<div class="ruler-rod" style="height:'+fmt(unit*topTick)+'px;--tenth:'+fmt(unit*10)+'px"></div></div>';
   row.forEach((b,i)=>{
    const el=items.get(b.slug);
    el.style.width=fmt(widths[i])+'px';
    el.style.setProperty('--bird-h',fmt(cm(b)*unit)+'px');
    box.append(el)
   });
   return box
  });
  stage.replaceChildren(...rows);
  if(active)items.get(active)?.focus({preventScroll:true});
  arrows()
 }
 function resize(){cancelAnimationFrame(raf);raf=requestAnimationFrame(render)}
 const observer=new ResizeObserver(resize);observer.observe(shell);
 shell.addEventListener('scroll',arrows,{passive:true});
 function step(dir){
  shell.scrollBy({left:dir*shell.clientWidth*.73,behavior:o.smooth()})
 }
 function update(key){
  if(key==='line-prev'||key==='line-next')return step(key==='line-prev'?-1:1);
  const previous=getZoom(),oldWidth=shell.scrollWidth,oldHeight=shell.scrollHeight;
  const fracX=(shell.scrollLeft+shell.clientWidth/2)/oldWidth,fracY=(shell.scrollTop+shell.clientHeight/2)/oldHeight;
  if(key==='line-mode')setLine(!getLine());
  const reset=key==='line-mode'||key==='wall-reset';
  const z=reset?1:Math.round((previous+(key==='wall-plus'?.2:-.2))*10)/10;
  setZoom(Math.min(2.5,Math.max(.7,z)));
  if(key==='wall-reset')items.forEach(el=>el.resetPose());
  render();
  shell.scrollLeft=reset?0:fracX*shell.scrollWidth-shell.clientWidth/2;
  shell.scrollTop=reset?0:fracY*shell.scrollHeight-shell.clientHeight/2;
  arrows()
 }
 render();
 return {update,dispose(){cancelAnimationFrame(raf);observer.disconnect();shell.removeEventListener('scroll',arrows);items.forEach(el=>el.disposePose?.())}}
}
// The poster uses the rendered plates and their measured alpha bounds.
// It never depends on viewport, screen density, zoom, or the current 3D view.
async function poster(asset,en=false){
 const all=window.Atlas.species.slice().sort(order);
 const choice=(zh,eng)=>en?eng:zh;
 const load=async path=>{
  const im=new Image();im.src=asset(path);await im.decode();return im
 };
 const [logo,...portraits]=await Promise.all([load('icons/penguin.png'),...all.map(b=>load('plates/'+b.slug+'.webp'))]);
 await document.fonts.ready;
 const canvas=document.createElement('canvas');
 const unit=3.14,W=1920,H=1080;
 canvas.width=W*2;canvas.height=H*2;
 const g=canvas.getContext('2d',{alpha:false});
 g.scale(2,2);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const sans='"Jakarta","Atlas SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif',serif='"Jakarta","Atlas SC",sans-serif';
 const ink='#12294a',gold='#914a22',aqua='#2b5376',muted='#455f80';
 function type(value,x,y,size,color,align='left',weight='400',face=sans,maxW=1850){
  g.fillStyle=color;g.font=weight+' '+size+'px '+face;g.textAlign=align;
  g.fillText(value,x,y,maxW)
 }
 function line(x,y,end,bottom,color,width=1,dash=[]){
  g.save();g.beginPath();g.moveTo(x,y);g.lineTo(end,bottom);
  g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.restore()
 }
 const bg=g.createLinearGradient(0,0,0,H);
 bg.addColorStop(0,'#faf9f3');bg.addColorStop(.45,'#e8f1f7');bg.addColorStop(1,'#fbfaf7');
 g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.beginPath();g.arc(95,56,34,0,Math.PI*2);g.fillStyle='#234460';g.fill();
 g.drawImage(logo,70,30,50,50);
 type(choice('世界企鹅身高图鉴','Penguin heights of the world'),149,68,38,ink,'left','600');
 type(choice('P E N G U I N   A T L A S','F I E L D   P L A T E'),en?710:487,66,15,aqua,'left','500');
 type(choice('6 属   /   19 种','6 genera   /   19 species'),1857,49,21,gold,'right','500');
 type(choice('成鸟参考身高   ·   单位 cm','Adult reference heights in cm'),1857,81,17,muted,'right');
 line(64,110,1856,110,'#81a8d768');
 function row(start,n,baseY){
  const list=all.slice(start,start+n);
  const left=111,end=W-60;
  const w=list.map(b=>{
   const [,,top,bottom,,width]=bounds[b.slug];
   const tag=en?b.en.replace(/ Penguin$/,''):b.name;
   g.font='600 '+(en?18:21)+'px '+sans;
   return Math.max(width*cm(b)*unit/(bottom-top)+18,Math.min(g.measureText(tag).width+9,188),131)
  });
  const gap=(end-left-w.reduce((a,b)=>a+b,0))/n;
  const topLine=baseY-Math.floor(cm(list[0])/30)*30*unit;
  const haze=g.createLinearGradient(0,topLine-40,0,baseY+65);
  haze.addColorStop(0,'#c7e2ff00');haze.addColorStop(.8,'#8dc6fc45');
  haze.addColorStop(.85,'#bddfff75');haze.addColorStop(1,'#a8cdff00');
  g.fillStyle=haze;g.fillRect(0,topLine-40,W,baseY-topLine+105);
  line(left,topLine,left,baseY,'#799cca9f');
  for(let tick=0;tick<=cm(list[0]);tick+=10){
   const y=baseY-tick*unit;
   if(tick%30===0){
    line(left,y,end,y,tick===0?'#4376bc87':'#608ec452',1,tick===0?[]:[5,4]);
    type(String(tick),left-12,y+6,16,'#425e7f','right')
   }
   line(left,y,left+(tick%30===0?14:7),y,'#5182bfc9')
  }
  let cursor=left;
  list.forEach((b,i)=>{
   const colWidth=w[i]+gap,x=cursor+colWidth/2;
   const [pw,ph,top,foot,cx,visible]=bounds[b.slug];
   const h=unit*cm(b),px=h/(foot-top),z=baseY-h;
   g.save();
   g.translate(x,baseY);g.scale(visible*px*.58,Math.max(7,h*.042));
   const shade=g.createRadialGradient(0,0,0,0,0,1);
   shade.addColorStop(0,'#26498269');shade.addColorStop(1,'#3f609c00');
   g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
   g.drawImage(portraits[start+i],x-cx*px,baseY-foot*px,pw*px,ph*px);
   line(x-18,z-8,x+18,z-8,'#d87526aa',1);
   type(cm(b)+' cm'+mark(b),x,z-17,21,gold,'center','500');
   const common=en?b.en.replace(/ Penguin$/,''):b.name;
   type(common,x,baseY+31,en?18:21,ink,'center','600',sans,colWidth-6);
   const [genus,species]=b.scientific.split(' ');
   type(genus,x,baseY+55,17.5,'#3f5b82','center','italic',serif,colWidth-9);
   type(species,x,baseY+74,17.5,'#3f5b82','center','italic',serif,colWidth-9);
   cursor+=colWidth;
  })
 }
 row(0,9,554);row(9,10,903);
 line(64,1003,1856,1003,'#81a8d768');
 type(choice('所有企鹅按相同比例绘制。身高为区间时，取中点并四舍五入到厘米。','All birds use one scale. Height ranges are shown at their midpoint rounded to a centimetre.'),64,1033,16,muted);
 type(choice('＊东、西跳岩企鹅共用南跳岩企鹅 45–55 cm 的身高范围，图示取 50 cm。','* Eastern and Western Rockhoppers use the Southern Rockhopper height range of 45–55 cm, shown at 50 cm.'),64,1059,16,muted);
 type(choice('身高资料   Penguins International  ·  ASOC','Heights   Penguins International  ·  ASOC'),1856,1033,16,muted,'right');
 type(choice('企鹅大全   /   PenguinTeo   ·   Tripo H3.5 三维示意','Penguin Atlas   /   PenguinTeo   ·   Tripo H3.5 models'),1856,1059,16,aqua,'right');
 const blob=await new Promise(done=>canvas.toBlob(done,'image/png'));
 if(!blob)throw Error('Unable to encode height plate');
 return blob
}

return {cm,range,shared,groupRef,mark,cutout,art,frame,order,widthInCm,orbitWidth,mount,poster};
})();
