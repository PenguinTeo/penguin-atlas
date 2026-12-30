/* Penguin Atlas · A local photo booth. The images are transparent, independently
   photographed-style figures. Coordinates are in thousandths of the frame. */
window.PenguinBooth=(()=>{
'use strict';
const S={
 // Head anchor, sole anchor, lower edge and relative size in smaller gatherings.
 emperor:[.48,.091,.462,.987,1.18], king:[.475,.146,.563,.987,1.08],
 adelie:[.702,.147,.35,.967,.79], chinstrap:[.306,.11,.415,.97,.8],
 gentoo:[.646,.151,.41,.963,.86], little:[.438,.16,.487,.978,.52],
 african:[.445,.115,.486,.993,.76], galapagos:[.744,.181,.46,.945,.65],
 humboldt:[.412,.119,.526,.987,.76], magellanic:[.604,.111,.46,.979,.77],
 'yellow-eyed':[.62,.088,.525,.986,.83], macaroni:[.487,.154,.478,.984,.79],
 royal:[.578,.144,.38,.981,.78], fiordland:[.404,.148,.491,.986,.68],
 snares:[.562,.123,.551,.98,.7], 'erect-crested':[.507,.188,.51,.977,.73],
 'northern-rockhopper':[.405,.186,.406,.977,.7],
 'southern-rockhopper':[.624,.177,.61,.988,.64], 'eastern-rockhopper':[.335,.146,.561,.97,.64]
};
const ids=Object.keys(S), [E,K,A,C,G,L,F,P,H,M,Y,B,R,I,N,T,U,W,D]=ids;
const stages=['iceblue','aurora','cove'];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const copy=v=>JSON.parse(JSON.stringify(v));
const ratio=state=>state.square?1:2;
const data={};
const inflight=new Map();
let session;

// Full groups have carefully composed sight lines. Points use the centre of
// the head and the foot line to keep the tilted birds aligned with neighbours.
const fullFrames=[
 [
  [G,131,368,654],[M,214,301,620],[Y,312,245,607],[K,403,197,646],
  [E,522,140,662],[F,640,257,600],[T,752,292,633],[C,853,323,646],
  [A,106,519,782],[B,192,452,770],[R,289,412,764],[N,401,397,764],
  [I,611,410,755],[H,704,449,755],[D,816,455,746],[W,918,509,761],
  [P,326,599,851],[L,481,608,905],[U,637,568,873]
 ],
 [
  [G,80,289,932],[Y,228,212,844],[K,341,169,822],[E,486,148,846],
  [M,641,207,871],[A,760,272,829],[C,884,287,898],
  [F,127,502,1106],[B,246,459,1114],[R,377,400,1104],[N,509,414,940],
  [I,663,459,1020],[T,790,476,1089],[H,923,498,1112],
  [W,256,665,1263],[P,90,778,1389],[L,448,763,1457],[U,645,711,1458],[D,882,743,1416]
 ],
 [
  [E,296,180,558],[K,697,191,562],
  [Y,224,233,576],[M,369,240,583],[F,622,249,581],[T,783,239,578],
  [R,436,315,605],[D,558,338,622],[G,162,336,630],[C,845,347,622],
  [B,178,456,694],[H,816,452,703],
  [A,253,527,779],[I,759,526,771],
  [W,325,575,841],[N,684,590,824],
  [P,411,662,904],[U,600,660,915],[L,498,724,968]
 ]
];
const squareFrames=[
 [
  [G,156,339,554],[Y,286,273,555],[K,409,234,555],[E,563,182,564],
  [F,726,271,556],[C,843,325,565],
  [M,212,420,656],[T,349,399,652],[N,509,351,653],[I,656,406,655],[H,798,411,655],
  [A,164,577,777],[B,277,531,762],[R,459,508,752],[U,632,536,769],[D,814,545,776],
  [P,340,673,870],[L,511,704,908],[W,775,674,895]
 ],
 [
  [G,104,262,708],[Y,225,182,639],[K,349,159,657],[E,479,141,658],
  [M,631,199,626],[A,781,232,660],[C,887,262,671],
  [F,109,411,835],[B,247,374,808],[R,378,337,795],[N,486,350,721],
  [I,650,389,774],[T,784,400,796],[H,893,465,851],
  [W,261,538,924],[D,860,553,1025],[P,96,634,1118],[U,610,658,1237],[L,361,743,1338]
 ],
 [
  [E,262,214,528],[K,718,232,530],
  [Y,167,283,520],[M,361,277,532],[F,629,288,534],[T,819,287,525],
  [R,422,380,570],[D,557,396,584],[G,141,397,597],[C,868,405,586],
  [B,144,485,655],[H,816,480,652],
  [A,222,563,727],[I,770,548,725],
  [W,265,629,805],[N,691,620,797],
  [P,369,701,895],[U,597,696,886],[L,483,787,957]
 ]
];
function fromHead([id,x,ey,y],a){
 const [cx,cy,fx,bottom]=S[id],h=(y-ey)/(bottom-cy);
 const w=h*data[id].ratio/a;
 return {id,x:x+(fx-cx)*w,y,h,flip:false}
}
function geometry(p,a){
 const [cx,cy,fx,bottom]=S[p.id],w=p.h*data[p.id].ratio/a;
 const rel=u=>p.flip?1-u:u, x=p.x-rel(fx)*w,y=p.y-bottom*p.h;
 return {x,y,w,h:p.h,headX:x+rel(cx)*w,headY:y+cy*p.h}
}
function constrain(p,a){
 const q=geometry(p,a);
 p.x+=clamp(q.headX,Math.min(135,q.w*.24),1000-Math.min(135,q.w*.24))-q.headX;
 const minY=Math.max(530,p.h*S[p.id][3]-2);
 const maxY=1000+Math.max(0,p.h*(S[p.id][3]-S[p.id][1])-100);
 p.y=clamp(p.y,minY,Math.max(minY,maxY));
 return p
}
function compose(state){
 const a=ratio(state),size=state.cast.length,square=state.square,m=state.pose;
 if(size===19)return (square?squareFrames:fullFrames)[m].map(pt=>fromHead(pt,a));
 // For nearly complete groups, keeping the original gaps gives the remaining
 // birds the same personal space. Smaller parties get a fresh composition.
 if(size>=16)return (square?squareFrames:fullFrames)[m].filter(([id])=>state.cast.includes(id)).map(pt=>fromHead(pt,a));
 const guests=state.cast.slice().sort((l,r)=>S[r][4]-S[l][4]);
 const rows=square?(size<=3?1:size<=7?2:size<=12?3:4):(size<=5?1:size<=12?2:3);
 const out=[],protectedFaces=[];
 let start=0;
 for(let row=0;row<rows;row++){
   const ct=Math.ceil((size-start)/(rows-row)),rear=rows-row-1,line=[];
   const fraction=rows===1?1:row/(rows-1);
   guests.slice(start,start+ct).forEach((id,k)=>k%2?line.push(id):line.unshift(id));
   start+=ct;
   const base=Math.min([0,740,546,408,306][rows],1430*a/ct);
   const step=Math.min(934/ct,(m===1?1.01:.84)*base/a);
   const tallest=Math.max(...line.map(id=>S[id][4]));
   const tier=line.map((id,i)=>{
    const t=i-(ct-1)/2,radial=ct===1?0:Math.abs(t)*2/(ct-1);
    const wiggle=(i+row)%3===0?9:(i+row)%3===1?-13:0;
    const scale=.44+.56*S[id][4]/tallest;
    const x=500+step*t+(ct<2?0:(rear%2?.065:rows>1?-.03:0)*step);
    let h=scale*base*(m===2?.79:1);
    let bottom=(rows===1?853:566+fraction*320)+(m===2?39:-33)*radial+wiggle;
    const head=S[id][3]-S[id][1];
    if(m===1){
      const anchor=rows===1?288:181+fraction*(rows===2?323:rows===3?466:546);
      h=Math.min(1535,base*(rows===1?1.82:1.44)*(.55+scale*.45),a*2050/ct);
      bottom=anchor+(1-scale)*146+43*radial+wiggle+head*h;
    }
    bottom=Math.max(527,bottom);
    return [id,x,bottom-h*head,bottom]
   });
   for(const [id,x,faceY,foot] of tier){
     // Test the actual feather silhouettes, not just rectangles. Displace a bird
     // a few pixels or reduce its projected size if it would hide another face.
     const p=fromHead([id,x,faceY,foot],a),startHeight=p.h;
     let best,loss=Infinity;
     const score=(candidate,penalty)=>{
       const q=geometry(candidate,a);
       const face=protectedFaces;
       let v=penalty;
       for(let j=0;j<face.length;j+=3){
         const u=face[j]-q.x,y=face[j+1]-q.y;
         if(u<0||y<0||u>=q.w||y>=q.h)continue;
         if(data[id].hit[((y*192/q.h|0)*144+(u*144/q.w|0))*4+3]>84)v+=face[j+2];
         if(v>=loss)return;
       }
       if(v<loss){best=candidate;loss=v}
     };
     const fit=(k,dx,dy)=>{
       const h=startHeight*k;
       const r=fromHead([id,x+dx,foot+dy-h*(S[id][3]-S[id][1]),foot+dy],a);
       const g=geometry(r,a),pad=m===1?-.195:.002;
       const left=12-g.w*(data[id].left-pad),right=988-g.w*(data[id].right+pad);
       const correction=clamp(g.x,left,right)-g.x;
       r.x+=correction;
       if(g.headX+correction<33||g.headX+correction>967||r.y<520||r.y>974&&m!==1||g.y<5)return;
       score(r,Math.abs(dx+correction)*.36+Math.abs(dy)*.33+180*Math.abs(1-k));
     };
     fit(1,0,0);
     if(loss>1){
       for(const k of [1,.94,.87,.79,.68,.58]){
         if(180*(1-k)>loss)break;
         for(const dx of [0,-.15,.15,-.30,.30])for(const dy of [0,28,-24,53])fit(k,dx*step,dy)
       }
     }
     const chosen=best||constrain(p,a);
     const q=geometry(chosen,a),r=q.h*.058;
     for(const [u,v,weight] of [[0,0,3200],[-.84,0,280],[.84,0,280],[0,-.86,245],[0,.91,245],[-.7,-.65,180],[.7,-.65,180],[-.65,.75,150],[.65,.75,150]]){
       protectedFaces.push(q.headX+u*r/a,q.headY+v*r,weight)
     }
     out.push(chosen)
   }
 }
 return out;
}
async function getImage(id,asset){
 if(data[id])return data[id];
 if(inflight.has(id))return inflight.get(id);
 const loading=(async()=>{
  const im=new Image();
  im.src=asset('reunion/'+id+'.webp');await im.decode();
  const ratio=im.naturalWidth/im.naturalHeight;
  const item={im,ratio};
  if(S[id]){
   const mask=document.createElement('canvas');
   mask.width=144;mask.height=192;
   const c=mask.getContext('2d',{willReadFrequently:true});
   c.drawImage(im,0,0,144,192);item.hit=c.getImageData(0,0,144,192).data;
   item.left=1;item.right=0;
   for(let j=0;j<144*192;j++)if(item.hit[4*j+3]>108){
     item.left=Math.min(item.left,(j%144)/144);
     item.right=Math.max(item.right,(1+j%144)/144)
   }
   // Pre-coloured alpha masks keep reflections and shadows inexpensive to redraw.
   const shade=document.createElement('canvas');shade.height=256;shade.width=Math.round(256*ratio);
   const sh=shade.getContext('2d');
   sh.drawImage(im,0,0,shade.width,256);sh.globalCompositeOperation='source-in';
   sh.fillStyle='#0b2239';sh.fillRect(0,0,shade.width,256);
   item.shade=shade;
   const reflection=document.createElement('canvas');reflection.height=288;reflection.width=Math.round(288*ratio);
   const rf=reflection.getContext('2d');
   rf.filter='blur(2.4px)';rf.drawImage(im,0,0,reflection.width,reflection.height);rf.filter='none';
   const fade=rf.createLinearGradient(0,288,0,100);
   fade.addColorStop(0,'#000');fade.addColorStop(.27,'#0008');fade.addColorStop(1,'#0000');
   rf.fillStyle=fade;rf.globalCompositeOperation='destination-in';rf.fillRect(0,0,reflection.width,288);
   item.reflection=reflection;
  }
  data[id]=item;return item;
 })();
 inflight.set(id,loading);
 try{return await loading}finally{inflight.delete(id)}
}
function pick(state,px,py){
 for(const p of state.figures.slice().reverse()){
  const q=geometry(p,ratio(state)),u=(px-q.x)/q.w,v=(py-q.y)/q.h;
  if(u<0||u>=1||v<0||v>=1)continue;
  if(data[p.id].hit[((v*192|0)*144+(p.flip?143-(u*144|0):u*144|0))*4+3]>35)return p
 }
 return null
}
function oval(c,x,y,w,h,opacity,tint='#061c31'){
 c.save();c.translate(x,y);c.scale(w,h);
 const paint=c.createRadialGradient(0,0,0,0,0,1);
 paint.addColorStop(0,tint);paint.addColorStop(.47,tint+'96');paint.addColorStop(1,tint+'00');
 c.globalAlpha=opacity;c.fillStyle=paint;c.fillRect(-1,-1,2,2);c.restore()
}
function finish(c,stage,w,h){
 const v=c.createRadialGradient(w*.5,h*.42,h*.3,w*.5,h*.42,Math.hypot(w*.53,h*.63));
 v.addColorStop(0,'rgba(12,30,46,0)');v.addColorStop(.65,'rgba(5,19,35,.035)');v.addColorStop(1,'rgba(3,11,22,.31)');
 c.fillStyle=v;c.fillRect(0,0,w,h);
 const glow=c.createRadialGradient(w*.12,h*.22,0,w*.12,h*.22,h*.52);
 glow.addColorStop(0,stage===1?'#91ffed10':'#ffc47c4a');
 glow.addColorStop(1,'#ffd38600');c.save();c.globalCompositeOperation='screen';
 c.fillStyle=glow;c.fillRect(0,0,w,h);c.restore()
}
function render(board,state,fast=false){
 const w=board.width,h=board.height,a=ratio(state),c=board.getContext('2d',{alpha:false});
 const env=state.stage, night=env===1, sand=env===2;
 const sky=data[stages[env]].im, targetW=sky.naturalHeight*a;
 const sx=(sky.naturalWidth-targetW)*(state.square?(night?.32:sand?.08:.155):.5);
 c.save();c.imageSmoothingQuality=fast?'low':'high';
 c.drawImage(sky,sx,0,targetW,sky.naturalHeight,0,0,w,h);
 const figures=state.figures.map(p=>{
  const q=geometry(p,a);
  return {...p,x:p.x*w/1000,y:p.y*h/1000,l:q.x*w/1000,t:q.y*h/1000,w:q.w*w/1000,h:q.h*h/1000};
 });
 for(const p of figures){
  const {x,y,l,t,h:bh,w:bw}=p;
  if(y-bh*.02>=h)continue;
  const im=data[p.id].reflection, leap=p.id===W?bh*.056:0;
  const floor=y+leap;
  const level=night?.48:sand?.25:.39;
  // Wet sand and ice soften the reflection away from the feet.
  c.save();c.translate(p.flip?2*x:0,2*floor);c.scale(p.flip?-1:1,-1);
  const li=p.flip?2*x-l-bw:l;
  c.globalAlpha=level;c.drawImage(im,li,t,bw,bh);
  c.restore();
  // A projected silhouette made with the actual bird alpha.
  c.save();c.translate(x,floor);c.transform(p.flip?-1:1,0,-(.16+x/w*.47),-.32,0,0);
  c.globalAlpha=night?.26:.21;
  c.drawImage(data[p.id].shade,p.flip?x-l-bw:l-x,t-y,bw,bh);c.restore();
  oval(c,x,floor-bh*.006,bh*.335,bh*.060,.47);
  oval(c,x,floor-bh*.004,bh*.215,bh*.021,leap?.28:.78);
 }
 for(const p of figures){
  const im=data[p.id].im,bh=p.h,bw=p.w;
  c.save();if(p.flip){c.translate(2*p.l+bw,0);c.scale(-1,1)}
  // Low opacity ambient occlusion separates closely packed neighbours.
  c.globalAlpha=.19;
  c.drawImage(data[p.id].shade,p.l+bh*.009,p.t+bh*.009,bw,bh);
  c.globalAlpha=1;
  if(night){
   if(!data[p.id].blue){
    const shade=document.createElement('canvas');shade.width=im.naturalWidth;shade.height=im.naturalHeight;
    const b=shade.getContext('2d');b.drawImage(im,0,0);b.globalCompositeOperation='source-atop';
    const v=b.createLinearGradient(0,0,0,shade.height);v.addColorStop(0,'#14498744');v.addColorStop(.52,'#0c3b6650');v.addColorStop(1,'#00173563');
    b.fillStyle=v;b.fillRect(0,0,shade.width,shade.height);
    data[p.id].blue=shade;
   }
   c.drawImage(data[p.id].blue,p.l,p.t,bw,bh);
  }else c.drawImage(im,p.l,p.t,bw,bh);
  c.restore()
 }
 finish(c,env,w,h);c.restore()
}

// A small session in memory lets the reader open a species card and come back
// without losing the arrangement. All files are created on the reader's device.
function mount(ui){
 const {main,asset,t,I,esc,toast,dialog,dismiss,closeIcon,modal,reduceMotion,smallName,nameOf,byId,birds,back}=ui;
 const $=(s,r=main)=>r.querySelector(s), $$=(s,r=main)=>Array.from(r.querySelectorAll(s));
 const initial=()=>({square:matchMedia('(max-width: 1024px) and (orientation:portrait)').matches,cast:ids.slice(),pose:0,stage:0,figures:[]});
 const history=session||(session={state:initial(),past:[],future:[],timer:false});
 let state=history.state,selected=null,drag,hover=null,ready=false,disposed=false,exposing=false,stopped,raf=0,sequence=0;
 const poses=()=>[t('全家福','Family'),t('挤一挤','Close-up'),state.cast.length===19?t('比个心','Heart'):t('远景','Scenic')];
 const places=[t('冰湾','Glacier'),t('极光','Aurora'),t('暖滩','Beach')];
 const motifs=[t('冰湾里的全家福','Glacier family portrait'),t('一起去看极光','Under the southern lights'),t('海浪追上我们之前','Before the tide comes in')];
 const name=id=>nameOf(byId[id]), short=id=>smallName(byId[id]);
 const button=(k,svg,label,cls='round',inside='')=>`<button type="button" data-lens="${k}" title="${label}" aria-label="${label}" class="${cls}">${svg?I(svg):''}${inside}</button>`;
 const group=(k,icon,label)=>button(k,icon,label,'plain','<span>'+label+'</span>');
 const flash=t('按下快门','Take photo');
 const hint=t('拖动企鹅排队，轻点调整大小和朝向','Drag to move a penguin. Select to resize or flip.');
 const count=()=>t(state.cast.length+' 只入镜',state.cast.length+(state.cast.length===1?' bird':' birds'));
 const scale=t('切换横幅与方形','Switch between wide and square');
 const dots=(n)=>Array.from({length:n},(_,j)=>`<i${j===state.pose?' class="now"':''}></i>`).join('');
 main.innerHTML=`<section class="booth ${state.square?'is-square':''}" aria-labelledby="booth-title">
 <div class="booth-top">
  ${group('back','prev',t('返回','Back'))}
  <h1 id="booth-title">${t('企鹅照相馆','Penguin photo booth')}</h1>
  <div class="booth-edits">
   ${button('undo','reset',t('撤销','Undo'),'tool')}
   ${button('redo','reset',t('重做','Redo'),'tool')}
   ${button('help','info',t('拍照指南','Tips'),'tool')}
  </div>
 </div>
 <div class="booth-glass" aria-busy="true">
  <canvas id="viewfinder" width="1440" height="720" tabindex="0" aria-label="${t('企鹅照相机取景框。回车键依次选择企鹅，方向键挪动，加减号缩放，空格键拍照。','Camera viewfinder. Press Enter to select a penguin, arrow keys to move, plus and minus to scale, and Space to capture.')}"></canvas>
  <div class="camera-error" role="status"><span class="loadring"></span>${t('企鹅集合中…','Gathering the penguins…')}</div>
  <div class="view-mark"><i></i><i></i><i></i><i></i></div>
  <button type="button" class="on-film" data-lens="cast" aria-label="${t('选择出镜企鹅','Choose penguins')}"><span></span><b>${count()}</b></button>
  ${button('aspect','',scale,'aspect',state.square?'1:1':'2:1')}
  <div class="bird-focus" hidden><span></span></div>
  <div class="timer-count" aria-live="polite" hidden></div>
 </div>
 <div class="booth-hint">
  <span class="booth-direct">${I('focus',15)}${hint}</span>
  <div class="booth-actions" hidden>
   <strong></strong>
   ${button('less','minus',t('缩小','Smaller'),'tool')}${button('more','plus',t('放大','Larger'),'tool')}
   ${group('flip','swap',t('转身','Flip'))}
   ${group('front','up',t('置前','Front'))}
   ${group('away','down',t('置后','Back'))}
   ${button('done','check',t('完成','Done'),'tool')}
  </div>
 </div>
 <div class="booth-console">
  <div class="backdrops" role="group" aria-label="${t('拍摄地点','Location')}">
   ${stages.map((id,i)=>`<button type="button" data-lens="stage-${i}" aria-pressed="${i===state.stage}" title="${places[i]}"><img src="${asset('reunion/'+id+'.webp')}" alt=""><span>${places[i]}</span></button>`).join('')}
  </div>
  <div class="shutter-tray">
   ${button('shoot','camera',flash,'shutter')}
   <div>${flash}</div>
  </div>
  <div class="camera-tools">
   ${button('pose','swap',t('换队形','Pose'),'director',`<span>${t('换队形','Pose')}</span><small>${dots(3)}</small>`)}
   ${button('cast','plus',t('选企鹅','Cast'),'director',`<span>${t('选企鹅','Cast')}</span>`)}
   ${button('timer','',t('倒计时 3 秒','3-second timer'),'director',`<b>3s</b><span>${t('定时','Timer')}</span>`)}
  </div>
 </div>
 <div class="booth-bottom">
  ${button('reset','reset',t('重新排队','Reset pose'),'plain',t('重新排队','Reset pose'))}
  <span>${t('AI 创作合影','AI-created portrait')}<b> · </b><span class="scene-slug"></span></span>
  <a class="plain current-bird" href="#home">${t('看全家福','All 19')}${I('next',15)}</a>
 </div>
 <div class="sr-only" aria-live="polite" id="camera-status"></div>
 </section>`;
 const booth=$('.booth'),glass=$('.booth-glass'),finder=$('#viewfinder'),focus=$('.bird-focus'),busy=$('.camera-error'),timerCount=$('.timer-count'),act=$('.booth-actions'),helper=$('.booth-direct'),shutter=$('.shutter');
 const lens=k=>$('[data-lens="'+k+'"]');
 const say=msg=>{$('#camera-status').textContent=msg};
 function update(){
  booth.classList.toggle('is-square',state.square);
  glass.setAttribute('aria-busy',!ready);
  busy.hidden=ready;
  lens('aspect').textContent=state.square?'1:1':'2:1';
  lens('undo').disabled=!history.past.length; lens('redo').disabled=!history.future.length;
  lens('timer').setAttribute('aria-pressed',history.timer);
  $('.on-film b').textContent=count();
  stages.forEach((k,i)=>lens('stage-'+i).setAttribute('aria-pressed',state.stage===i));
  $('.scene-slug').textContent=places[state.stage]+' · '+poses()[state.pose];
  $('small',lens('pose')).innerHTML=dots(3);
  shutter.disabled=!ready;
  updateFocus()
 }
 function updateFocus(){
  const p=state.figures.find(b=>b.id===(selected||hover));
  act.hidden=!selected;helper.hidden=!!selected;
  const link=$('.current-bird');
  link.href=selected?'#photo/'+selected:'#home';
  link.innerHTML=(selected?t('看实拍','Field photo'):t('看全家福','All 19'))+I('next',15);
  if(!p||exposing){focus.hidden=true;return}
  const q=geometry(p,ratio(state)),fwidth=glass.offsetWidth;
  focus.hidden=false;
  const sz=Math.round(clamp(q.h*glass.offsetHeight*.00021,28,108));
  focus.style.cssText='width:'+sz+'px;height:'+sz+'px;left:'+q.headX/10+'%;top:'+q.headY/10+'%;';
  const label=$('span',focus);
  label.textContent=short(p.id);
  focus.classList.toggle('below',q.headY/1000*glass.offsetHeight<sz*.5+47);
  const side=label.offsetWidth*.5+8;
  label.style.marginLeft=clamp(q.headX*fwidth/1000,side,fwidth-side)-q.headX*fwidth/1000+'px';
  if(selected){
   $('strong',act).textContent=short(selected);
   lens('more').disabled=p.h>=1580;
   lens('less').disabled=p.h<=95;
   lens('front').disabled=state.figures.at(-1)===p;
   lens('away').disabled=state.figures[0]===p;
  }
 }
 function redraw(fast=false){
  if(disposed||!ready)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  const width=Math.min(state.square?1500:2200,Math.max(820,Math.ceil(finder.clientWidth*dpr/2)*2));
  if(width!==finder.width||finder.height!==width/ratio(state)){
   finder.width=width;finder.height=width/ratio(state)
  }
  render(finder,state,fast)
 }
 function paint(fast=false){
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{redraw(fast);if(!disposed)updateFocus()})
 }
 const ro=new ResizeObserver(()=>paint());ro.observe(glass);
 async function start(){
  try{
   await Promise.all([...ids,...stages].map(k=>getImage(k,asset)));
   if(disposed)return;
   if(!state.figures.length)state.figures=compose(state);
   ready=true;update();redraw()
  }catch{
   if(disposed)return;
   busy.innerHTML=t('部分素材未能载入','Some images did not load')+button('retry','reset',t('重试','Retry'),'btn',t('重试','Retry'))
  }
 }
 function snapshot(next=state){
   history.past.push(copy(next));
   if(history.past.length>60)history.past.shift();
   history.future.length=0
 }
 function undo(redo=false){
   const src=redo?history.future:history.past,dest=redo?history.past:history.future;
   if(!src.length)return;
   dest.push(state);state=src.pop();history.state=state;
   selected=hover=null;update();paint()
 }
 function change(mutator,reflow=false){
  snapshot();mutator();
  if(reflow){state.figures=compose(state);selected=hover=null}
  update();paint()
 }
 function select(id){
  if(selected===id&&!hover)return;
  selected=id;hover=null;
  if(id)say(name(id));updateFocus()
 }
 function adjust(key){
  const p=state.figures.find(x=>x.id===selected);
  if(!p)return;
  change(()=>{
   const z=state.figures.indexOf(p);
   switch(key){
    case 'more':case 'less':{
      const q=geometry(p,ratio(state));
      p.h=clamp(p.h*(key==='more'?1.12:1/1.12),95,1580);
      if(p.y>1000)p.y+=q.headY-geometry(p,ratio(state)).headY;
      break
    }
    case 'flip':p.flip=!p.flip;break;
    case 'front':state.figures.splice(z,1);state.figures.push(p);break;
    case 'away':state.figures.splice(z,1);state.figures.unshift(p);break;
    case 'ArrowUp':p.y-=12;break;
    case 'ArrowDown':p.y+=12;break;
    case 'ArrowLeft':p.x-=12;break;
    case 'ArrowRight':p.x+=12;break
   }
   constrain(p,ratio(state))
  })
 }
 function pointer(e){
  const r=finder.getBoundingClientRect();
  return [(e.clientX-r.x)*1000/r.width,(e.clientY-r.y)*1000/r.height]
 }
 finder.onpointerdown=e=>{
  if(!ready||exposing||drag||e.button!==0)return;
  const [x,y]=pointer(e),p=pick(state,x,y);
  select(p?.id||null);
  if(!p)return;
  drag={id:e.pointerId,p,x,y,x0:p.x,y0:p.y};
  finder.setPointerCapture(e.pointerId);
  finder.classList.add('dragging')
 };
 finder.onpointermove=e=>{
  if(!ready||exposing)return;
  const [x,y]=pointer(e);
  if(!drag){
   if(e.pointerType!=='mouse')return;
   const k=pick(state,x,y)?.id;
   finder.classList.toggle('can-grab',!!k);
   if(!selected&&hover!==k){hover=k;updateFocus()}return
  }
  if(drag.id!==e.pointerId)return;
  const dx=x-drag.x,dy=y-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<3)return;
  if(!drag.moved){snapshot();drag.moved=true}
  drag.p.x=drag.x0+dx;drag.p.y=drag.y0+dy;
  constrain(drag.p,ratio(state));paint(true)
 };
 finder.onpointerleave=()=>{hover=null;updateFocus()};
 finder.onlostpointercapture=finder.onpointerup=finder.onpointercancel=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  finder.classList.remove('dragging');drag=null;update();paint()
 };
 function keyboard(e){
  if(disposed||!ready||modal.open||drag||e.altKey)return;
  if(e.key==='Escape'&&(selected||exposing)){
   e.preventDefault();e.stopImmediatePropagation();if(exposing)cancel();else select(null);return
  }
  if(exposing)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey);return}
  if(e.ctrlKey||e.metaKey||e.target!==finder)return;
  if(e.key==='Enter'){
   e.preventDefault();select(state.cast[(state.cast.indexOf(selected)+1)%state.cast.length]);
  }
  if(e.key===' '){e.preventDefault();take();return}
  if(e.key.startsWith('Arrow')||['+','=','-'].includes(e.key)){
    e.preventDefault();if(!selected)select(state.cast[0]);
    adjust(e.key==='-'?'less':e.key==='+'||e.key==='='?'more':e.key)
  }
 }
 document.addEventListener('keydown',keyboard,true);
 function tips(){
  const lines=[
   [t('谁来拍','The guest list'),t('点「选企鹅」邀请同伴。可以只留两三只，也能让 19 种企鹅一起入镜。','Choose Cast to invite just a pair or all nineteen.')],
   [t('怎么站','Posing'),t('点「换队形」轮换三种构图。拖动一只企鹅改变位置，轻点它就能缩放、转身和调整前后顺序。','Cycle through three poses. Drag a bird to move it, or select it to change its size, direction and layer.')],
   [t('怎么拍','The shutter'),t('点右上角切换横幅和方形取景。按快门后，可以保存无边框照片，或在明信片上写下题词。','Switch between wide and square at the top right. Press the shutter to save a print or make a postcard with your own caption.')],
   [t('键盘','Keyboard'),t('聚焦取景框后，用回车键依次选中企鹅，方向键移动，加减号缩放，空格键拍照。按 Esc 取消选择。','Focus the viewfinder and press Enter to cycle through the cast, arrows to move, + or − to resize, Space to shoot, and Esc to deselect.')]
  ];
  dialog(`<div class="dialogHead"><h2 id="dialog-title">${t('企鹅照相馆','Penguin photo booth')}</h2>${closeIcon()}</div>
   <dl>${lines.map(([x,y])=>'<dt>'+x+'</dt><dd>'+y+'</dd>').join('')}</dl>
   <p>${t('企鹅和场景均为 AI 创作。实际分布、体型与外形请参考野外实拍和物种资料。照片在本机生成，无需调用摄像头。','Birds and scenes are AI-created. Use the field guide for range, scale and identification. Photos are made on this device without camera access.')}</p>`,'booth-guide')
 }
 function cast(){
  let chosen=state.cast.slice();
  const full=t('全员','All 19'),five=t('随机 5 只','Random 5'),empty=t('清空','Clear');
  const tile=bird=>{
   const id=bird.slug,[x,y]=S[id];
   return `<button type="button" data-guest="${id}" aria-label="${name(id)}" aria-pressed="${chosen.includes(id)}">
    <div><img draggable="false" src="${asset('reunion/'+id+'.webp')}" style="--hx:${-x*100}%;--hy:${-y*100}%" alt=""><i>${I('check',12)}</i></div><span>${short(id)}</span></button>`
  };
  dialog(`<div class="dialogHead"><h2 id="dialog-title">${t('谁来合影？','Who’s in the photo?')}</h2>${closeIcon()}</div>
   <div class="guest-quick">${button('all','',full,'btn',full)}${button('random','',five,'btn',five)}${button('clear','',empty,'plain',empty)}</div>
   <div class="guest-grid">${birds.map(tile).join('')}</div>
   <div class="guest-apply"><span aria-live="polite"></span><button data-lens="apply" class="btn primary">${I('camera',17)}${t('集合','Assemble')}</button></div>`,'select-cast');
  const root=$('.guest-grid',modal),list=$$('[data-guest]',root);
  function refresh(){
   list.forEach(el=>el.setAttribute('aria-pressed',chosen.includes(el.dataset.guest)));
   $('.guest-apply span',modal).textContent=chosen.length?t('已选 '+chosen.length+' 种',chosen.length+' selected'):t('至少选一只企鹅','Choose at least one bird');
   $('[data-lens="apply"]',modal).disabled=!chosen.length;
  }
  for(const el of list)el.onclick=()=>{
   const id=el.dataset.guest;
   if(chosen.includes(id))chosen=chosen.filter(q=>q!==id);else chosen.push(id);
   refresh()
  };
  $('[data-lens="all"]',modal).onclick=()=>{chosen=ids.slice();refresh()};
  $('[data-lens="clear"]',modal).onclick=()=>{chosen=[];refresh()};
  $('[data-lens="random"]',modal).onclick=()=>{
   const pool=ids.slice();chosen=[];
   while(chosen.length<5)chosen.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
   refresh()
  };
  $('[data-lens="apply"]',modal).onclick=()=>{
    if(!chosen.length)return;
    dismiss();change(()=>{state.cast=chosen;state.pose=0},true);say(count())
  };
  refresh()
 }
 function cancel(){
  sequence++;clearTimeout(stopped);timerCount.hidden=true;exposing=false;
  glass.classList.remove('taking');shutter.setAttribute('aria-label',flash);
  shutter.title=flash;$('.shutter-tray>div').textContent=flash;updateFocus()
 }
 function take(){
  if(exposing){cancel();return}
  if(!ready||drag)return;
  exposing=true;const seq=++sequence;
  hover=null;updateFocus();
  function shutterRelease(){
   if(disposed||sequence!==seq)return;
   timerCount.hidden=true;glass.classList.add('taking');
   stopped=setTimeout(()=>{
    if(disposed||sequence!==seq)return;
    try{printPhoto()}catch{toast(t('照片生成失败，请重试。','Could not make the image. Please try again.'))}
    finally{cancel()}
   },reduceMotion.matches?1:260)
  }
  if(!history.timer){shutterRelease();return}
  const stop=t('取消拍照','Cancel timer');
  shutter.title=stop;shutter.setAttribute('aria-label',stop);$('.shutter-tray>div').textContent=stop;
  function tick(n){
   if(disposed||seq!==sequence)return;
   if(!n){shutterRelease();return}
   timerCount.hidden=false;timerCount.textContent=n;
   stopped=setTimeout(()=>tick(n-1),1000)
  }
  tick(3)
 }
 function printPhoto(){
  const blank=document.createElement('canvas');
  blank.width=state.square?1800:2400;blank.height=blank.width/ratio(state);
  render(blank,state);
  openPrint(ui,blank,{template:state.stage,title:motifs[state.stage],location:places[state.stage],total:state.cast.length,square:state.square})
 }
 booth.addEventListener('click',e=>{
  const k=e.target.closest('[data-lens]')?.dataset.lens;
  if(!k)return;
  if(k==='back'){back();return}
  if(exposing&&k!=='shoot'||drag)return;
  if(k==='help'){tips();return}
  if(k==='retry'){busy.textContent=t('企鹅集合中…','Gathering the penguins…');start();return}
  if(!ready)return;
  if(k.startsWith('stage-')){
    const i=+k.slice(6);
    if(i!==state.stage)change(()=>state.stage=i);
    return
  }
  switch(k){
   case 'undo':case 'redo':return undo(k==='redo');
   case 'aspect':return change(()=>{state.square=!state.square},true);
   case 'reset':return change(()=>{state.pose=0},true);
   case 'pose':
    change(()=>{state.pose=(state.pose+1)%3},true);say(poses()[state.pose]);return;
   case 'more':case 'less':case 'front':case 'away':case 'flip':return adjust(k);
   case 'timer':history.timer=!history.timer;update();return;
   case 'cast':return cast();
   case 'shoot':return take();
   case 'done':return select(null);
  }
 });
 update();start();
 return ()=>{
  disposed=true;sequence++;ro.disconnect();cancelAnimationFrame(raf);clearTimeout(stopped);
  document.removeEventListener('keydown',keyboard,true)
 }
}

// Use one print dialog for the hidden shutter on the frontispiece and the booth.
const captions={};
function openPrint(ui,blank,{template,title,location,total,square}){
  const {modal,t,dialog,closeIcon,I,esc,dismiss,toast}=ui;
  const $=s=>modal.querySelector(s);
  const button=(k,svg,label,cls,inside)=>`<button type="button" data-lens="${k}" aria-label="${label}" class="${cls}">${svg?I(svg,17):''}${inside}</button>`;
  const stamp=new Date(),date=[stamp.getFullYear(),stamp.getMonth()+1,stamp.getDate()].map(n=>String(n).padStart(2,'0')).join('.');
  const lang=t('zh','en'),captionKey=lang+template;
  const defaults=title;
  let postcard=true,temporary='',urlKey=0,unmounted=false;
  const close=()=>{unmounted=true;if(temporary)URL.revokeObjectURL(temporary)};
  const format=t('照片样式','Print style'),plain=t('无边框','Borderless'),letter=t('明信片','Postcard');
  const again=template==='cover'?t('返回合影','Close photo'):t('再拍一张','Retake'),save=t('保存照片','Save photo');
  dialog(`<div class="dialogHead"><h2 id="dialog-title">${template==='cover'?t('原来是你按的快门！','You pressed the shutter!'):t('合影出炉','Your photo')}</h2>${closeIcon()}</div>
   <div class="print-preview"><img alt="${t('合影预览','Photo preview')}"></div>
   <div class="print-control">
    <div class="segmented" role="group" aria-label="${format}">
     ${button('card','',letter,'',letter)}${button('plain','',plain,'',plain)}
    </div>
    <label class="write-caption">${I('note',16)}<input maxlength="34" type="text" autocomplete="off" aria-label="${t('明信片题词','Postcard caption')}" value="${esc(captions[captionKey]??defaults)}" placeholder="${t('写一句话','Write a caption')}"></label>
    <span class="print-size"></span>
   </div>
   <div class="print-foot">${button('again',template==='cover'?'prev':'camera',again,'plain',again)}
    <a class="btn primary" aria-disabled="true" download="penguins.png">${I('download',17)}${save}</a></div>`,'print-photo'+(square?' square-print':''),close);
  const input=$('.write-caption input',modal),mime=$('.print-size',modal),photo=$('.print-preview img',modal),link=$('.print-foot a',modal);
  const card=document.createElement('canvas'),frame=50,foot=196;
  card.width=blank.width+frame*2;card.height=blank.height+frame+foot;
  function drawCard(){
   const w=card.width,h=card.height,b=card.getContext('2d');
   b.fillStyle='#f8f6ed';b.fillRect(0,0,w,h);b.drawImage(blank,frame,frame);
   b.fillStyle='#19344c';b.textAlign='left';b.textBaseline='middle';
   const caption=input.value.trim();
   let sz=67;
   const font=()=>`600 ${sz}px "Jakarta","Atlas SC","PingFang SC",sans-serif`;
   b.font=font();
   while(b.measureText(caption).width>w-605&&sz>28){sz-=1;b.font=font()}
   b.fillText(caption,frame+13,h-106,w-605);
   b.textAlign='right';b.fillStyle='#1c364e';b.font='620 50px "Jakarta","Atlas SC",sans-serif';
   b.fillText(date,w-frame-14,h-127);
   b.font='500 24px -apple-system,system-ui,sans-serif';b.fillStyle='#536678';
   b.fillText(template==='cover'?'P E N G U I N   A T L A S   ·   3 D':'P E N G U I N   A T L A S   ·   A I',w-frame-14,h-68);
   return card;
  }
  function show(){
   const k=++urlKey;
   const board=postcard?drawCard():blank;
   $('[data-lens="card"]',modal).setAttribute('aria-pressed',postcard);
   $('[data-lens="plain"]',modal).setAttribute('aria-pressed',!postcard);
   $('.write-caption',modal).hidden=!postcard;
   mime.textContent=board.width+' × '+board.height+' PNG';
   link.removeAttribute('href');link.setAttribute('aria-disabled','true');
   board.toBlob(blob=>{
     if(unmounted||k!==urlKey)return;
     if(!blob){toast(t('生成失败，请重试。','Could not create photo. Please retry.'));return}
     const old=temporary;
     temporary=URL.createObjectURL(blob);photo.src=temporary;link.href=temporary;
     link.download=t('企鹅大全','Penguin Atlas')+'-'+location+'-'+total+t('只企鹅',' penguins')+'-'+(postcard?letter:plain)+'.png';
     link.removeAttribute('aria-disabled');
     if(old)URL.revokeObjectURL(old);
   },'image/png')
  }
  input.oninput=()=>{captions[captionKey]=input.value;show()};
  $('[data-lens="plain"]',modal).onclick=()=>{postcard=false;show()};
  $('[data-lens="card"]',modal).onclick=()=>{postcard=true;show()};
  $('[data-lens="again"]',modal).onclick=dismiss;
  show()
 }
async function souvenir(ui,image){
 try{
  await image.decode();
  if(!image.isConnected)return;
  const blank=document.createElement('canvas');
  blank.width=image.naturalWidth;blank.height=image.naturalHeight;
  blank.getContext('2d').drawImage(image,0,0);
  openPrint(ui,blank,{template:'cover',title:ui.t('十九种企鹅，一个镜头','Nineteen penguins, one frame'),location:ui.t('全家福','Group selfie'),total:19,square:blank.width===blank.height});
 }catch{if(image.isConnected)ui.toast(ui.t('请稍后重试','Please try again.'))}
}
return {mount,souvenir};
})();
