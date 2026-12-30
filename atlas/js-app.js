/* 企鹅大全 · V1.  Static local-first field guide, no external runtime. */
(() => {
'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const {species:birds,themes,art}=window.Atlas;
const byId=Object.fromEntries(birds.map(x=>[x.slug,x])),byArt=Object.fromEntries(art.map(x=>[x.id,x])),byTheme=Object.fromEntries(themes.map(x=>[x.key,x]));
const main=$('#main'),mast=$('#mast'),modal=$('#modal'),footer=$('#foot');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),num=(x,l=2)=>String(x).padStart(l,'0'),wrap=(x,n)=>(x%n+n)%n,rad=x=>x*Math.PI/180;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=(a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const safeId=s=>Object.hasOwn(byId,s)?s:birds[0].slug;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const smooth=()=>reduceMotion.matches?'instant':'smooth';
const labels={
 search:'<circle cx="10.4" cy="10.4" r="7.1"/><path d="m15.8 15.8 5.4 5.4"/>',
 globe:'<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.15" ry="9.6"/><path d="M2.5 12h19"/>',
 vr:'<path d="M5 5.5h14c2 0 3 1.1 3 3v7c0 2-1.4 3-3.5 3h-2l-3-3a2 2 0 0 0-3 0l-3 3h-2C3.4 18.5 2 17.5 2 15.5v-7c0-1.9 1-3 3-3Z"/><path d="M5.4 8.7h1.2m10.7 0h1.3"/>',
 swap:'<path d="m6.5 8.5 5.5-5.4 5.5 5.4m-11 7 5.5 5.4 5.5-5.4"/>',
 grid:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx=".7"/><rect x="14" y="3.5" width="6.5" height="6.5" rx=".7"/><rect x="3.5" y="14" width="6.5" height="6.5" rx=".7"/><rect x="14" y="14" width="6.5" height="6.5" rx=".7"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 down:'<path d="m5 9 7 7 7-7"/>',up:'<path d="m5 15 7-7 7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.8 7.2-2.7 6.9-6.9 2.7 2.7-6.9z"/><circle cx="12" cy="12" r=".8"/>',
 expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',collapse:'<path d="M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6"/>',
 cube:'<path d="M12 1.7 21 7v10l-9 5.3L3 17V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
 photo:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><circle cx="8.3" cy="9.2" r="1.8"/><path d="m3 17 5-4.5 3.5 3 4.5-5 5.5 6"/>',
 camera:'<path d="M9 4h6l1.6 3H21a1.4 1.4 0 0 1 1.4 1.4v10A1.6 1.6 0 0 1 20.8 20H3.2a1.6 1.6 0 0 1-1.6-1.6v-10A1.4 1.4 0 0 1 3 7h4.4z"/><circle cx="12" cy="13" r="4"/>',
 book:'<path d="M2.5 4.5Q8 3 12 6q4-3 9.5-1.5v14Q16 17 12 20q-4-3-9.5-1.5zM12 6v14"/>',
 saved:'<path d="M6.5 3h11a1 1 0 0 1 1 1v17L12 16.7 5.5 21V4a1 1 0 0 1 1-1Z" fill="currentColor"/>',
 save:'<path d="M6.5 3h11a1 1 0 0 1 1 1v17L12 16.7 5.5 21V4a1 1 0 0 1 1-1Z"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 listen:'<path d="M3 16v-4.5a9 9 0 0 1 18 0V16M3 13c0-1.5 5-2 5 0v6c0 2-5 1.5-5 0zM21 13c0-1.5-5-2-5 0v6c0 2 5 1.5 5 0z"/>',
 ruler:'<rect x="2" y="6" width="20" height="12" rx="1.8"/><path d="M6 6v6m4-6v3m4-3v6m4-6v3"/>',
 note:'<path d="m4 16 12.5-12a2.5 2.5 0 0 1 3.5 3.5L7.7 20 3 21zM14.5 6l3.7 3.7"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 reset:'<path d="M3.2 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 spin:'<path d="M5 17c-5-1.6-5-7.5 6-8m3 0c10 1 10 8-1 9H8m3.5-3.5L8 18l3.5 3.5"/><path d="M12 3v10"/>',
 play:'<path d="m6 4 13 8-13 8z"/>',pause:'<path d="M8.5 5v14m7-14v14" stroke-width="3"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
 check:'<path d="m4 12 5 5L20 6"/>', info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7v.4"/>',
 bulb:'<path d="M10 18c0-4-4-4-4-9a6 6 0 1 1 12 0c0 5-4 5-4 9ZM10 21h4"/>',
 download:'<path d="M12 2v13m-5-4 5 5 5-5M3 15v4c0 1 .6 2 1.9 2h14.2c1.2 0 1.9-1 1.9-2v-4"/>',
 upload:'<path d="M12 16V3m-5 4 5-5 5 5M3 15v4c0 1 .6 2 1.9 2h14.2c1.2 0 1.9-1 1.9-2v-4"/>',
 link:'<path d="M9 15l6-6m-5-2 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3"/>',
 eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3.5"/>',
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15M15 6v15"/>',
 pin:'<path d="M12 22S4 14.1 4 9a8 8 0 0 1 16 0c0 5.1-8 13-8 13Z"/><circle cx="12" cy="9" r="2.7"/>',
 star:'<path d="m12 1 2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2Z" fill="currentColor" stroke="none"/>',
 waves:'<path d="M1 7c3 0 3-2 5.5-2S9 7 12 7s3-2 5.5-2S20 7 23 7M1 13c3 0 3-2 5.5-2s2.5 2 5.5 2 3-2 5.5-2 2.5 2 5.5 2M1 19c3 0 3-2 5.5-2s2.5 2 5.5 2 3-2 5.5-2 2.5 2 5.5 2"/>',
 focus:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3.8"/>',
 brush:'<path d="M11 15q3 3 7-4l4-8q-11 4-14 9zM8 12a4 4 0 0 0-5 4c0 2 0 3-1 4 7 1 11-2 9-5z"/>',
 more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'
};
const I=(id,n=18)=>`<svg class="ico" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.58" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${labels[id]||''}</svg>`;
const iconBtn=(key,title,action,style='round',attr='')=>`<button class="${style}" type="button" title="${esc(title)}" aria-label="${esc(title)}" data-do="${action}" ${attr}>${I(key)}</button>`;
const pill=(s,action,ic='',cls='btn',attr='')=>`<button type="button" class="${cls}" data-do="${action}" ${attr}>${ic?I(ic,17):''}${s}</button>`;
const ext=(url,label,cls='')=>`<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${label}${I('link',14)}</a>`;
const asset=window.penguinAsset||((path)=>path.replace('/','-'));
const plate=(id,cls='',loading='lazy')=>`<img class="${cls}" loading="${loading}" src="${asset('plates/'+id+'.webp')}" data-file="plates/${id}.webp" draggable="false" alt="${nameOf(byId[id])}">`;
const pic=(p,small=true,alt='',lazy='lazy')=>`<img loading="${lazy}" src="${asset('photos/'+p.id+(small?'-s':'')+'.webp')}" data-file="photos/${p.id}${small?'-s':''}.webp" alt="${esc(alt)}" draggable="false" style="object-position:${p.focus}">`;
const picture=(a,load='lazy',cls='')=>`<img loading="${load}" src="${asset('art/'+a.id+'.webp')}" data-file="art/${a.id}.webp" class="${cls}" alt="${esc(titleOf(a))}" draggable="false">`;
const STORE='southern-penguins-v1';
const defaults=()=>({lang:'zh',favorites:[],art:[],notes:{},seen:[],discovered:[],compare:['emperor','king','little'],attempts:[],names:true,theme:'daylight'});
let log=defaults(),memoryOnly=false;
try{log={...defaults(),...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch{memoryOnly=true}
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(log));memoryOnly=false}catch{memoryOnly=true;toast(t('浏览器无法保存，记录仅在本次浏览有效','Storage unavailable. Changes last for this visit.'))}};
const t=(zh,en)=>log.lang==='en'?en:zh, nameOf=b=>b?t(b.name,b.en):'',titleOf=a=>t(a.zh,a.en);
const statusName=k=>({LC:t('无危','Least Concern'),NT:t('近危','Near Threatened'),VU:t('易危','Vulnerable'),EN:t('濒危','Endangered'),CR:t('极危','Critically Endangered')}[k]||k);
const stat=(b)=>`<span class="status s${b.status}" title="IUCN · ${b.assessment}">${statusName(b.status)} <b>${b.status}</b></span>`;
const sizeLabel=b=>t(b.sizeLabel,b.sizeLabel==='体长'?'Length':'Height');
const smallName=b=>t(b.name,b.en.replace(/ Penguin$/,''));
const recent=(id)=>{log.seen=[id,...log.seen.filter(v=>v!==id)].slice(0,19);save()};
const marked=(id,kind='favorites')=>log[kind].includes(id);
const bookButton=(id,kind='favorites',cls='round')=>iconBtn(marked(id,kind)?'saved':'save',marked(id,kind)?t('取消收藏','Unsave'):t('收藏','Save'),'save:'+kind+':'+id,cls,`aria-pressed="${marked(id,kind)}"`);
function toggle(id,kind='favorites'){
 if(marked(id,kind))log[kind]=log[kind].filter(x=>x!==id);else log[kind].unshift(id);
 save();
 $$('[data-do="save:'+kind+':'+id+'"]').forEach(el=>el.outerHTML=bookButton(id,kind,el.className));
 toast(marked(id,kind)?t('已收藏到「我的图鉴」','Saved in your journal'):t('已取消收藏','Removed from saved'));
 if(page==='journal')journal();
}
let toastClock;
function toast(text){const el=modal.open?($('#pop-toast')||modal.appendChild(Object.assign(document.createElement('div'),{id:'pop-toast',role:'status'}))):$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toastClock);$$('#toast,#pop-toast').forEach(v=>{if(v!==el)v.classList.remove('show')});toastClock=setTimeout(()=>el.classList.remove('show'),2250)}
let page='',arg='',extra='',currentRoute='',dispose,stopModal,modalBack;
const navigate=id=>{if(location.hash.slice(1)===id)renderPage();else location.hash=id};
const H=(id,caption,ic='',cls='btn')=>`<a href="#${id}" class="${cls}">${ic?I(ic,17):''}${caption}</a>`;
const goBack=(fallback='home')=>{if(history.state?.local)history.back();else navigate(fallback)};
function dialog(content,cls='',onClose){
 if(!modal.open)modalBack=document.activeElement;
 stopModal?.();stopModal=onClose;
 modal.className=cls;modal.innerHTML=content;
 if(!modal.open)modal.showModal();
 document.documentElement.classList.add('locked');modal.scrollTop=0;
 $('.autofocus',modal)?.focus({preventScroll:true});
}
const closeIcon=()=>iconBtn('close',t('关闭','Close'),'close','round quiet');
const dialogHeader=label=>`<div class="dialogHead"><h2 id="dialog-title">${label}</h2>${closeIcon()}</div>`;
function dismiss(){if(modal.open)modal.close();stopModal?.();stopModal=null;modal.innerHTML='';document.documentElement.classList.remove('locked');if(modalBack?.isConnected)modalBack.focus({preventScroll:true});modalBack=null}
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});


function logo(){return `<a class="brand" href="#studio" aria-label="${t('企鹅大全首页','Penguin Atlas home')}"><img src="${asset('icons/penguin.png')}" width="45" height="45" alt=""><span>企鹅大全<small>PENGUIN ATLAS</small></span></a>`}
const boothLabel=()=>`<span>${t('<span class="booth-prefix">企鹅</span>照相馆','<span class="booth-prefix">Photo </span>booth')}</span>`;
function navItems(){
 return [['home','企鹅图鉴','Atlas','book'],['booth','企鹅照相馆','Photo booth','camera'],['photos','野外实拍','Photos','camera'],['habitats','栖息地','Habitats','map'],['studio','3D 标本','3D lab','cube'],['art','插画馆','Gallery','brush'],['compare','同尺对比','Compare','ruler'],['quiz','识鹅练习','Quiz','focus'],['journal','我的图鉴','Journal','save']];
}
const currentNav=()=>({wall:'home',materials:'studio',model:'studio',photo:'photos',plate:'art',walk:'habitats'}[page]||page);
function navigation(mobile=false){
 return navItems().map(([key,zh,en,icon])=>{
  const title=t(zh,en),current=key===currentNav()?'aria-current="page"':'';
  const pictogram=mobile?I(icon,19):key==='booth'?I(icon,16):'';
  const text=!mobile&&key==='booth'?t('<span class="nav-prefix">企鹅</span>照相馆','<span class="nav-prefix">Photo </span>booth'):title;
  return `<a href="#${key}" ${current} aria-label="${title}">${pictogram}<span>${text}</span></a>`;
 }).join('');
}
// Keep the nine main sections usable even inside a narrow split view.
// The full menu remains a shortcut for jumping to any offscreen section.
let clearSections;
function sections(){
 const edge=(name,icon,label)=>`<button class="section-step ${name}" type="button" aria-label="${label}" aria-controls="atlas-sections">${I(icon,16)}</button>`;
 return `<div class="section-rail">
  ${edge('section-prev','prev',t('向左浏览栏目','Scroll sections left'))}
  <nav class="navlinks" id="atlas-sections" aria-label="${t('主导航','Main')}">${navigation()}</nav>
  ${edge('section-next','next',t('向右浏览栏目','Scroll sections right'))}
 </div>`;
}
function wireSections(){
 clearSections?.();
 if(mast.hidden)return;
 const rail=$('.section-rail',mast),track=$('.navlinks',rail);
 const prev=$('.section-prev',rail),next=$('.section-next',rail);
 const links=$$('a',track);
 function limits(){
  prev.disabled=track.scrollLeft<1;
  next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-1;
 }
 function reveal(link,center){
  if(!link)return;
  const box=track.getBoundingClientRect(),b=link.getBoundingClientRect();
  if(center||b.left<box.left-.5||b.right>box.right+.5){
   const slots=Number(getComputedStyle(rail).getPropertyValue('--slots'));
   const delta=slots?-Math.floor((slots-1)/2)*b.width:(b.width-box.width)/2;
   track.scrollLeft+=b.left-box.left+delta;
  }
 }
 function fit(){
  if(!rail.isConnected)return;
  rail.classList.toggle('scrollable',innerWidth<=660||track.scrollWidth>rail.clientWidth+1);
  reveal(track.contains(document.activeElement)?document.activeElement:$('[aria-current]',track),true);
  limits();
 }
 function scroll(direction){
  track.scrollBy({left:direction*Math.max(track.clientWidth*.72,135),behavior:smooth()});
 }
 prev.onclick=()=>scroll(-1);next.onclick=()=>scroll(1);
 track.onscroll=limits;
 track.onfocusin=e=>reveal(e.target.closest('a'),false);
 track.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const i=links.indexOf(e.target);
  if(i===-1)return;
  const j={ArrowLeft:wrap(i-1,links.length),ArrowRight:wrap(i+1,links.length),Home:0,End:links.length-1}[e.key];
  if(j===undefined)return;
  e.preventDefault();e.stopPropagation();
  links[j].focus({preventScroll:true});reveal(links[j],false);
 };
 const observer=new ResizeObserver(fit);
 observer.observe(rail);
 document.fonts.ready.then(fit);
 fit();
 clearSections=()=>observer.disconnect();
}
function markScroll(){mast.classList.toggle('raised',scrollY>2)}
window.addEventListener('scroll',markScroll,{passive:true});


function head(){
 document.documentElement.lang=t('zh-CN','en');document.documentElement.dataset.theme='daylight';
 mast.innerHTML=`<div class="wrap navbar"><div class="identity">${logo()}<button type="button" class="switch" aria-label="${t('切换图鉴与素材库','Switch field guides')}" aria-haspopup="dialog" title="${t('切换图鉴','Switch guides')}" data-do="switch"><span>${t('切换','')}</span>${I('swap',16)}</button></div>${sections()}<div class="toptools">${iconBtn('search',t('搜索企鹅','Search'),'search','tool')}${pill(t('中','EN'),'language','globe','tool lang','aria-label="'+t('语言','Language')+'"')}${H('walk/ice',t('极地漫游','360° tour'),'vr','btn primary tour')}${iconBtn('menu',t('目录','Menu'),'menu','tool burger')}</div></div>`;
 wireSections();markScroll();
 footer.innerHTML=`<div class="wrap footbar">${logo()}<span class="footText">${t('从南极海冰到赤道群岛，认识 6 属 19 种企鹅。','19 species in 6 genera, from Antarctic ice to the equator.')}</span><button class="plain" data-do="sources">${I('book',16)}${t('图版与来源','About & sources')}</button>${iconBtn('up',t('回到顶部','Back to top'),'top')}</div>`;
}
function switchGuide(){
 const links=[
 ['https://www.waytoagi.com/p/spatial/fishbook/','鲸息鱼书','Whalebreath','鱼类','Fish'],
 ['https://www.waytoagi.com/p/insectbook/','森息虫书','Forestbreath','昆虫','Insects'],
 ['https://www.waytoagi.com/p/fungibook/','林息菌书','Understory','真菌','Fungi']
 ];
 dialog(`${dialogHeader(t('自然图鉴','Nature atlas'))}<div class="other-books">
 <a href="#home" aria-current="page"><b>${t('企鹅大全','Penguin Atlas')}</b><span>${t('当前图鉴','This guide')}${I('check',17)}</span></a>
 ${links.map(([url,zh,en,z,e])=>`<a href="${url}" rel="noopener noreferrer" target="_blank"><b>${t(zh,en)}</b><span>${t(z,e)}${I('link',15)}</span></a>`).join('')}
 </div><div class="quick-modes">
 <small>${t('企鹅全图','Penguin wall')}</small><div>${H('home',t('合影','Group'),'photo','plain')}${H('booth',boothLabel(),'camera','plain')}${H('wall/3d',t('3D 标本','3D'),'cube','plain')}${H('wall/art',t('插画','Art'),'brush','plain')}${H('wall/photo',t('实拍','Photos'),'camera','plain')}</div></div><div class="other-links">${H('materials/'+safeId(Object.hasOwn(byId,arg)?arg:log.seen[0]),t('本图鉴的素材','Penguin assets')+I('download',16),'','')}${ext('https://aaaaaaaj.com/nature/',t('自然图鉴首页','Nature Atlas home'))}${ext('https://nature-atlas.w2a.site/',t('创作素材库','Creative library'))}${ext('https://aaaaaaaj.com/nature/#mcp',t('MCP 使用指南','MCP guide'))}</div><small class="switch-note">${t('鱼类、昆虫和真菌图鉴在原站打开。切回此页即可继续看企鹅。','The original guides open in a new tab. Return here to continue with penguins.')}</small>`,'switch-dialog');
}
function menu(){
 dialog(`${dialogHeader(t('目录','Menu'))}<div class="mobileNav">${navigation(true)}${H('walk/ice',t('极地漫游','360° tour'),'vr','')}${pill(t('图版与来源','Sources'),'sources','info','plain')}</div>${pill(t('切换自然图鉴','Switch guides'),'switch','swap','btn full')}`,'menu-dialog');
}
function language(){
 dialog(`${dialogHeader(t('语言','Language'))}<div class="menu-list">${[['zh','简体中文'],['en','English']].map(([k,v])=>`<button data-do="lang:${k}">${v}${k===log.lang?I('check'):''}</button>`).join('')}</div>`,'language-dialog')
}
function heading(label,title,sub='',action='',icon='compass'){
 return `<div class="heading"><div>${label?`<span class="overline">${I(icon,16)} ${label}</span>`:''}<h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>${action}</div>`
}
function empty(text,button=''){return `<div class="empty">${I('book',40)}<h3>${text}</h3>${button}</div>`}
const cleanQuery=s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function match(b,str){
 const needle=cleanQuery(str);
 if(!needle)return true;
 const exact=birds.find(x=>[x.name,x.en,x.slug,x.scientific,...x.aliases].some(alias=>cleanQuery(alias)===needle));
 if(exact)return b===exact;

 const z=String(str||'').toLocaleLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 return z.split(/\s+/).every(q=>[b.name,b.en,b.slug,b.scientific,b.genus,...b.aliases,b.range,b.diet,...b.marks,b.fact,b.status,statusName(b.status),b.text?.range,b.text?.diet,b.text?.fact,b.text?.marks?.join(' ')].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q));
}
let pickMode='view';
const searchBox=(placeholder,id='query',value='')=>`<label class="searchbar">${I('search',20)}<input type="search" id="${id}" autocomplete="off" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" class="autofocus" value="${esc(value)}"></label>`;
function picker(mode='view'){
 pickMode=mode;
 dialog(`${dialogHeader(mode==='compare'?t('选择要对比的企鹅','Choose up to four species'):mode==='replace'?t('换一种企鹅','Choose a species'):t('搜索企鹅','Search penguins'))}${searchBox(t('试试「黄眉」、南极、Adélie 或学名','Try “crest”, Antarctic or a Latin name'))}<div id="found"></div>${mode==='compare'?`<div class="pickerFoot"><span id="picked-count"></span>${pill(t('查看对比','Compare'),'apply-pick','','btn primary')}</div>`:''}`,'picker');
 renderMatches();$('#query').addEventListener('input',renderMatches);
}
function renderMatches(){
 const query=$('#query').value;
 const results=birds.filter(b=>match(b,query));
 const comparing=pickMode==='compare';
 $('#found').innerHTML=`<div class="search-meta" aria-live="polite">${t('找到 '+results.length+' 种企鹅',results.length+' species')}</div><div class="found-grid">${results.map(b=>{
  const selected=picks.includes(b.slug);
  const body=`${boothImage(b,'lazy')}<span><strong>${nameOf(b)}</strong><i>${b.scientific}</i></span>`;
  return comparing?`<button aria-pressed="${selected}" class="pickbird" data-do="pick:${b.slug}" ${selected&&picks.length===1?'disabled':''}>${body}${I(selected?'check':'plus',17)}</button>`:`<a class="pickbird" href="#${pickMode==='replace'?page:'model'}/${b.slug}">${body}</a>`
 }).join('')}</div>${results.length?'':empty(t('没找到匹配的企鹅，试试其他名字','No matches. Try another name.'))}`;
 if(comparing)$('#picked-count').textContent=t('已选 '+picks.length+' / 4',picks.length+' / 4 selected');
}
function selectField(id,options,val,cls=''){
 const selected=options.find(x=>x[0]===val)||options[0];
 return `<label class="choose ${cls}"><span>${selected[1]}</span>${I('down',14)}<select id="${id}" aria-label="${options[0][1]}">${options.map(([k,v])=>`<option value="${k}" ${k===val?'selected':''}>${v}</option>`).join('')}</select></label>`
}
function chips(options,state,action,cls='chips'){
 return `<div class="${cls}">${options.map(([key,label,ic])=>`<button data-do="${action}:${key}" aria-pressed="${key===state}">${ic?I(ic,16):''}${label}</button>`).join('')}</div>`
}
const showing=b=>art.filter(a=>a.species.includes(b.slug));
let gf={kind:'all',style:'',bird:''}, artResults=[],viewerList=[],viewerIndex=0;
function tile(a,index=99){
 return `<article class="tile"><div class="artboard" style="--ratio:${a.ratio}"><button class="artOpen" data-do="show-art:${a.id}" aria-label="${esc(t('放大欣赏','View')+' '+titleOf(a))}">${picture(a,index<9?'eager':'lazy')}<span class="artZoom">${I('expand',16)}</span></button>${bookButton(a.id,'art','tileSave')}</div><button type="button" class="artname" data-do="show-art:${a.id}">${titleOf(a)}</button><div class="caption">${a.group?`<span>${t('企鹅群像','Colony')}</span>`:''}${a.species.map(id=>`<a href="#model/${id}">${nameOf(byId[id])}</a>`).join('')}</div></article>`
}
function masonry(list,eager=true){
 const size=window.innerWidth,n=size<620?2:size<925?3:size<1160?4:5;
 const cols=Array.from({length:n},()=>({len:0,items:[]}));
 list.forEach((a,i)=>{const c=cols.reduce((a,b)=>b.len<a.len?b:a);c.items.push(tile(a,eager?i:99));c.len+=a.ratio+.315});
 return `<div class="masonry" style="--cols:${n}">${cols.map(c=>`<div class="column">${c.items.join('')}</div>`).join('')}</div>`;
}
function gallery(){
 const {kind,style,bird}=gf;
 artResults=art.filter(a=>(kind==='all'||a.group===(kind==='group'))&&(!style||style===a.style)&&(!bird||a.species.includes(bird)));
 const groups=themes.map((theme,i)=>[theme,i,artResults.filter(a=>a.style===theme.key)]).filter(g=>g[2].length>0);
 main.innerHTML=`<div class="wrap gallery">
 <div class="galleryHead"><a href="#home" class="round" aria-label="${t('返回图鉴','Atlas')}">${I('prev',20)}</a><h1>${t('企鹅插画馆','Penguin gallery')}</h1><span class="metatext" aria-live="polite" data-total="${artResults.length} ${t('幅','works')}">${artResults.length} ${t('幅','works')} · ${groups.length} ${t('种画风','styles')}</span>${pill(`<span>${t('随机看一幅','Surprise me')}</span>`,'random','compass','plain surprise',`aria-label="${t('随机看一幅','Random artwork')}" ${artResults.length?'':'disabled'}`)}</div>
 <div class="filters">${chips([['all',t('全部插画','All prints')],['one',t('单种插画','Single species')],['group',t('企鹅群像','Colonies')]],kind,'art-kind')}
 <div class="options">${selectField('art-style',[['',t('全部画风','All styles')],...themes.map(v=>[v.key,titleOf(v)])],style)}${selectField('art-bird',[['',t('全部企鹅','All species')],...birds.map(v=>[v.slug,nameOf(v)])],bird)}</div></div>
 ${groups.length?groups.map(([s,i,list],position)=>`<section class="album" id="style-${s.key}"><div class="albumHead"><i>${num(i+1)}</i><em></em><h2>${titleOf(s)}</h2><span>${list.length} ${t('幅','works')}</span>${pill(t('画风目录','Style index'),'style-index','grid','plain style-index')}</div>${masonry(list,position===0)}</section>`).join(''):empty(t('这个组合还没有作品','No works match these filters'),pill(t('清除筛选','Clear filters'),'art-reset','reset'))}
 <p class="fineprint">${I('info',15)}${t('本馆作品由 AI 辅助创作。观察真实羽色和体态，请看野外实拍。','AI-assisted artwork. For plumage and anatomy, see the field photographs.')}</p></div>`;
 for(let k of ['style','bird'])$('#art-'+k).onchange=e=>{gf[k]=e.target.value;gallery()};
}
function styleIndex(){
 dialog(`${dialogHeader(t('画风目录','Style index'))}<div class="styles-grid">${themes.map(s=>{
  const items=art.filter(a=>a.style===s.key);
  return `<button data-do="go-style:${s.key}">${picture(items[0])}<strong>${titleOf(s)}</strong><small>${items.length} ${t('幅','works')}</small></button>`
 }).join('')}</div>`,'styles');
}
function viewArt(id,list=art){
 viewerList=list.some(a=>a.id===id)?list:art;
 viewerIndex=viewerList.findIndex(a=>a.id===id);
 const a=byArt[id];if(!a)return;
 const buttons=`${bookButton(id,'art')}<a href="${asset('art/'+id+'.webp')}" class="round" ${location.protocol==='file:'&&!window.penguinAsset?'target="_blank" rel="noopener noreferrer"':''} download="${titleOf(a)}.webp" title="${t('下载插画','Download artwork')}" aria-label="${t('下载插画','Download artwork')}">${I('download')}</a>${closeIcon()}`;
 dialog(`<div class="view-head"><div class="art-index">${I('brush',18)} ${titleOf(byTheme[a.style])} <span>${num(viewerIndex+1)} / ${num(viewerList.length)}</span></div><div class="tools">${buttons}</div></div>
 <div class="big-art">${viewerList.length>1?iconBtn('prev',t('上一幅','Previous'),'prev-art'):''}<button type="button" class="view-focus" aria-label="${t('放大或缩小','Zoom in or out')}" data-do="zoom-art">${picture(a,'eager')}</button>${viewerList.length>1?iconBtn('next',t('下一幅','Next'),'next-art'):''}</div>
 <div class="view-caption"><div><h2 id="dialog-title">${titleOf(a)}</h2><div>${a.species.map(id=>H('model/'+id,nameOf(byId[id]),'','plain')).join(' · ')}</div></div><div class="tools">${H('photo/'+a.species[0],t('看实拍','Photo'),'camera')}${H('model/'+a.species[0],t('3D 观察','3D model'),'cube','btn primary')}</div></div>`,'lightbox');
 bindSwipe($('.big-art',modal),dir=>nextArt(dir));
}
function nextArt(dir){viewArt(viewerList[wrap(viewerIndex+dir,viewerList.length)].id,viewerList)}
function bindSwipe(el,fn){
 let x=0,y=0;el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 el.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.45&&!$('.zoomed',el))fn(dx<0?1:-1)};
}


/* The overview uses the same meshes as the specimen room. A strip of pre-lit
   views lets a whole wall respond to dragging with only one WebGL context. */
const poseFor=id=>window.Flock?.defaultYaw?.(id)??0;
function frameStyle(v,angle){
 let i=wrap(Math.round(angle*18/Math.PI),36);v.style.backgroundPosition=(i%6)*20+'% '+Math.floor(i/6)*20+'%';
}
const scale=window.PenguinScale;
const boothImage=(b,loading='eager')=>scale.cutout(b,asset,esc,nameOf(b),loading);
const stature=b=>scale.cm(b)+' cm'+scale.mark(b);
const heightHint=()=>t('身高与比例说明','How heights are shown');
const saveChartLabel=()=>t('下载身高图','Download chart');
let savingChart=false;
async function downloadHeightChart(btn){
 if(savingChart)return;
 const en=log.lang==='en';
 savingChart=true;btn.disabled=true;btn.setAttribute('aria-busy','true');
 toast(t('正在制作身高图…','Preparing the chart…'));
 try{
  const blob=await scale.poster(asset,en);
  const a=document.createElement('a'),src=URL.createObjectURL(blob);
  a.href=src;a.download=en?'Penguin-Atlas-19-heights.png':'企鹅大全-19种企鹅身高图.png';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(src),30000);
  toast(t('身高图已生成 · 3840 × 2160','Chart ready · 3840 × 2160'))
 }catch{toast(t('这次没能生成身高图，请重试。','Could not save the chart. Please try again.'))}
 finally{savingChart=false;btn.disabled=false;btn.removeAttribute('aria-busy')}
}
function heightInfo(){
 dialog(`${dialogHeader(heightHint())}
 <div class="scale-info">
 <div class="scale-sample">${[byId.emperor,byId.king,byId.little].map(b=>`<a href="#model/${b.slug}"><span class="measured" style="height:${scale.cm(b)}px">${boothImage(b)}</span><b>${smallName(b)}</b><small>${stature(b)}</small></a>`).join('')}</div>
 <p>${t('所有企鹅共用一把厘米尺。每只企鹅从脚底到轮廓最高点的距离，按成鸟参考身高绘制。有范围时取区间中点，四舍五入到厘米。','All rows use a single scale in centimetres. The figure extends from foot to highest visible point. For height ranges we use the midpoint rounded to a centimetre.')}</p>
 <p>${t('＊东、西跳岩企鹅共用南跳岩企鹅 45–55 cm 的参考范围，在图中都画成 50 cm。物种页另列体长。','* Both Eastern and Western Rockhoppers use the Southern Rockhopper range of 45–55 cm, plotted at 50 cm. Their species accounts list body length separately.')}</p>
 <p>${t('图版由三维模型渲染，模型以照相馆的 AI 立绘为原型。横向拖动可预览三维模型，点开后能转动、放大、展开双鳍。姿态和个体都会影响实际高度。','The plates show 3D reconstructions of AI artwork from the photo booth. Drag to preview the 3D models or open one to turn, zoom and spread the flippers. Posture and individual sizes vary.')}</p>
 <div class="links">${ext(byId.emperor.sources[0],'Penguins International')}${ext(scale.groupRef,t('南极与南大洋联盟','ASOC'))}${H('sources',t('全部资料','All references'),'book','plain')}</div>
 ${pill(saveChartLabel()+' · PNG','save-height','download','btn primary chart-save')}</div>`,'height-dialog')
}
function turnTile(el,id){
 let startX=0,startY=0,origin=0,angle=poseFor(id),pid=null,moving=false,loaded=false,sprite,preload,returnTimer;
 const inside=$('.measured',el);
 const thumb=$('.thumb',el);
 const photo=$('img',inside);
 function init(){
  if(preload)return;
  preload=new Image();
  preload.onload=()=>{loaded=true;if(moving||angle!==poseFor(id))show()};preload.src=asset('angles/'+id+'.webp')
 }
 function show(){
  if(!loaded)return;
  if(!sprite){
   sprite=document.createElement('span');sprite.className='turntable';sprite.style.backgroundImage='url('+preload.src+')';inside.append(sprite);
  }
  const i=wrap(Math.round(angle*18/Math.PI),36);
  scale.frame(sprite,id,i);
  frameStyle(sprite,angle);
  photo.style.opacity='0';sprite.hidden=false;
  inside.classList.add('turning');
 }
 function reset(){
  clearTimeout(returnTimer);moving=false;angle=poseFor(id);photo.style.opacity='';
  if(sprite)sprite.hidden=true;
  inside.classList.remove('turning')
 }
 function backSoon(){
  clearTimeout(returnTimer);
  if(pid===null&&angle!==poseFor(id))returnTimer=setTimeout(reset,1550)
 }
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||thumb&&!e.target.closest('.thumb'))return;
  if(e.pointerType==='touch'&&el.closest('.single-line'))return;
  clearTimeout(returnTimer);
  pid=e.pointerId;startX=e.clientX;startY=e.clientY;origin=angle;moving=false;el.setPointerCapture(pid)
 });
 el.addEventListener('pointermove',e=>{
  if(e.pointerId!==pid)return;const dx=e.clientX-startX;
  if(!moving&&Math.abs(dx)>6&&Math.abs(dx)>Math.abs(e.clientY-startY)){moving=true;init()}
  if(moving){angle=origin+dx/Math.min(200,inside.clientWidth)*3.6;show();el.classList.add('dragging')}
 });
 const stop=e=>{if(pid!==e.pointerId)return;pid=null;el.classList.remove('dragging');backSoon()};
 el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop);
 el.addEventListener('lostpointercapture',stop);
 el.addEventListener('click',e=>{if(moving&&e.detail){e.preventDefault();e.stopPropagation()}moving=false});
 el.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();init();angle+=rad(e.key==='ArrowLeft'?-10:10);show();backSoon()
 }});
 el.resetPose=reset;
 el.disposePose=()=>{clearTimeout(returnTimer);if(preload)preload.onload=null};
}
let heightStage,oneLine=false,wallMode='family',wallZoom=1;
function specimenWall(standalone){
 const buttons=`<div class="tools">${pill(t('名字','Names'),'names','eye','plain',`aria-pressed="${log.names}"`)}
 ${iconBtn('reset',t('复原姿态和比例','Reset poses and scale'),'wall-reset','tool')}
 ${pill('<span>'+t('排成一行','One row')+'</span>','line-mode','ruler','plain row-option')}</div>
 <button type="button" class="wall-how plain" data-do="height-info" aria-label="${heightHint()}" title="${heightHint()}">${I('info',14)}<span>${t('拖动预览 3D · 点开细看','Drag for 3D · Tap to explore')}</span><span>${t('左右滑动 · 点开细看','Scroll across · Tap to explore')}</span></button>
 <div class="tools zoomtools">${iconBtn('prev',t('向左看','Scroll left'),'line-prev','tool line-step')}${iconBtn('next',t('向右看','Scroll right'),'line-next','tool line-step')}
 ${iconBtn('minus',t('缩小','Zoom out'),'wall-minus','tool')}<button data-do="wall-reset" id="wallPct">100%</button>${iconBtn('plus',t('放大','Zoom in'),'wall-plus','tool')}</div>`;
 main.innerHTML=`<h1 class="sr-only">${t('19 种企鹅 · 成鸟身高与 3D 标本','19 penguins · Adult heights and 3D specimens')}</h1>
 <section class="wall wall-3d height-wall ${standalone?'wall-only':''}">${wallBar('3d',standalone)}
 <div class="wall-scroll"><div class="wall-stage scale-stage ${log.names?'':'no-names'}"></div></div>
 <div class="wall-bottom wrap">${buttons}</div></section>
 ${standalone?'':`<div class="wrap under-scale"><button class="plain" data-do="height-info">${I('info',16)} ${t('＊东、西跳岩企鹅共用身高参考','* Shared height estimate for the two southern rockhoppers')}</button><div class="tools">${pill(saveChartLabel(),'save-height','download','plain')}${H('compare',t('自选企鹅对比','Compare species'),'ruler','plain')}</div></div>`}`;
 const ctrl=scale.mount({root:$('.height-wall'),birds,t,nameOf,smallName,turnTile,asset,esc,smooth,getZoom:()=>wallZoom,setZoom:z=>wallZoom=z,getLine:()=>oneLine,setLine:v=>oneLine=v});
 heightStage=ctrl;
 dispose=()=>{ctrl.dispose();heightStage=null}
}
function wallView(standalone=false){
 wallMode=['3d','art','photo'].includes(arg)?arg:'family';
 if(wallMode==='family')return familyPortrait(portraitOf(standalone?extra:arg),standalone);
 if(wallMode==='3d')return specimenWall(standalone);
 const image=wallMode==='art';
 const idOrder=[2,4,3,5,10,1,6,7,8,0,11,12,15,13,14,9,16,17,18];
 const one=(i)=>{
   const b=birds[i],article=showing(b)[0],visual=image?picture(article,'eager'):pic(b.pics[0],true,nameOf(b),'eager');
   const href=(image?'plate':'photo')+'/'+b.slug;
   return `<a class="wall-spec ${i===0?'hero-spec':''}" data-id="${b.slug}" href="#${href}" aria-label="${esc(nameOf(b))}"><span class="wall-bird">${i===0?'<span class="dial"></span>':''}${visual}</span><span class="species-label"><b>${nameOf(b)}</b><i>${b.scientific}</i></span></a>`
 };
 const controls=`<div class="tools">${pill(t('名字','Names'),'names','eye','plain',`aria-pressed="${log.names}"`)}${iconBtn('reset',t('复原姿态','Reset poses'),'wall-reset','tool')}</div><span>${t('轻点一只企鹅，打开它的图鉴','Choose a penguin to open its page.')}</span><div class="tools zoomtools">${iconBtn('minus',t('缩小','Zoom out'),'wall-minus','tool')}<button data-do="wall-reset" id="wallPct">${Math.round(wallZoom*100)}%</button>${iconBtn('plus',t('放大','Zoom in'),'wall-plus','tool')}</div>`;
 main.innerHTML=`<h1 class="sr-only">${t('企鹅大全 · 企鹅全图','World Penguin Atlas')}</h1><section class="wall ${standalone?'wall-only':''} wall-${wallMode}">${wallBar(wallMode,standalone)}
 <div class="wall-scroll"><div class="wall-stage ${log.names?'':'no-names'}">
 <div class="wing wing-left">${idOrder.slice(0,9).map(one).join('')}</div>${one(0)}<div class="wing wing-right">${idOrder.slice(-9).map(one).join('')}</div>
 </div></div><div class="wall-bottom wrap">${controls}</div></section>
 ${standalone?'':`<div class="wrap belowWall"><div class="strip"><h2>${t('今日近观','In focus')}</h2>${H('photos',t('全部实拍','All photos'),'camera','plain')}</div><div id="featured"></div><div class="strip"><h2>${t('沿海岸出发','Explore the coast')}</h2>${H('habitats',t('全部栖息地','All habitats'),'compass','plain')}</div><div class="places homeplaces">${places.slice(0,3).map(placeCard).join('')}</div></div>`}`;
 if(!standalone)featured();
 changeWallZoom(0);
}
function changeWallZoom(delta){
 const e=$('.wall-stage');if(!e)return;
 wallZoom=clamp(Math.round((wallZoom+delta)*10)/10,.7,2.5);
 e.style.setProperty('--zoom',wallZoom);$('#wallPct').textContent=Math.round(100*wallZoom)+'%';
 const sc=$('.wall-scroll');
 if(wallZoom>1){sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2;sc.scrollTop=(sc.scrollHeight-sc.clientHeight)/2}
}
let featuredIndex=0;
function featured(){
 const order=[0,3,5,16,7,6,13,1],b=birds[order[featuredIndex]],d=textOf(b);
 $('#featured').innerHTML=`<div class="feature">
 <a class="feature-photo" href="#photo/${b.slug}">${pic(b.pics[featuredIndex===0?1:0],false,nameOf(b))}<span>${I('camera',16)} ${t('野外实拍','Field photograph')}</span></a><div class="feature-copy">
 <div class="overline">${t('企鹅科','SPHENISCIDAE')} · ${b.scientific.split(' ')[0].toUpperCase()}</div>
 <h2>${nameOf(b)}</h2><i>${b.scientific}</i><p>${d.fact}</p>
 <div class="tools">${H('model/'+b.slug,t('3D 近观','See in 3D'),'cube','btn primary')}${pill(t('听故事','Listen'),'read:'+b.slug,'listen')}</div>
 <div class="strip"><div class="f-dots">${order.map((_,i)=>`<button class="f-dot" aria-label="${nameOf(birds[order[i]])}" aria-pressed="${i===featuredIndex}" data-do="feature:${i}"></button>`).join('')}</div><div class="tools">${iconBtn('prev',t('上一种','Previous'),'feature:'+wrap(featuredIndex-1,order.length))}${iconBtn('next',t('下一种','Next'),'feature:'+wrap(featuredIndex+1,order.length))}</div></div></div>
 </div>`;
}
let category='all',orderBy='order',pattern='',selectText='',guard='';
const clans=[...new Set(birds.map(b=>b.scientific.split(' ')[0]))];
const clanName=gen=>t(birds.find(b=>b.scientific.startsWith(gen+' ')).genus,gen);
// Switch between shared-scale plates and head views rendered from the same
// GLBs. Both gallery modes keep the current filters and have a direct link.
// The exhibition and the species account share one skinned-model renderer.
// The landscape is a separate, reusable WebGL context behind the specimen.
let exhibitionId='emperor',snowMode=false,calm=reduceMotion.matches;
function polarControls(){
 return `<div class="climate">
  <button type="button" class="day-change" aria-pressed="${snowMode}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.5 2.5m11 11L20 20M4 20l2.5-2.5m11-11L20 4"/></svg><span></span></button>
  <button type="button" class="hold"></button>
 </div>`;
}
function backdrop(scope,small=false,callback=()=>{}){
 const sea=$('.polar-sky',scope);
 const sky=window.PolarScene?.mount(sea,asset('reunion/iceblue.webp'),{small,frost:snowMode,still:calm});
 const snow=$('.day-change',scope),hold=$('.hold',scope);
 const update=()=>{
  if(!snow||!hold)return;
  $('span',snow).textContent=snowMode?t('飞雪','Snow'):t('晨光','Dawn');
  snow.title=snowMode?t('切换晨光','Switch to dawn'):t('切换飞雪','Switch to snow');
  snow.setAttribute('aria-label',snow.title);snow.setAttribute('aria-pressed',String(snowMode));
  hold.title=calm?t('播放环境动效','Play motion'):t('暂停环境动效','Pause motion');
  hold.setAttribute('aria-label',hold.title);hold.innerHTML=I(calm?'play':'pause',16);
  scope.classList.toggle('snowing',snowMode);
  scope.classList.toggle('calm',calm);
 };
 if(snow)snow.onclick=()=>{snowMode=!snowMode;sky?.snow(snowMode);update();callback()};
 const pause=stop=>{calm=stop;sky?.pause(calm);update();callback()};
 if(hold)hold.onclick=()=>pause(!calm);
 const preference=()=>pause(reduceMotion.matches);
 reduceMotion.addEventListener('change',preference);
 update();
 return ()=>{sky?.destroy();reduceMotion.removeEventListener('change',preference)};
}
function exhibit(){
 if(Object.hasOwn(byId,arg))exhibitionId=arg;
 document.body.dataset.exhibit='true';footer.hidden=true;
 main.innerHTML=`<div class="exhibit">
   <div class="polar-sky" aria-hidden="true"></div>
   <section class="ex-hero">
    <div class="ex-copy" aria-live="polite"></div>
    <div class="ex-animal" tabindex="0" role="group" aria-busy="true">
     <div class="ex-contact"></div><div class="ex-poster"></div>
    </div>
    <div class="ex-tools">
     <button class="ex-wing" type="button" aria-pressed="false" disabled>${I('waves',18)}<span>${t('展鳍','Spread')}</span></button>
     <button class="ex-reset" type="button" aria-label="${t('恢复初始角度','Reset angle')}" title="${t('恢复初始角度','Reset angle')}">${I('reset',17)}</button>
    </div>
    <div class="ex-hint">${I('spin',17)} <span>${t('拖动旋转','Drag to turn')}</span></div>
    ${polarControls()}
   </section>
   <nav class="ex-shelf" aria-label="${t('切换标本','Choose specimen')}">
    <div class="ex-topline">
      <span class="ex-collection">${t('企鹅科','Spheniscidae')}<i></i>${t('6 属 · 19 种','6 genera · 19 species')}</span>
      <div class="ex-mode">${H('studio/head',t('羽毛特写','Feather details'),'focus','plain')}${H('studio/all',t('全部标本','All specimens'),'grid','plain')}</div>
    </div>
    <div class="ex-rail">
     <button class="ex-prev" aria-label="${t('上一只','Previous specimen')}">${I('prev',22)}</button>
     <div class="ex-scroll">${birds.map(b=>`<button type="button" data-id="${b.slug}" title="${esc(nameOf(b))}" aria-label="${esc(nameOf(b))}"><img alt="" draggable="false" loading="lazy" src="${asset('mini/'+b.slug+'.webp')}"><span>${smallName(b)}</span></button>`).join('')}</div>
     <button class="ex-next" aria-label="${t('下一只','Next specimen')}">${I('next',22)}</button>
    </div>
   </nav>
  </div>`;
 const root=$('.exhibit'),caption=$('.ex-copy'),target=$('.ex-animal'),poster=$('.ex-poster'),contact=$('.ex-contact');
 const spread=$('.ex-wing'),reset=$('.ex-reset'),track=$('.ex-scroll');
 let engine=getRenderer(),info=null,dead=false,ticket=0,raf=0,now=0,phase=0,selected=byId[exhibitionId];
 let frost=snowMode?1:0;
 let startAngle=0,base=0,yaw=0,pitch=0,lastPitch=0,arm=0,open=0,drag=false,hand=false,strip=null,aspect=1;
 const climate=backdrop(root,false,()=>{now=0;frame()});
 function frame(){if(!dead&&!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
 function fit(){
  aspect=target.clientWidth/Math.max(1,target.clientHeight);
  if(info)engine?.resize(target.clientWidth,target.clientHeight);
  frame();
 }
 function draw(ms){
   raf=0;
   if(dead||document.hidden)return;
   if(!info&&!strip)return;
   if(!drag&&now&&ms-now<32){frame();return}
   const dt=now?Math.min(.12,(ms-now)/1000):0;now=ms;
   frost=calm?+snowMode:frost+(+snowMode-frost)*(1-Math.exp(-dt*2.1));
   if(Math.abs(frost-Number(snowMode))<.002)frost=+snowMode;
   const alive=!calm&&!hand&&!drag&&!modal.open;
   if(alive)phase+=dt;
   const follow=calm||drag?1:1-Math.exp(-dt*10.2);
   const goal=base+(hand||drag?0:.29*Math.sin(phase*.49)+.085*Math.sin(phase*1.013));
   yaw+=(goal-yaw)*follow;
   lastPitch+=(pitch-lastPitch)*follow;
   arm+=(open-arm)*(calm?1:1-Math.exp(-dt*5.9));
   if(Math.abs(open-arm)<.001)arm=open;
   if(info){
    const maxH=innerWidth<741?.845:.858;
    // On narrow screens the visible width matters more than the depth
    // of the bill or tail. Follow the projected hull with a gentle margin.
    const hull=info.outline;
    let left=0,right=0;
    for(let i=0;i<hull.length;i+=2){
      const x=hull[i]*Math.cos(yaw)+hull[i+1]*Math.sin(yaw);
      left=Math.min(left,x);right=Math.max(right,x);
    }
    const pad=.055;
    const closed=Math.min(info.radius,(right-left)*.5+pad);
    const need=closed*(1-arm)+Math.max(info.openRadius,closed)*arm;
    const span=Math.min(maxH,.936*aspect/need);
    const shift=clamp((maxH*info.radius/aspect-.75)*2.2,0,1);
    const horizontal=-(left+right)*.5*(1-arm)*shift;
    const toe=.065+.195*(maxH-span);
    const angle=lastPitch;
    engine.draw({sun:true,span,base:.5-toe,yaw,pitch:angle,x:horizontal,open:arm,frost});
    const [gx,,gz]=info.ground;
    contact.style.left=50+50*span*(gx*Math.cos(yaw)+gz*Math.sin(yaw)+horizontal)/aspect+'%';
    contact.style.bottom=(toe*100)+'%';
    contact.style.width=Math.min(51,span*42/aspect)+'%';contact.style.opacity=String(.94-Math.abs(angle)*1.6);
    target.dataset.mode='webgl';poster.hidden=true;target.setAttribute('aria-busy','false');
   }else if(strip)frameStyle(strip,yaw);
   if(alive||drag||frost!==Number(snowMode)||arm!==open||Math.abs(goal-yaw)>.0003||Math.abs(pitch-lastPitch)>.0003)frame()
 }
 function wings(on){
  open=+on;spread.setAttribute('aria-pressed',String(on));
  $('span',spread).textContent=on?t('收鳍','Fold'):t('展鳍','Spread');
  frame();
 }
 function useStrip(b){
   if(dead||selected!==b)return;
   engine?.canvas.remove();engine?.cancel();engine=null;info=null;
   spread.hidden=true;target.dataset.mode='turntable';poster.hidden=false;
   const pre=new Image();
   pre.onload=()=>{
    if(dead||selected!==b)return;
    poster.innerHTML='<span class="turntable ex-orbit"></span>';
    strip=poster.firstChild;strip.style.backgroundImage='url('+pre.src+')';frameStyle(strip,yaw);
    target.setAttribute('aria-busy','false');frame();
   };
   pre.onerror=()=>{if(!dead&&selected===b)target.setAttribute('aria-busy','false')};
   pre.src=asset('angles/'+b.slug+'.webp');
 }
 function lost(e){e.preventDefault();rendererFailed=true;sharedRenderer=null;useStrip(selected)}
 const canvas=engine?.canvas;
 if(canvas){target.append(canvas);canvas.removeAttribute('style');canvas.setAttribute('aria-hidden','true');canvas.addEventListener('webglcontextlost',lost)}
 function choose(b,update=true){
   const n=++ticket,id=b.slug,d=textOf(b);
   exhibitionId=id;selected=b;info=strip=null;hand=false;phase=pitch=lastPitch=now=arm=0;
   yaw=base=startAngle=poseFor(id);wings(false);spread.disabled=true;
   target.setAttribute('aria-label',nameOf(b)+' · '+t('拖动旋转，左右方向键切换物种','Drag to turn. Use arrow keys for species.'));
   target.dataset.mode='loading';target.setAttribute('aria-busy','true');
   poster.hidden=false;poster.innerHTML=plate(id,'','eager');
   caption.innerHTML=`<div class="ex-spec">
      <p class="ex-kicker"><span>${num(b.idx+1,2)} <i>/</i> 19</span><b></b><em>${t(b.en,b.scientific.split(' ')[0])}</em><small>${b.en.replace(/ Penguin$/,'')}</small></p>
      <h1 class="${(log.lang==='en'?b.en.length/3.85:b.name.length)>=7?'longer':(log.lang==='en'?b.en.length/3.8:b.name.length)>5?'long':''}">${nameOf(b)}</h1><p class="ex-latin">${b.scientific}</p>
      <p class="ex-mark">${esc(d.marks[0])}${t('。','')}</p>
      <div class="ex-numbers">
       <div><button type="button" data-do="evidence:${id}:scale" title="${heightHint()}" aria-haspopup="dialog"><small>${t('参考身高','Reference height')}</small><strong>${scale.cm(b)} <span class="ex-unit">cm${scale.mark(b)}</span></strong></button></div>
       <div><button type="button" data-do="evidence:${id}:metrics" aria-haspopup="dialog"><small>${t('体重','Weight')}</small><strong>${b.weight} <span class="ex-unit">kg</span></strong></button></div>
       <div><button type="button" data-do="evidence:${id}:status" aria-haspopup="dialog"><small>${t('保护等级','IUCN')}</small><strong>${t(statusName(b.status)+' · ','')}${b.status}</strong></button></div>
      </div>
      <div class="ex-links"><a class="ex-enter" href="#model/${id}">${t('观察标本','Explore in 3D')}<svg width="28" height="15" viewBox="0 0 28 15" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M1 7.5h25M19 1l7 6.5-7 6.5"/></svg></a>
       ${H('sources/'+id,t('资料出处','Sources'),'book','ex-credit')}</div></div>`;
   if(update){
     const path='studio/'+id;history.replaceState(history.state,'','#'+path);currentRoute=path;arg=id;
   }
   document.title=nameOf(b)+' · '+t('企鹅大全 · 3D 标本','Penguin Atlas · 3D');
   const items=$$('button',track);
   for(const btn of items)btn.setAttribute('aria-pressed',String(btn.dataset.id===id));
   const item=items[b.idx],scroll=item.offsetLeft-(track.clientWidth-item.clientWidth)/2;
   track.scrollTo({left:Math.max(0,scroll),behavior:update&&!calm?'smooth':'instant'});
   if(!engine){useStrip(b);return}
   engine.use(id).then(f=>{
    if(dead||n!==ticket||!engine)return;
    info=f;spread.disabled=false;fit()
   }).catch(e=>{if(!dead&&n===ticket&&e.name!=='AbortError')useStrip(b)});
 }
 const previous=()=>choose(birds[wrap(selected.idx-1,birds.length)]);
 const next=()=>choose(birds[wrap(selected.idx+1,birds.length)]);
 const keys=e=>{
  if(modal.open||e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();e.key==='ArrowLeft'?previous():next();
  }
 };
 const wake=()=>{now=0;frame()};
 document.addEventListener('keydown',keys);document.addEventListener('visibilitychange',wake);
 $('.ex-prev',root).onclick=previous;$('.ex-next',root).onclick=next;
 track.onclick=e=>{const btn=e.target.closest('[data-id]');if(btn&&btn.dataset.id!==selected.slug)choose(byId[btn.dataset.id])};
 spread.onclick=()=>wings(!open);
 reset.onclick=()=>{hand=false;phase=0;base=startAngle;pitch=0;wings(false);frame()};
 gestures(target,{
  start(){drag=true;hand=true;base=yaw;frame()},
  move(dx,dy){base+=dx*.009;pitch=clamp(pitch+dy*.002,-.24,.25);frame()},
  end(){drag=false;frame()}
 });
 const observer=new ResizeObserver(fit);observer.observe(target);
 choose(selected,false);
 dispose=()=>{
  dead=true;ticket++;observer.disconnect();cancelAnimationFrame(raf);climate();
  document.removeEventListener('keydown',keys);document.removeEventListener('visibilitychange',wake);
  if(canvas){canvas.removeEventListener('webglcontextlost',lost);canvas.remove()}
  engine?.cancel();delete document.body.dataset.exhibit;
 };
}

function specimenSwitch(){
 return `<nav class="specimen-switch" aria-label="${t('标本视角','Specimen views')}">${[
  ['studio/all','ruler',t('同尺全身','To scale')],['studio/head','focus',t('羽毛特写','Feather detail')]
 ].map(([href,icon,label])=>`<a href="#${href}"${(arg==='head')===(href==='studio/head')?' aria-current="page"':''}>${I(icon,17)}${label}</a>`).join('')}</nav>`;
}
function headCard(b){
 const id=b.slug;
 const [,zh,en]=evidence.forBird(b).views[0];
 return `<article class="birdcard head-study">
 <a href="#model/${id}/head"><div class="thumb">
 <img src="${asset('plumage/'+id+'.webp')}" data-file="plumage/${id}.webp" width="620" height="521" alt="${esc(nameOf(b)+' · '+t(zh,en))}" draggable="false" loading="lazy">
 <span class="head-mark">${I('focus',15)} ${t(zh,en)}</span></div>
 <div class="b-text"><div class="b-aux"><span>${t(b.genus,b.scientific.split(' ')[0])}</span>${stat(b)}</div>
 <h3>${nameOf(b)}</h3><i>${b.scientific}</i></div></a>${bookButton(id,'favorites','mini-save round')}</article>`;
}

function catalog(studio){
 const total=birds.length;
 if(studio&&$('.studio-day',main)){dispose?.();dispose=null}
 const describe=studio&&arg==='head'?t('逐只看眼环、耳斑和冠羽。点开任意一张，可转动模型，和野外照片对照。','Inspect eye rings, ear patches and crests. Open a portrait to turn it or compare it with field photographs.'):studio?t('拖动企鹅看不同角度，点开可展鳍、对照实拍和查阅出处。','All 19 models share an adult height scale. Drag to turn, or open to spread flippers, compare field photos and check sources.'):t('每种企鹅两张野外照片。看清它的模样，再看看它生活的地方。','Two wild photographs for each species, from close portraits to colony life.');
 main.innerHTML=`<div class="wrap catalog${studio?' studio-day':''}">
 ${heading(studio?t('立体图版 · 19 种','19 SPECIMENS'):t('野外影像 · 38 张','38 FIELD PHOTOGRAPHS'),studio?(arg==='head'?t('羽毛特写','Feather studies'):t('标本目录','Specimens')):t('野外实拍','Field photographs'),describe,studio?`<div class="tools">${H('studio',t('返回展厅','Exhibition'),'prev','plain foyer-link')}${iconBtn('info',heightHint(),'height-info')}${H('wall/3d',t('身高全图','Height chart'),'ruler','btn primary')}</div>`:H('quiz',t('识鹅练习','Try the quiz'),'focus','btn primary'),studio?'cube':'camera')}
 <div class="catalog-filter">${chips([['all',t('全部','All')],...clans.map(v=>[v,clanName(v)])],category,'clan')}<div class="options">${selectField('mobile-clan',[['all',t('全部属','All genera')],...clans.map(v=>[v,clanName(v)])],category,'mobile-clan')}${selectField('guard',[['',t('全部等级','All categories')],...['CR','EN','VU','NT','LC'].map(s=>[s,statusName(s)])],guard)}${selectField('sort',[['order',t('图鉴顺序','Atlas order')],['large',t('身高从高到低','By height')],['alpha',t('学名排序','Scientific name')]],orderBy)}</div></div>
 <div class="catalog-tools">${studio?specimenSwitch():''}${searchBox(t('搜名称、特征或分布地','Name, field mark or location'),'catalogSearch',selectText)}<span class="metatext" id="results" aria-live="polite"></span></div>
 <div id="cards"></div></div>`;
 $('#catalogSearch').oninput=e=>{selectText=e.target.value;renderCards(studio)};
 $('#mobile-clan').onchange=e=>{category=e.target.value;catalog(studio)};
 $('#guard').onchange=e=>{guard=e.target.value;catalog(studio)};
 $('#sort').onchange=e=>{orderBy=e.target.value;catalog(studio)};
 renderCards(studio);
 if(studio){
  const panel=$('.studio-day .heading');
  panel.insertAdjacentHTML('afterbegin','<div class="polar-sky" aria-hidden="true"></div>');
  panel.insertAdjacentHTML('beforeend',polarControls());
  dispose=backdrop(panel,true);
 }
}
function birdCard(b,studio=false){
 if(studio&&arg==='head')return headCard(b);
 return `<article class="birdcard ${studio?'specimen-card':'photo-card'}">
 <a href="#${studio?'model':'photo'}/${b.slug}"><div class="thumb">${studio?`<div class="card-measure"><span class="measured" data-cm="${scale.cm(b)}" style="height:${scale.cm(b)/1.2}%">${boothImage(b,'lazy')}</span></div><span class="model-tag">${I('cube',16)} ${stature(b)}</span>`:pic(b.pics[0],true,nameOf(b))}</div><div class="b-text"><div class="b-aux"><span>${t(b.genus,b.scientific.split(' ')[0])}</span>${stat(b)}</div><h3>${nameOf(b)}</h3><i>${b.scientific}</i></div></a>${bookButton(b.slug,'favorites','mini-save round')}</article>`;
}
function renderCards(studio){
 let list=birds.filter(b=>(category==='all'||b.scientific.startsWith(category+' '))&&(!guard||guard===b.status)&&match(b,selectText));
 if(orderBy==='large')list.sort(scale.order);
 if(orderBy==='alpha')list.sort((a,b)=>a.scientific.localeCompare(b.scientific));
 $('#results').textContent=t('共 '+list.length+' 种',list.length+' species');
 $('#cards').innerHTML=list.length?`<div class="bird-grid ${studio?'model-grid':''}">${list.map(b=>birdCard(b,studio)).join('')}</div>`:empty(t('没找到匹配的企鹅','No matches'),pill(t('清除筛选','Clear filters'),'catalog-reset','reset'));
 if(studio&&arg!=='head')$$('.specimen-card>a').forEach((el,i)=>turnTile(el,list[i].slug));
}
function contentLink(id,key='model'){return H(key+'/'+id,nameOf(byId[id]),'','plain')}
let sharedRenderer,rendererFailed=false;
function getRenderer(){
 if(sharedRenderer)return sharedRenderer;
 if(rendererFailed||!window.Flock)return null;
 try{
   const canvas=document.createElement('canvas');
   if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})){rendererFailed=true;return null}
   sharedRenderer=Flock.makeStage(canvas,{pixelRatio:Math.min(2,Math.max(1.2,devicePixelRatio||1))});
   return sharedRenderer
 }
 catch(e){rendererFailed=true;return null}
}
function gestures(el,handlers){
 const fingers=new Map();let dx=0,dy=0,space=0,sx=0,sy=0,moved=false;
 const pinch=()=>{const [a,b]=Array.from(fingers.values());return Math.hypot(a.x-b.x,a.y-b.y)};
 const xy=e=>({x:e.clientX,y:e.clientY});
 el.onpointerdown=e=>{
   if(e.button!==0)return;
   el.setPointerCapture(e.pointerId);fingers.set(e.pointerId,xy(e));sx=dx=e.clientX;sy=dy=e.clientY;
   moved=fingers.size>1;if(moved)space=pinch();
   el.classList.add('dragging');handlers.start?.()
 };
 el.onpointermove=e=>{
   if(!fingers.has(e.pointerId))return;
   fingers.set(e.pointerId,xy(e));let x=e.clientX,y=e.clientY;
   if(fingers.size>1){const d=pinch();if(space&&d)handlers.zoom?.(d/space);space=d}
   else if(Math.abs(x-sx)+Math.abs(y-sy)>2||moved){
    moved=true;handlers.move?.(x-dx,y-dy,e.shiftKey)
   }
   dx=x;dy=y;
 };
 const end=e=>{if(!fingers.has(e.pointerId))return;fingers.delete(e.pointerId);
  if(fingers.size){const a=fingers.values().next().value;dx=a.x;dy=a.y}
  else{el.classList.remove('dragging');handlers.end?.(moved)}
 };
 el.onpointerup=end;el.onpointercancel=end;
 if(handlers.zoom)el.addEventListener('wheel',e=>{e.preventDefault();handlers.zoom(Math.exp(-clamp(e.deltaY,-80,80)*.0026))},{passive:false});
}
let sceneControl,lifeSize=false;
function bindModel(id){
 const host=$('#render'),view=$('#stage'),bird=byId[id];
 if(!host)return ()=>{};
 const engine=getRenderer(),cm=scale.cm(bird),lock=$('[data-do="model:scale"]',view);
 const study=$('.study-bird',host),phoneRef=$('.match-panel',view);
 const status=$('.model-caption'),poster=$('.model-loading',host);
 const fitRatio=()=>host.clientWidth/Math.max(1,host.clientHeight);
 const rest=()=>({yaw:poseFor(id),pitch:.042,zoom:1,open:0,x:0,y:0,ax:0,ay:0,az:0});
 let now=rest(),target=rest(),ready=false,pan=false,photoMode=false,dead=false,spin=false,last=0,raf=0;
 let fallback=false,stripHost,strip,photoIndex=0,frame,selected='natural',compare=false,focus=null;
 const spinButton=$('[data-do="model:spin"]'),armButton=$('[data-do="model:spread"]');
 const setEmphasis=(node,v)=>node?.setAttribute('aria-pressed',String(!!v));
 function active(which=''){
   selected=which;
   $$('#views [data-view],.landmark[data-view]').forEach(el=>setEmphasis(el,el.dataset.view===which));
   setEmphasis(armButton,target.open);
   if(armButton){
    armButton.title=target.open?t('收起双鳍','Fold flippers'):t('展开双鳍','Spread flippers');
    armButton.setAttribute('aria-label',armButton.title);
    $('span',armButton).textContent=target.open?t('收鳍','Fold'):t('展鳍','Spread');
   }
 }
 function mode(isPhoto){
   photoMode=isPhoto;
   view.classList.toggle('portrait-view',isPhoto);
   view.classList.toggle('height-locked',lifeSize);
   setEmphasis(lock,lifeSize);
   lock.title=lifeSize?t('恢复单只近看','Return to close view'):t('固定厘米尺，换一只也能比身高','Keep the scale between species');
   lock.setAttribute('aria-label',lock.title+' · '+stature(bird));
   status.textContent=photoMode?t('AI 原画 · 拖动看模型','AI artwork · Drag for 3D'):fallback?t('36 帧转台 · 拖动换角度','36 views · Drag to turn'):!ready?t('正在载入立体模型…','Loading the 3D model…'):lifeSize?t('同尺已固定 · 换一种比身高','Scale locked · Change species to compare'):t('拖动旋转 · 滚轮或双指缩放','Drag to turn · Scroll or pinch to zoom');
 }
 function setSpin(v){
   spin=v;setEmphasis(spinButton,v);
   spinButton.setAttribute('aria-label',v?t('暂停','Pause'):t('旋转','Rotate'));
   spinButton.innerHTML=I(v?'pause':'play',14)+'<span>'+(v?t('暂停','Pause'):t('旋转','Rotate'))+'</span>';tick()
 }
 function setPan(v){pan=v;host.classList.toggle('panning',pan);setEmphasis($('[data-do="model:pan"]'),pan)}
 function closeUp(which){
   if(!frame?.[which])return;
   const {yaw,pitch,width,height,ax,ay,az}=frame[which];
   const split=compare&&!matchMedia('(max-width:540px) and (orientation:portrait)').matches;
   // Stacked field photos leave the camera tools on the right. Reserve
   // the same space as the single-bird view so they never cover the bill.
   const free=fitRatio()*(split?.89:host.clientWidth<410?.737:.79);
   const span=Math.min(3.7,free*2/(width+.025),1.41/(height+.024));
   const delta=Math.round((target.yaw-yaw)/(Math.PI*2));
   target={...rest(),yaw:yaw+delta*2*Math.PI,pitch,ax,ay,az,x:split?0:-(host.clientWidth<410?.105:.065)*fitRatio()/span,zoom:span/baseFit()};
 }
 function baseFit(){
   // Fit a full orbit, including an extended wing or a long brush tail.
   const radius=frame?.radius||scale.orbitWidth(bird)/cm;
   const room=compare?.91:host.clientWidth<500?.79:.84;
   const headroom=host.clientHeight<360?.743:.787;
   return Math.min(headroom,room*fitRatio()/Math.max(.40,radius));
 }
 const clampZoom=q=>clamp(q,.54,4.1/baseFit());
 function zoom(ratio){lifeSize=false;mode(photoMode);focus=null;target.zoom=clampZoom(target.zoom*ratio);tick()}
 function paint(ts){
   raf=0;if(dead||!host.isConnected)return;
   const dt=last?clamp((ts-last)/1000,.003,.055):.016;last=ts;
   if(spin)target.yaw+=dt*.41;
   const tween=reduceMotion.matches?1:1-Math.exp(-dt*14);
   let animate=false;
   for(const k of Object.keys(target)){
     const dif=target[k]-now[k];
     if(Math.abs(dif)>.0002){now[k]+=dif*tween;animate=true}else now[k]=target[k];
   }
   const aspect=fitRatio(),fit=baseFit(),common=Math.min(.743,aspect*.818);
   const clear=compare?.89:host.clientWidth<500?.746:.821;
   const openFit=Math.min(.725,aspect*clear/Math.max(.5,frame?.openRadius||1.44));
   const span=lifeSize?common*cm/120:((1-now.open)*fit+now.open*openFit)*now.zoom;
   const base=common*.5;
   const dx=lifeSize?0:now.x*host.clientHeight*span*.5;
   const dy=lifeSize?0:-now.y*host.clientHeight*span*.5;
   host.style.setProperty('--ruler-h',common*100+'%');
   const position=(node,size=span)=>{
     node.style.height=size*100+'%';
     node.style.bottom=(.5-(lifeSize?base:size/2))*100+'%';
     node.style.transform='translate('+dx+'px,'+dy+'px)';
   };
   if(photoMode)position(study);
   if(!photoMode&&ready&&!fallback)engine.draw({...now,zoom:span*1.136,span:lifeSize?span:0,base});
   if(!photoMode&&fallback){
     position(stripHost);
     const k=wrap(Math.round(now.yaw*18/Math.PI),36);
     scale.frame(strip,id,k,true);frameStyle(strip,now.yaw);
   }
   const close=now.ay>.16||(span>.98&&Math.abs(now.pitch)<1.12);
   if(view.classList.contains('near')!==close)view.classList.toggle('near',close);
   const grounded=ready&&!photoMode&&!focus&&!close&&span<.96&&Math.abs(now.pitch)<.43&&Math.abs(now.y)<.05;
   const shadow=$('.foot-contact',host);
   shadow.hidden=!grounded;
   if(grounded){
     const [x,y,z]=frame.ground;
     const a=Math.cos(now.yaw),b=Math.sin(now.yaw),rotZ=z*a-x*b;
     const foot=x*a+z*b,level=y*Math.cos(now.pitch)-rotZ*Math.sin(now.pitch);
     shadow.style.bottom=(.5+(lifeSize?-base:(level+now.y)*span/2))*100+'%';
     shadow.style.width=(.475*span*host.clientHeight)+'px';
     shadow.style.opacity=String(.96*(1-Math.abs(now.pitch)/.43));
     shadow.style.marginLeft=dx+foot*span*.5*host.clientHeight+'px';
   }
   if(ready||fallback||photoMode)host.classList.add('ready');
   if((animate||spin)&&!document.hidden)tick();
 }
 function tick(){if(!raf&&!dead)raf=requestAnimationFrame(paint)}
 function resize(){
   if(engine&&!fallback)engine.resize(host.clientWidth,host.clientHeight);
   if(focus)closeUp(focus);tick();
 }
 function panel(){
   const img=bird.pics[photoIndex];
   phoneRef.innerHTML=`<a class="match-still" href="#photo/${id}/${photoIndex+1}" aria-label="${esc(t('放大实拍','Open field photo'))}">${pic(img,false,captionFor(bird,photoIndex),'eager')}</a>
    <div class="compare-credit">${credit(img)}</div>
    <button class="btn glass" data-do="model:otherPhoto" aria-label="${t('切换实拍','Switch photo')}">${I('swap',14)} ${photoIndex+1} / 2</button>`;
 }
 function compareMode(){
   compare=!compare;view.classList.toggle('matching',compare);
   phoneRef.hidden=!compare;
   if(compare)panel();
   const btn=$('[data-do="model:match"]');
   setEmphasis(btn,compare);
   btn.innerHTML=I(compare?'close':'camera',16)+'<span>'+(compare?t('收起实拍','Close photo'):t('实拍对照','Field photo'))+'</span>';
   resize()
 }
 function control(key){
   if(key==='match')return compareMode();
   if(key==='otherPhoto'){photoIndex=1-photoIndex;panel();$('[data-do="model:otherPhoto"]').focus({preventScroll:true});return}
   if(key==='plus'||key==='minus')return zoom(key==='plus'?1.23:1/1.23);
   if(key==='pan'){lifeSize=false;mode(photoMode);setPan(!pan);tick();return}
   if(key==='spin'){
     mode(false);active();focus=null;
     if(!spin){target.x=target.y=target.ax=target.ay=target.az=0;target.zoom=1;target.pitch=.045}
     return setSpin(!spin)
   }
   if(key==='scale'){
     lifeSize=!lifeSize;focus=null;setPan(false);setSpin(false);
     target={...rest(),yaw:target.yaw,pitch:0};now={...target};
     mode(photoMode);active(photoMode?'portrait':'');tick();return;
   }
   if(key==='spread'&&!ready)return;
   if(['head','above','spread','reset'].includes(key))lifeSize=false;
   if(key==='reset')key='natural';
   if(fallback&&key==='above')key='front';
   const old=target,dist=old.yaw;
   focus=(key==='head'||key==='above')?key:null;
   mode(key==='portrait');setSpin(false);setPan(false);
   target=rest();
   if(key==='front'||key==='spread')target.yaw=0;
   if(key==='side'||key==='far')target.yaw=(key==='far'?-1:1)*(window.Flock?.sideYaw?.(id)??-Math.PI/2);
   if(key==='back')target.yaw=Math.PI;
   if(key==='spread'){
     if(fallback)return;
     target.open=old.open?0:1;
     target.pitch=.081;
     if(!target.open)key='front';
   }
   if(focus&&frame)closeUp(focus);
   if(focus&&fallback){
     target.yaw=window.Flock?.sideYaw?.(id)??-Math.PI/2;
     target.y=-.685;target.zoom=Math.min(2.01/baseFit(),3);
   }
   target.yaw+=Math.PI*2*Math.round((dist-target.yaw)/(2*Math.PI));
   if(photoMode)now={...target};
   active(key);tick();
 }
 function useStrip(){
   if(dead||fallback)return;
   if(engine){engine.canvas.remove();engine.cancel()}
   fallback=true;ready=false;
   stripHost=document.createElement('span');stripHost.className='study-sequence measured';
   strip=document.createElement('span');strip.className='turntable model-strip';
   stripHost.append(strip);host.append(stripHost);
   const preview=new Image();
   preview.onload=()=>{
     if(dead)return;
     strip.style.backgroundImage='url('+preview.src+')';poster.hidden=true;tick();
   };
   preview.onerror=()=>{
     if(dead)return;
     status.textContent=t('转台暂不可用，显示模型图版','Turntable unavailable · Static plate');
     for(const b of $$('#views button:not([data-view="portrait"]),.vertical button,.landmark',view.parentElement))b.disabled=true;
   };
   preview.src=asset('angles/'+id+'.webp');
   armButton.hidden=true;$('[data-do="model:above"]').hidden=true;
   $$('[data-view="above"]').forEach(el=>el.hidden=true);
   view.dataset.mode='turntable';host.setAttribute('aria-busy','false');
   if(selected==='above'||selected==='head'||target.open)control(selected==='head'?'head':'natural');
   mode(photoMode);tick();
 }
 function lost(e){e.preventDefault();rendererFailed=true;sharedRenderer=null;useStrip()}
 const obs=new ResizeObserver(resize);obs.observe(host);
 armButton.disabled=true;mode(false);active('natural');resize();
 if(engine){
   host.append(engine.canvas);engine.canvas.removeAttribute('style');
   engine.canvas.setAttribute('aria-hidden','true');
   engine.canvas.addEventListener('webglcontextlost',lost);
   engine.use(id).then(info=>{
    if(dead||fallback)return;
    frame=info;ready=true;armButton.disabled=false;
    view.dataset.mode='webgl';host.setAttribute('aria-busy','false');poster.hidden=true;
    mode(photoMode);resize();
    if(focus)now={...target};
    if(extra==='spread'&&selected==='natural')control('spread');
   }).catch(err=>{if(!dead&&err.name!=='AbortError')useStrip()});
 }else useStrip();
 gestures(host,{
   start(){setSpin(false);},
   move(x,y,shift){
    focus=null;
    if(shift||pan){
     lifeSize=false;mode(photoMode);const k=2/(host.clientHeight*baseFit()*now.zoom);
     target.x=clamp(target.x+x*k,-1.35,1.35);target.y=clamp(target.y-y*k,-1.15,1.15);
    }else{
     if(photoMode)mode(false);active();target.yaw+=x*4.65/Math.max(200,host.clientWidth);
     if(!lifeSize&&!fallback)target.pitch=clamp(target.pitch+y*.006,-1.34,1.51);
    }
    tick();
   },zoom
 });
 const key=e=>{
  if(modal.open||e.metaKey||e.altKey||e.ctrlKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();setSpin(false);active();focus=null;if(photoMode)mode(false);
   if(e.key==='ArrowLeft')target.yaw-=.234;if(e.key==='ArrowRight')target.yaw+=.234;
   if(!fallback&&(e.key==='ArrowUp'||e.key==='ArrowDown')){lifeSize=false;mode(false);target.pitch=clamp(target.pitch+(e.key==='ArrowUp'?.19:-.19),-1.3,1.45)}
   tick();
  }
  if(e.key==='='||e.key==='+')control('plus');if(e.key==='-')control('minus');if(e.key==='0')control('reset');
 };
 document.addEventListener('keydown',key);
 document.addEventListener('visibilitychange',tick);
 sceneControl=control;
 if(['head','back','above','side','far','front','portrait','match'].includes(extra))control(extra);
 return ()=>{
   dead=true;cancelAnimationFrame(raf);obs.disconnect();document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',tick);
   sceneControl=null;
   if(engine){engine.canvas.removeEventListener('webglcontextlost',lost);engine.canvas.remove();engine.cancel()}
 };
}

// Each portrait retains the species as the reader moves between media.
const textOf=b=>log.lang==='en'&&b.text?b.text:b;
const sourceNames={'BirdLife 物种档案':'BirdLife factsheet','澳大利亚南极计划':'Australian Antarctic Program','IUCN 2026 年公告':'IUCN release, 2026','新西兰鸟类在线图鉴':'New Zealand Birds Online','《科学》睡眠研究':'Science · Sleep study','菲利普岛自然公园':'Phillip Island Nature Parks','IUCN 企鹅专家组':'IUCN Penguin Specialist Group','《动物行为》个体识别研究':'Animal Behaviour · Recognition','加拉帕戈斯保护信托':'Galápagos Conservation Trust','芝加哥大学':'University of Chicago','全球企鹅学会':'Global Penguin Society','PLOS ONE 繁殖研究':'PLOS ONE · Breeding','BirdLife 2026 评估决定':'BirdLife 2026 decisions','BirdLife 评估说明':'BirdLife assessment'};
const sourceLinks=b=>ext(evidence.forBird(b).doi,'IUCN · '+b.assessment+' (DOI)')+b.sources.map((s,i)=>ext(s,t(b.sourceTitles[i],sourceNames[b.sourceTitles[i]]||b.sourceTitles[i]))).join('')+(scale.shared(b)?ext(scale.groupRef,t('身高参考 · ASOC','Height · ASOC')):'');
const credit=p=>`<span class="credit">© ${ext(p.url,esc(p.author.replace(/^©\s*/,'')))} · ${ext(p.licenseUrl,esc(p.license))}</span>`;
const captionFor=(b,i)=>t(b.pics[i].caption,b.text?.captions[i]||b.en);
const placeFor=id=>places.find(p=>p.ids.includes(id));
const evidence=window.FieldEvidence;
const photoRights=()=>t('网页照片按原作许可缩放并转换为 WebP，缩略图另有裁切。点击作者看原件，点击许可查看使用条件。','Photographs were resized and converted to WebP. Thumbnails are cropped. Select the photographer for the original and the licence for its terms.');
const methodCopy=()=>t('以 PenguinTeo 公开的 AI 立绘为输入，使用 Tripo H3.5 生成三维网格，再校正朝向、比例、双鳍关节与材质。短羽贴合头颈和双鳍的生长方向，细纹写入颜色与法线贴图，眼、喙和脚分别保留光泽。羽片密度是视觉示意，背面和遮挡处为推算形态。野外照片用于辨认对照，模型不代表某一只实测个体。','Tripo H3.5 reconstructed the mesh from PenguinTeo’s AI illustration. Orientation, scale, flipper joints and materials were adjusted for the atlas. Short contour feathers follow the body and flippers. The colour and normal maps carry fine feather textures. The eyes, bill and feet retain their sheen. Feather density is illustrative and hidden surfaces are inferred. The field images are references for identification. The model depicts an illustrative adult.');
function cite(b,key,label){
 return pill(label,'evidence:'+b.slug+':'+key,'','cite-link','aria-haspopup="dialog" aria-label="'+esc(t('查看出处 · ','Sources · ')+label)+'"');
}
function citeList(b,urls){
 const e=evidence.forBird(b);
 return [...new Set(urls)].map(url=>{
  const extra=e.extra.find(a=>a[0]===url);
  const title=b.sourceTitles[b.sources.indexOf(url)];
  const label=extra?t(extra[1],extra[2]):
    url===e.paperDoi?t('研究论文 · DOI','Research paper · DOI'):url===e.doi?'IUCN · '+b.assessment+' (DOI)':url===evidence.easternFact?t('BirdLife 物种档案','BirdLife factsheet'):
    url===evidence.checklist?'AviList v2026':url===evidence.split?'Cornell Lab':
    url===evidence.decision?t('BirdLife 2026.1 · 清单第 8–10 行','BirdLife 2026.1 · rows 8–10'):
    url===scale.groupRef?t('南极与南大洋联盟','ASOC'):
    url===e.reference?t('原始立绘 · GitHub','Source artwork · GitHub'):url===evidence.tripo?'Tripo H3.5':
    url===evidence.feathers?t('澳大利亚南极计划 · 羽被','Australian Antarctic Program · plumage'):
    url===evidence.emperorStudy?t('帝企鹅羽被研究 · 2015','Emperor plumage study · 2015'):
    url===evidence.upstream?'PenguinTeo / penguin-atlas':t(title,sourceNames[title]||title);
  return ext(url,esc(label||new URL(url).hostname));
 }).join('');
}
function evidenceGroup(b,first){
 const data=evidence.forBird(b),d=textOf(b);
 const shared=scale.shared(b);
 const rows=[
  ['appearance',t('识别特征','Field marks'),d.marks.join(t('。',' '))+t('。',''),data.appearance],
  ['metrics',t('成鸟尺寸','Adult measurements'),sizeLabel(b)+' '+b.height+' cm　·　'+t('体重','Mass')+' '+b.weight+' kg',data.metrics],
  ['scale',t('模型比例','Model scale'),t('参考身高 ','Reference height ')+stature(b)+(shared?t('。东、西跳岩企鹅共用合并统计的 45–55 cm，按中点绘制。物种尺寸一栏列的是体长。',' · The two southern rockhoppers share the 45–55 cm group height. Body length is recorded separately.'):t('。身高有范围时取中点，四舍五入至厘米。姿态和个体会影响实际高度。',' · Ranges use a midpoint rounded to whole centimetres. Individual size and pose vary.')),[data.heightSource]],
  ['ecology',t('分布与食物','Range & diet'),d.range+t('。',' ')+d.diet+t('。',''),data.ecology],
  ['status',t('全球保护等级','Global Red List'),stat(b)+'　·　'+b.assessment+(d.statusNote?'<br>'+d.statusNote:'')+(data.note?'<br>'+t(...data.note):''),data.status],
  ['notes',t('观察手记','Field notes'),d.fact+(data.paper?'<small class="paper-ref">'+esc(data.paper)+'</small>':''),data.notes],
  ['model',t('模型来源','3D credits'),methodCopy()+(data.changes?'<br>'+t(...data.changes):''),[data.reference,evidence.tripo,evidence.upstream,evidence.feathers,evidence.emperorStudy]],
  ['taxonomy',t('学名与分类','Taxonomy'),'<i>'+b.scientific+'</i>'+(shared?t('　东、西跳岩企鹅分列。',' · Eastern and Western Rockhoppers are listed separately.'):''),shared?[evidence.checklist,evidence.split]:[evidence.checklist]]
 ];
 if(first){const n=rows.findIndex(row=>row[0]===first);if(n>0)rows.unshift(rows.splice(n,1)[0])}
 return rows.map(([key,title,body,urls])=>`<section class="evidence-row" data-claim="${key}"><h3>${title}</h3><div><p>${body}</p><div class="links">${citeList(b,urls)}</div></div></section>`).join('');
}
function pictureSources(b){
 return `<section class="rights"><h3>${t('野外照片 · 原件与许可','Field photographs & licences')}</h3>${b.pics.map((p,i)=>`<div class="source-photo"><a href="#photo/${b.slug}/${i+1}">${pic(p,true,captionFor(b,i))}</a><div>${ext(p.url,esc(p.title))}${credit(p)}</div></div>`).join('')}<p class="fineprint">${photoRights()}</p></section>`
}
function showEvidence(id,first){
 const b=byId[id];if(!b)return;
 dialog(`${dialogHeader(nameOf(b)+t(' · 资料出处',' · References'))}<div class="citations">${evidenceGroup(b,first)}${pictureSources(b)}<div class="evidence-end">${H('sources/'+id,t('在来源页打开','Open references page'),'book','btn full')}</div></div>`,'source-dialog');
}
function identification(b){
 const data=evidence.forBird(b);
 return `<div class="field-key"><div class="features">${data.views.map(([key,z,en])=>pill(t(z,en),'model:'+key,'focus','landmark','data-view="'+key+'" aria-pressed="false"')).join('')}</div>${cite(b,'appearance',t('识别依据','Field guide'))}</div>`
}
function speciesBibliography(b) {
 main.innerHTML=`<div class="wrap sources species-bib">
  <div class="detail-head"><div class="tools">${pill(t('返回','Back'),'back','prev','plain')}${H('sources',t('全部出处','All sources'),'book','plain')}</div>${selectField('cite-id',birds.map(x=>[x.slug,nameOf(x)]),b.slug)}</div>
  <div class="bib-grid"><aside><span class="overline">${t('物种资料','SPECIES ACCOUNT')} · ${num(b.idx+1,3)}</span><h1>${nameOf(b)}</h1><i>${b.scientific}</i><a href="#model/${b.slug}">${plate(b.slug,'bib-plate','eager')}</a><div class="tools">${H('model/'+b.slug,t('查看模型','3D model'),'cube','btn primary')}${H('photo/'+b.slug,t('看实拍','Photos'),'camera')}</div></aside>
  <div class="citations">${evidenceGroup(b)}${pictureSources(b)}</div></div></div>`;
 const sel=$('#cite-id');sel.setAttribute('aria-label',t('切换物种出处','Change species'));sel.onchange=()=>navigate('sources/'+sel.value);
}

const profile=(b,interactive=true)=>{
 const ref=(key,label)=>interactive?cite(b,key,label):label;
 const d=textOf(b),p=placeFor(b.slug);
 return `<dl class="stats">
 <div><dt>${ref('metrics',sizeLabel(b))}</dt><dd>${b.height} cm</dd></div>
 <div><dt>${ref('metrics',t('体重','Mass'))}</dt><dd>${b.weight} kg</dd></div>
 <div><dt>${ref('status',t('保护等级','IUCN status'))}${interactive?' <small>'+b.assessment+'</small>':''}</dt><dd>${stat(b)}</dd></div>
 </dl>${scale.shared(b)?pill(t('参考身高 50 cm* · 查看依据','Height reference 50 cm* · Source'),'height-info','ruler','plain scale-note shared-reference'):''}${interactive?`<dl class="bio"><div><dt>${ref('ecology',t('分布','Range'))}</dt><dd>${d.range}</dd></div><div><dt>${ref('ecology',t('食物','Diet'))}</dt><dd>${d.diet}</dd></div><div><dt>${t('漫游','Tour')}</dt><dd>${H('walk/'+p.key+'/'+b.slug,titleOf(p),'pin','plain')}</dd></div></dl>`:''}`
};
let medium=0,stageExpanded=false,focusBeforeExpand;
function frameExpand(on=!stageExpanded){
 const stage=$('#stage');if(!stage)return;
 stageExpanded=on;
 stage.classList.toggle('expanded',on);document.documentElement.classList.toggle('immersed',on);
 const button=$('[data-do="expand"]',stage);
 if(button){button.innerHTML=I(on?'collapse':'expand');button.setAttribute('aria-label',button.title=on?t('退出全屏','Exit full view'):t('放大浏览','Full view'))}
 if(on){focusBeforeExpand=document.activeElement;stage.focus({preventScroll:true})}
 else{focusBeforeExpand?.focus({preventScroll:true});focusBeforeExpand=null}
 for(const el of [mast,footer,...$$('.detail> :not(.focus-grid),.focus-grid>aside,.chamber> :not(#stage)')])el.inert=on;
}
function detailModes(b){
 return `<div class="mediums">${[['model',t('3D 标本','3D'),'cube'],['photo',t('实拍','Photos'),'camera'],['plate',t('插画','Art'),'brush']].map(([k,v,i])=>`<a href="#${k}/${b.slug}" ${page===k?'aria-current="page"':''}>${I(i,16)}${v}</a>`).join('')}</div>`;
}
function renderModel(b){
 const views=[['natural',t('全身','3D')],['head',t('头部','Head')],['front',t('正面','Front')],['side',t('侧面','Side')],['back',t('背面','Back')],['above',t('俯看','Above')],['portrait',t('原画','Art')]];
 return `<div class="model-chamber" tabindex="-1" id="stage" data-mode="loading">
 <div class="stage-top"><button type="button" class="stage-label height-lock" data-do="model:scale" aria-pressed="${lifeSize}">${I('ruler',16)}${t('同尺','Scale')}<span>${stature(b)}</span></button>
 <div class="tools">${pill('<span>'+t('展鳍','Spread')+'</span>','model:spread','waves','btn glass','aria-pressed="false"')}${pill('<span>'+t('实拍对照','Field photo')+'</span>','model:match','camera','btn glass','aria-pressed="false"')}${iconBtn('expand',t('放大浏览','Full view'),'expand','round glass')}</div></div>
 <div class="halo" aria-hidden="true"></div>
 <div id="render" tabindex="0" role="group" aria-busy="true" aria-label="${nameOf(b)} · ${t('拖动或按方向键旋转，滚轮或双指缩放','Drag or use arrows to rotate. Scroll or pinch to zoom.')}">
 <span class="study-rule" aria-hidden="true">${[0,30,60,90,120].map(n=>`<span style="bottom:${n/1.2}%"><b>${n}</b></span>`).join('')}</span>
 <span class="foot-contact" hidden></span>${plate(b.slug,'model-loading','eager')}
 <span class="measured study-bird" data-cm="${scale.cm(b)}">${scale.art(b,asset,esc,nameOf(b))}</span></div>
 <div class="match-panel" hidden></div>
 <div class="vertical">${iconBtn('plus',t('放大','Zoom in'),'model:plus','round glass')}${iconBtn('minus',t('缩小','Zoom out'),'model:minus','round glass')}${iconBtn('focus',t('拖动平移','Pan'),'model:pan','round glass','aria-pressed="false"')}${iconBtn('reset',t('复原','Reset'),'model:reset','round glass')}</div>
 <div class="stage-foot"><div id="views" class="segmented glass">${views.map(([v,s])=>pill(s,'model:'+v,'','plain','data-view="'+v+'" aria-pressed="'+(v==='natural')+'"')).join('')}${pill(`<span>${t('旋转','Rotate')}</span>`,'model:spin','play','plain','aria-label="'+t('旋转','Rotate')+'" aria-pressed="false"')}</div></div></div>
 <div class="stage-note"><span>${I('spin',17)} <span class="model-caption"></span></span>${pill(t('换一种','Change species'),'replace','grid','plain')}</div>
 <div class="media-disclaimer"><span>${t('AI 立绘建模 · 成鸟示意','3D study from AI artwork')}　${cite(b,'model',t('模型来源','3D credits'))}</span>${H('materials/'+b.slug,t('下载素材','Assets'),'download','plain')}</div>`
}

function renderStill(b){
 const photograph=page==='photo',items=photograph?b.pics:showing(b);
 medium=wrap(medium,items.length);
 const m=items[medium],caption=photograph?captionFor(b,medium):titleOf(m);
 const node=photograph?pic(m,false,caption,'eager'):picture(m,'eager');
 return `<div id="stage" class="flat-stage" tabindex="-1">
 <div class="stage-top"><span class="stage-label">${I(photograph?'camera':'brush',16)} ${num(medium+1)} / ${num(items.length)}</span><div class="tools">${photograph?'':bookButton(m.id,'art','round glass')}${iconBtn('expand',t('放大浏览','Full view'),'expand','round glass')}</div></div>
 <button class="still-zoom" data-do="still-zoom" title="${t('放大细看','Zoom in')}">${node}</button>
 ${items.length>1?`<div class="still-nav">${iconBtn('prev',t('上一张','Previous image'),'medium:-1','round glass')}${iconBtn('next',t('下一张','Next image'),'medium:1','round glass')}</div>`:''}
 <div class="stage-foot still-capt"><span>${caption}</span>${photograph?credit(m):`<small>${titleOf(byTheme[m.style])} · ${t('AI 辅助创作','AI-assisted')}</small>`}</div></div>
 <div class="stage-note"><div class="thumbnails">${items.map((s,i)=>`<button data-do="media-index:${i}" aria-label="${t('第','Image ')}${i+1}${t('张','')}" aria-pressed="${medium===i}">${photograph?pic(s,true,captionFor(b,i)):picture(s)}</button>`).join('')}</div>${pill(t('换一种','Change species'),'replace','grid','plain')}</div>`
}
function changeStill(i){
 const b=byId[arg],on=stageExpanded;medium=i;
 $('.chamber').innerHTML=renderStill(b);
 if(on)frameExpand(true);
 bindSwipe($('#stage'),dir=>changeStill(medium+dir));
}
function detail(){
 const b=byId[arg],id=arg,d=textOf(b),model=page==='model',all=showing(b);
 recent(id);
 const peer=byId[evidence.forBird(b).peer];
 const side=dir=>`<a class="round" aria-label="${dir<0?t('上一种','Previous species'):t('下一种','Next species')}" href="#${page}/${birds[wrap(b.idx+dir,birds.length)].slug}">${I(dir<0?'prev':'next')}</a>`;
 main.innerHTML=`<div class="wrap detail">
 <div class="detail-head"><div class="tools">${pill(`<span>${t('返回','Back')}</span>`,'back','prev','plain back','aria-label="'+t('返回','Back')+'"')}${detailModes(b)}</div><div class="tools"><span class="counter">${num(b.idx+1,3)} / 019</span>${side(-1)}${side(1)}</div></div>
 <div class="focus-grid"><section class="chamber">${model?renderModel(b):renderStill(b)}</section>
 <aside class="field-card"><div class="overline">${I('star',15)} ${t(b.genus,b.scientific.split(' ')[0])} <em></em> N° ${num(b.idx+1,3)} ${H('sources/'+id,t('资料出处','References'),'book','plain bib-link')}</div>
 <h1>${nameOf(b)}</h1><div class="sci"><i>${b.scientific}</i>${iconBtn('sound',t('听英文名','Pronounce the English name'),'pronounce:'+id,'round')}</div>
 <div class="alias">${[t(b.en,b.name),...log.lang==='zh'?b.aliases:[]].join('　·　')}</div>
 <div class="diagnosis">${d.marks.join(t('。',' '))}${t('。','')}</div>
 ${model?identification(b):'<div class="field-key">'+cite(b,'appearance',t('识别依据','Field guide'))+'</div>'}
 <div class="tools field-tools">${pill(t('听讲解','Listen'),'read:'+id,'listen')}${bookButton(id)}${iconBtn('ruler',t('加入同尺对比','Compare'),'add-compare:'+id)}${iconBtn('note',t('记观察','Write a note'),'note:'+id,'round','aria-pressed="'+!!log.notes[id]+'"')}${model?'':H('model/'+id,t('看 3D','3D view'),'cube')}</div>
 ${profile(b)}
 <div class="photo-links"><div class="strip">${H('photo/'+id,t('野外实拍','Field images'),'camera','plain')}<small>${t('2 张','2 photos')}</small></div>
 <div class="ref-pics">${b.pics.map((p,i)=>`<a href="#photo/${id}/${i+1}" aria-label="${captionFor(b,i)}">${pic(p,true,captionFor(b,i))}<span>${num(i+1)}</span></a>`).join('')}</div></div></aside></div>
 <section class="story"><div><span class="overline">${I('book',16)} ${t('观察手记','FIELD NOTES')}</span><h2>${d.factTitle}</h2><p>${d.fact}</p>${cite(b,'notes',t('手记出处','Sources for this note'))}</div>
 <div class="writenote"><div class="strip"><h3>${t('我的笔记','My notes')}</h3>${pill(log.notes[id]?t('编辑','Edit'):t('记一笔','Add note'),'note:'+id,'note','plain')}</div><p class="notecontent">${esc(log.notes[id]?.body||t('记下你观察到的特征，下次翻开图鉴还能读到。','Describe what stands out to you. Your note will be here next time.'))}</p></div></section>
 <section class="section gallery-more"><div class="strip"><h2>${t('画笔下的','Portraits of ')+nameOf(b)}</h2>${pill(t('全部插画','Full gallery'),'species-art:'+id,'brush','plain')}</div>
 <div class="detail-prints">${all.slice(0,5).map(a=>tile(a)).join('')}</div></section>
 <section class="further"><div><h3>${t('图版与来源','Sources & credits')}</h3><p>${t('IUCN 红色名录评估','IUCN Red List assessment')} · ${b.assessment}　${stat(b)}</p>${d.statusNote?`<p>${d.statusNote}</p>`:''}<div class="links">${H('sources/'+b.slug,t('分项出处','References by topic'),'book','plain')}${sourceLinks(b)}</div></div>
 <div class="pair">${boothImage(peer,'lazy')}<div><small>${t('放在一起看','Side by side')}</small><h3>${nameOf(peer)}</h3>${pill(t('同尺对比','Compare'),'pair:'+id+':'+peer.slug,'ruler','plain')}</div></div></section></div>`;
 if(model){
   const chamber=$('.chamber'),stage=$('#stage');
   stage.insertAdjacentHTML('afterbegin','<div class="polar-sky" aria-hidden="true"></div>');
   chamber.insertAdjacentHTML('beforeend',polarControls());
   const exit=bindModel(id),atmosphere=backdrop(chamber,true);
   dispose=()=>{exit?.();atmosphere()};
 }
 else bindSwipe($('#stage'),dir=>changeStill(medium+dir));
}
let reading='';
function stopSpeech(){
 if(reading&&window.speechSynthesis)window.speechSynthesis.cancel();
 reading='';
 $$('[data-do^="read:"]').forEach(el=>{el.innerHTML=I('listen',17)+t(el.closest('#featured')?'听故事':'听讲解','Listen');el.setAttribute('aria-pressed',false)})
}
function speak(id,english=false){
 const b=byId[id],d=textOf(b),key=(english?'en:':'story:')+id,off=reading===key;
 stopSpeech();if(off)return;
 const message=english?b.en:[nameOf(b),...d.marks,d.fact].join(t('。',' '));
 const textVersion=()=>dialog(dialogHeader(english?b.en:nameOf(b))+`<p class="transcript">${message}</p><small>${t('当前设备没有可用的朗读声音，已显示讲解文字。','Speech unavailable on this device. Here is the transcript.')}</small>`,'reading');
 if(!('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window))return textVersion();
 const speech=new SpeechSynthesisUtterance(message);speech.lang=english?'en-GB':t('zh-CN','en-US');speech.rate=.94;
 let loc=window.speechSynthesis.getVoices(),voice=loc.find(v=>v.lang.replace('_','-')===speech.lang&&v.localService)||loc.find(v=>v.lang.replace('_','-')===speech.lang);
 if(voice)speech.voice=voice;
 reading=key;
 if(!english)$$('[data-do="read:'+id+'"]').forEach(el=>{el.innerHTML=I('stop',16)+t('停止','Stop');el.setAttribute('aria-pressed',true)});
 speech.onend=()=>{if(reading===key)stopSpeech()};speech.onerror=e=>{if(reading===key){stopSpeech();if(!['interrupted','canceled'].includes(e.error))textVersion()}};
 try{window.speechSynthesis.speak(speech)}catch{stopSpeech();textVersion()}
}


// Six habitat interpretations, navigable as a continuous 360° panorama.
const places=[
 {key:'ice',zh:'南极海冰',en:'Antarctic ice',ids:['emperor','adelie','chinstrap','gentoo'],intro:['从固定海冰到夏日露出的碎石滩，找出四种不同的脸纹。','Trace four different head patterns along the edge of the ice.']},
 {key:'grass',zh:'亚南极草坡',en:'Subantarctic slopes',ids:['king','macaroni','royal','eastern-rockhopper'],intro:['从碎石岸望向金色的丛生草，留意企鹅耳后的橙斑和额前的羽冠。','Scan the shingle and tussock for bright ear patches and golden crests.']},
 {key:'rock',zh:'迎风石崖',en:'Windswept cliffs',ids:['southern-rockhopper','northern-rockhopper','magellanic','humboldt'],intro:['在海浪拍打的岩岸上，比较冠羽的长短，再数一数胸前的黑带。','Compare windblown crests and count the dark bands across each breast.']},
 {key:'forest',zh:'温带雨林',en:'Coastal forest',ids:['yellow-eyed','fiordland','snares'],intro:['林间小路通向海湾。穿过蕨叶，分辨三种不同形状的黄色眉纹。','Follow the fern-lined path to the bay and look for three kinds of yellow brows.']},
 {key:'lava',zh:'火山岩岸',en:'Volcanic shore',ids:['galapagos','erect-crested'],intro:['从赤道到南方群岛，黑色火山岩上有两位相距遥远的居民。','From the equator to far southern islands, meet two distant inhabitants of volcanic shores.']},
 {key:'beach',zh:'暖沙海湾',en:'Sandy coves',ids:['african','little'],intro:['一双粉眉和一副蓝背，带你从南非的巨石海滩走到大洋洲的沙岸。','Look for pink patches and a blue back, from South Africa to Australasia.']}
];
const byPlace=Object.fromEntries(places.map(v=>[v.key,v]));
const disclaimer=()=>t('全景为生境示意。不同地区的物种按环境归组，点位不代表野外分布。','Illustrative panoramas group birds by habitat across regions. Positions are symbolic.');
const foundCount=p=>p.ids.filter(s=>log.discovered.includes(s)).length;
function placeCard(p){
 return `<a class="place-card" href="#walk/${p.key}"><div class="place-cover"><img src="${asset('habitats/'+p.key+'.webp')}" alt="${titleOf(p)}" loading="lazy"><span class="stage-label">${I('vr',17)} 360°</span><span class="place-count">${t('已发现','Found')} ${foundCount(p)} / ${p.ids.length}</span></div><div class="place-copy"><h3>${titleOf(p)}</h3><p>${t(...p.intro)}</p><div class="tiny-birds">${p.ids.map(id=>`<span title="${nameOf(byId[id])}" class="${log.discovered.includes(id)?'found':''}">${plate(id)}</span>`).join('')}<b>${t('进入漫游','Explore')} ${I('compass',16)}</b></div></div></a>`;
}
function habitats(){
 main.innerHTML=`<div class="wrap habitats">${heading(t('已发现 ','Discovered ')+log.discovered.length+' / 19',t('栖息地探索','Explore habitats'),t('走进六处海岸全景，转动视角，点亮藏在风景里的企鹅。','Look around six coastal panoramas. Tap the birds you find to add them to your journal.'),H('walk/'+(places.find(p=>foundCount(p)<p.ids.length)||places[0]).key,log.discovered.length?t('继续漫游','Continue tour'):t('开始漫游','Start exploring'),'vr','btn primary'),'map')}
 <div class="places">${places.map(placeCard).join('')}</div><p class="fineprint">${I('info',16)}${disclaimer()}</p></div>`
}
function tourList(){
 dialog(`${dialogHeader(t('全部栖息地','All habitats'))}<div class="tour-list">${places.map(p=>`<a href="#walk/${p.key}" ${p.key===arg?'aria-current="page"':''}><img alt="" src="${asset('habitats/'+p.key+'.webp')}"><b>${titleOf(p)}</b><span>${foundCount(p)} / ${p.ids.length}</span></a>`).join('')}</div>`,'tour-dialog')
}
const bearing=x=>wrap(x+180,360)-180;
let walkControl;
// Convert camera rays to equirectangular coordinates. A short region straddling
// the stitch is cross-faded. The CSS panorama is available without WebGL.
function panorama(view,url){
 const canvas=$('canvas',view),fallback=$('.panorama-strip',view);
 let gl,program,texture,ready=false,closed=false,loc;
 const flat=()=>{
  if(fallback.childElementCount)return;
  fallback.innerHTML=[0,1,2].map(i=>`<div style="background-image:url('${url}')"></div>`).join('');
  canvas.hidden=true;
 };
 function clean(){if(!gl)return;if(texture)gl.deleteTexture(texture);if(program)gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext();gl=null}
 try{
   if(location.protocol==='file:'&&!window.penguinAsset)throw new Error('local fallback');
   gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
   if(!gl)throw new Error('2D mode');
   program=gl.createProgram();
   const stage=(type,source)=>{
    const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('flat');
    gl.attachShader(program,sh);gl.deleteShader(sh);
   };
   stage(gl.VERTEX_SHADER,`#version 300 es
   out vec2 v;
   void main(){v=vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0.,1.);}`);
   stage(gl.FRAGMENT_SHADER,`#version 300 es
   precision highp float;
   in vec2 v;
   out vec4 color;
   uniform vec4 a;
   uniform sampler2D ocean;
   void main(){
    vec3 r=normalize(vec3(v.x*a.w*a.z,v.y*a.z,1.));
    float c=cos(a.y),s=sin(a.y);
    vec3 d=vec3(r.x,c*r.y+s*r.z,c*r.z-s*r.y);
    float u=fract(.5+(a.x+atan(d.x,d.z))/6.283185307);
    float t=.5-asin(clamp(d.y,-1.,1.))/3.141592654;
    float st=.065;
    float x=st*.5+(1.-st)*u;
    color=texture(ocean,vec2(x,t));
    if(x<st)color=mix(texture(ocean,vec2(x+1.-st,t)),color,smoothstep(.0,st,x));
    if(x>1.-st)color=mix(color,texture(ocean,vec2(x-1.+st,t)),smoothstep(1.-st,1.,x));
   }`);
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error();
   gl.useProgram(program);loc=gl.getUniformLocation(program,'a');texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
   for(const pname of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,pname,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   const image=new Image();image.onload=()=>{if(closed)return;
    try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);ready=true;walkControl?.('draw')}
    catch{clean();flat();walkControl?.('draw')}
   };image.onerror=()=>{if(closed)return;clean();flat();walkControl?.('draw')};image.src=url;
   canvas.addEventListener('webglcontextlost',()=>{if(closed)return;ready=false;flat();walkControl?.('draw')});
 }catch{clean();flat()}
 return {
   draw(w,h,yaw,elevation,tan){
    if(ready&&gl){
     const scale=Math.min(3200/w,devicePixelRatio||1,1.6),rw=Math.floor(w*scale),rh=Math.floor(h*scale);
     if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh;gl.viewport(0,0,rw,rh)}
     gl.uniform4f(loc,rad(yaw),elevation,tan,w/h);gl.drawArrays(gl.TRIANGLES,0,3);
     return true;
    }
    if(fallback.childElementCount){
     const ww=Math.PI*h/tan,hh=ww/2;
     fallback.style.setProperty('--ww',ww+'px');fallback.style.height=hh+'px';
     fallback.style.transform='translate3d('+(w/2-ww*(1.5+bearing(yaw)/360))+'px,'+clamp(h/2-hh*(.5-elevation/Math.PI),h-hh,0)+'px,0)';
    }
    return false;
   },
   destroy(){closed=true;clean()}
 }
}
function walk(){
 const p=byPlace[arg],idx=places.indexOf(p),requested=p.ids.indexOf(extra);
 const angles=[[0,-27,108,-128],[0,29,130,-103],[0,-28,125,-119],[0,30,-96],[0,124],[0,-117]][idx];
 const directions=['N','NE','E','SE','S','SW','W','NW'];
 main.innerHTML=`<section id="tour"><div id="landscape" tabindex="0" aria-label="${t('全景，按方向键转动','Panorama, use arrow keys to look around')}"><div class="panorama-strip"></div><canvas aria-hidden="true"></canvas></div>
 <div class="hotspots">${p.ids.map((id,i)=>`<button class="point" data-do="discover:${i}" aria-label="${t('观察第 ','Discover bird ')+(i+1)+t(' 只企鹅','')}"><span class="target">${I('star',13)}</span>${plate(id,'','eager')}<span class="point-name"></span></button>`).join('')}</div>
 <div class="tourHead"><div class="tools"><a class="round glass" href="#habitats" title="${t('退出漫游','Leave tour')}" aria-label="${t('退出漫游','Leave tour')}">${I('prev')}</a><button data-do="tour-list"><small>360°　·　${num(idx+1)} / 06</small><h1>${titleOf(p)} ${I('down',17)}</h1></button></div><div class="bearings" aria-hidden="true"><span></span><div></div></div><div class="tools">${pill(t('中','EN'),'language','globe','plain')}${iconBtn('expand',t('全屏','Full screen'),'screen','round glass')}</div></div>
 <div class="vertical">${[['plus',t('放大','Zoom in')],['minus',t('缩小','Zoom out')],['reset',t('复原','Reset')],['play',t('自动环视','Auto pan')]].map(([k,v])=>iconBtn(k,v,'look:'+k,'round glass')).join('')}</div>
 <div class="tourFoot"><div class="progress"></div><div class="walk-hint"><span>${I('spin',17)} ${t('拖动环视，点击光点，找到海岸上的企鹅。','Drag to look around. Tap the lights to find penguins.')}</span><small>${disclaimer()}</small></div><div class="tools">${pill(t('全部栖息地','Habitats'),'tour-list','grid','btn glass')}<span id="clue"></span></div></div>
 <div class="panarrows">${iconBtn('prev',t('左转','Turn left'),'look:left','round glass')}${iconBtn('next',t('右转','Turn right'),'look:right','round glass')}</div></section>`;
 const scene=$('#landscape'),targets=$$('.point'),compass=$('.bearings div'),pan=panorama(scene,asset('habitats/'+p.key+'.webp'));
 const step=18;
 const ticks=Array.from({length:25},(_,i)=>`<i>${i%3===0?`<span>${i%6===0?directions[wrap((i-12)/3,8)]:wrap((i-12)*15,360)+'°'}</span>`:''}</i>`).join('');
 compass.innerHTML=ticks.repeat(3);
 let yaw=angles[Math.max(0,requested)],dest=yaw,el=-.102,tilt=el,zoom=1,scale=1,auto=false,last=0,raf=0,dead=false;
 function progress(){
  const found=foundCount(p),n=p.ids.length;
  $('.progress').innerHTML=`<span>${t('已发现','Found')} <b>${num(found)}</b> / ${num(n)}</span><div>${p.ids.map(id=>`<i class="${log.discovered.includes(id)?'done':''}"></i>`).join('')}</div>`;
  $('#clue').innerHTML=found===n?log.discovered.length===19?H('journal/discovered',t('已集齐 · 查看图鉴','All found · Journal'),'check','btn primary'):pill(t('下一处栖息地','Next habitat'),'look:next','compass','btn primary'):pill(t('下一条线索','Next clue'),'look:clue','compass','btn primary');
  targets.forEach((v,i)=>{const id=p.ids[i],seen=log.discovered.includes(id);v.classList.toggle('found',seen);$('.point-name',v).textContent=seen?nameOf(byId[id]):'';$('.target',v).innerHTML=I(seen?'check':'star',14);if(seen)v.setAttribute('aria-label',nameOf(byId[id]))})
 }
 const tick=()=>{if(!raf&&!dead)raf=requestAnimationFrame(paint)};
 function paint(ts){
   raf=0;if(dead)return;
   let dt=last?clamp((ts-last)/1000,.002,.055):.017;last=ts;
   if(auto&&!modal.open)dest+=dt*6;
   const tween=reduceMotion.matches?1:1-Math.exp(-dt*11);
   yaw+=(dest-yaw)*tween;el+=(tilt-el)*tween;zoom+=(scale-zoom)*tween;
   let w=scene.clientWidth,h=scene.clientHeight,tan=Math.tan(rad(clamp(85/(w/h),52,84))/2)/zoom;
   const sphere=pan.draw(w,h,yaw,el,tan),f=h*.5/tan;
   compass.style.transform='translateX('+(-step*(37+bearing(yaw)/15))+'px)';
   targets.forEach((v,i)=>{
     const a=rad(bearing(angles[i]-yaw)),lat=-rad([17,13.7,16,18][i]),z=Math.cos(lat)*Math.cos(a),y=Math.sin(lat);
     const depth=y*Math.sin(el)+z*Math.cos(el);
     const x=w/2+(sphere?Math.cos(lat)*Math.sin(a)/depth:a)*f;
     const foot=h/2-(sphere?(y*Math.cos(el)-z*Math.sin(el))/depth:lat-el)*f;
     const size=clamp(f*[.261,.204,.233,.273][i]/(sphere?Math.max(depth,.69):1),57,h*.47);
     const visible=depth>.14&&x>-size*.5&&x<w+size*.5&&foot>-8&&foot<h+size;
     v.hidden=!visible;if(!visible)return;
     v.style.left=x+'px';v.style.top=foot+'px';v.style.height=size+'px';v.style.width=Math.max(size*.66,54)+'px';
   });
   if(!document.hidden&&(auto&&!modal.open||Math.abs(dest-yaw)>.005||Math.abs(tilt-el)+Math.abs(zoom-scale)>.0001))tick()
 }
 function spin(v){
  auto=v;const button=$('[data-do="look:play"]');
  button.innerHTML=I(auto?'pause':'play');button.setAttribute('aria-pressed',auto);button.title=auto?t('暂停','Pause'):t('自动环视','Auto pan');button.setAttribute('aria-label',button.title);tick()
 }
 function zoomBy(f){scale=clamp(scale*f,.78,2.45);tick()}
 function align(i){dest+=bearing(angles[i]-dest);tilt=-.102;scale=1;spin(false)}
 function discover(i){
  const id=p.ids[i],b=byId[id],known=log.discovered.includes(id);
  align(i);if(!known){log.discovered.push(id);save();progress()}
  dialog(`<div class="discover-head">${pic(b.pics[0],true,nameOf(b),'eager')}${closeIcon()}</div><div class="discover-body"><span class="overline">${I('check',15)} ${known?t('已发现','Found'):t('新发现','New discovery')}　·　${titleOf(p)}</span><h2 id="dialog-title">${nameOf(b)}</h2><i>${b.scientific}</i><p>${textOf(b).marks[0]}${t('。','')}</p><div class="tools">${pill(t('继续探索','Keep looking'),'close','compass')}${H('model/'+id,t('观察标本','3D model'),'cube','btn primary')}${bookButton(id)}</div></div>`,'discover')
 }
 function action(k,n){
  if(k==='draw')return tick();
  if(k==='discover')return discover(n);
  if(k==='play')return spin(!auto);
  if(k==='plus'||k==='minus')return zoomBy(k==='plus'?1.22:1/1.22);
  if(k==='reset')return align(0);
  if(k==='clue'){
   const order=p.ids.map((id,i)=>i).filter(i=>!log.discovered.includes(p.ids[i])).sort((a,b)=>wrap(angles[a]-dest-12,360)-wrap(angles[b]-dest-12,360));
   const next=order[0]??0;align(next);toast(textOf(byId[p.ids[next]]).marks[0]);return
  }
  if(k==='next'){let next=Array.from({length:places.length},(_,i)=>places[wrap(idx+1+i,places.length)]).find(loc=>foundCount(loc)<loc.ids.length);return navigate(next?'walk/'+next.key:'journal/discovered')}
  if(k==='left'||k==='right'){dest+=k==='left'?-25:25;spin(false)}
  if(k==='up'||k==='down'){tilt=clamp(tilt+(k==='up'?.12:-.12),-.58,.55);spin(false)}
 }
 walkControl=action;
 gestures(scene,{start(){spin(false)},move(dx,dy){dest-=dx*85/scene.clientHeight/zoom;tilt=clamp(tilt+dy*1.5/scene.clientHeight/zoom,-.58,.55);tick()},zoom:zoomBy});
 const keys=e=>{if(modal.open||e.metaKey||e.altKey||e.ctrlKey)return;const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'plus','=':'plus','-':'minus','0':'reset'}[e.key];if(k){e.preventDefault();action(k)}};
 const observer=new ResizeObserver(tick);observer.observe(scene);
 const fs=()=>{const bt=$('[data-do="screen"]');if(bt)bt.innerHTML=I(document.fullscreenElement?'collapse':'expand');tick()};
 document.addEventListener('fullscreenchange',fs);document.addEventListener('keydown',keys);document.addEventListener('visibilitychange',tick);
 if(!document.fullscreenEnabled)$('[data-do="screen"]').hidden=true;
 progress();tick();
 dispose=()=>{dead=true;walkControl=null;cancelAnimationFrame(raf);pan.destroy();observer.disconnect();document.removeEventListener('keydown',keys);document.removeEventListener('visibilitychange',tick);document.removeEventListener('fullscreenchange',fs)};
}


// The group, cards, comparison and exported models share a height reference.
function presets(){
 return [
 [t('一大一小','Big and small'),['emperor','little']],
 [t('辨认头纹','Head patterns'),['adelie','gentoo','chinstrap']],
 [t('跳岩三种','Rockhoppers'),['northern-rockhopper','southern-rockhopper','eastern-rockhopper']],
 [t('数一数胸带','Chest bands'),['magellanic','humboldt','african','galapagos']],
 [t('帝企鹅和王企鹅','Emperor and King'),['emperor','king']]
 ]
}
let picks=[];
function compare(){
 const list=log.compare.map(id=>byId[id]),n=list.length;
 const sorted=list.slice().sort(scale.order),big=sorted[0],small=sorted.at(-1);
 const tallest=scale.cm(big),step=tallest<=60?10:20,diff=tallest-scale.cm(small);
 const rounds=Math.ceil(tallest/step),max=rounds*step;
 const widest=Math.max(...list.map(scale.widthInCm));
 const summary=n===1?t('可以再选三只企鹅，放到同一把尺子上。','Add up to three more penguins to this scale.'):diff===0?t('图中的企鹅参考身高相同。','These birds have the same reference height.'):t(`${nameOf(big)}比${nameOf(small)}高约 ${diff} cm。`,`${smallName(big)} is about ${diff} cm taller than ${smallName(small)}. `);
 const preset=presets().findIndex(([,ids])=>ids.join()===log.compare.join());
 const lines=Array.from({length:rounds+1},(_,i)=>`<span class="tick" style="bottom:${100*i/rounds}%"><span>${step*i}</span></span>`).join('');
 main.innerHTML=`<div class="wrap comparison">
 ${heading(t('同一把尺 · 最多 4 种','UP TO 4 SPECIES'),t('同尺对比','Compare sizes'),summary+pill(heightHint(),'height-info','info','plain scale-note'),pill(n===4?t('更换物种','Edit species'):t('增加物种','Add species'),'compare-pick',n===4?'swap':'plus','btn primary'),'ruler')}
 ${chips(presets().map(([key],i)=>[i,key]),preset,'preset')}
 <div class="ruler" style="--n:${n};--fit:${(max/widest*.94).toFixed(4)}"><span class="metric">cm</span><div class="measurement">${lines}
 ${list.map(b=>`<a class="on-scale measured" data-id="${b.slug}" data-cm="${scale.cm(b)}" style="--measure:${100*scale.cm(b)/max}%" href="#model/${b.slug}"><span>${scale.cm(b)}${scale.mark(b)}</span>${boothImage(b)}</a>`).join('')}</div>
 <div class="ruler-names">${list.map(b=>`<div><a href="#model/${b.slug}">${nameOf(b)}</a><small>${t('身高','Height')} ${scale.range(b)} cm${scale.mark(b)}</small>${n>1?iconBtn('close',t('移除','Remove ')+nameOf(b),'remove:'+b.slug,'round quiet'):''}</div>`).join('')}</div>
 </div>
 ${list.some(scale.shared)?`<p class="sizeNote">${I('info',15)} ${t('＊东、西跳岩企鹅共用南跳岩企鹅的身高范围，体长另列。','* The two southern rockhoppers share one height reference. Body lengths are listed separately.')+ext(scale.groupRef,'ASOC')}</p>`:''}
 <div class="comp-list">${list.map(b=>`<article class="comp-card"><a href="#photo/${b.slug}">${pic(b.pics[0],true,nameOf(b))}</a><div><h3>${contentLink(b.slug)}</h3><i>${b.scientific}</i><p>${textOf(b).marks[0]}${t('。','')}</p>${profile(b,false)}</div></article>`).join('')}</div>
 <p class="fineprint">${I('info',15)} ${t('身高为成鸟参考值。给出区间时，图示取中点并四舍五入到厘米。个体、季节和姿势都会影响观测结果。','Heights are for adults. Ranges are shown at their midpoints rounded to a centimetre. Individuals, seasons and posture vary.')}</p></div>`;
}
function selectPair(...ids){log.compare=ids;save();if(page==='compare')compare();else navigate('compare')}
function pick(id){
 if(picks.includes(id)){if(picks.length===1)return;picks=picks.filter(s=>s!==id)}
 else if(picks.length===4)return toast(t('最多 4 种，请先取消一项','Deselect a species first. Limit of 4.'));
 else picks.push(id);
 const y=modal.scrollTop;renderMatches();modal.scrollTop=y;
}
function addCompare(id){
 if(log.compare.length>=4&&!log.compare.includes(id)){
  dialog(`${dialogHeader(t('选择要替换的物种','Choose a species to replace'))}<div class="menu-list">${log.compare.map(x=>`<button data-do="swap:${id}:${x}">${nameOf(byId[x])} ${I('swap',15)} ${nameOf(byId[id])}</button>`).join('')}</div>`);return
 }
 selectPair(...new Set([...log.compare,id]));
}
let quiz,attempt;
function newQuiz(ids){
 const topics=ids?.length?shuffle(ids).map(id=>byId[id]):shuffle(birds).slice(0,6);
 const qs=topics.map(b=>{
  const rest=shuffle(birds.filter(x=>x.slug!==b.slug)),near=rest.find(x=>x.genus===b.genus)||rest[0];
  return {b,options:shuffle([b,near,...rest.filter(x=>x!==near).slice(0,2)]),answer:null,hint:false};
 });
 quiz={items:qs,i:0,score:0,errors:[],over:false,retry:!!ids};drawQuiz();
}
function drawQuiz(){
 if(!quiz){newQuiz();return}
 if(quiz.over){quizResult();return}
 const {i,items}=quiz,{b,options,answer,hint}=items[i],d=textOf(b),done=answer!==null,right=b.slug===answer,n=items.length;
 main.innerHTML=`<div class="wrap quiz">
 <div class="quiz-title"><h1>${quiz.retry?t('错题重练','Review quiz'):t('识鹅练习','Name that penguin')}</h1><div class="quiz-progress"><div>${items.map(q=>`<span class="${q.answer?q.answer===q.b.slug?'yes':'no':q===items[i]?'now':''}"></span>`).join('')}</div>${i+1} / ${n}</div></div>
 <section class="quiz-panel"><div class="quiz-image">${pic(b.pics[0],false,done?nameOf(b):t('待辨认的野外企鹅','Penguin to identify'),'eager')}${iconBtn('expand',t('放大照片','Enlarge photo'),'quiz-photo','round glass')}</div>
 <div class="quiz-copy"><span class="overline">${I('camera',17)} ${t('野外实拍','FIELD PHOTO')}</span>
 <h2>${t('照片里是哪一种企鹅？','Which penguin is this?')}</h2>
 <div class="answers">${options.map((v,j)=>`<button data-do="answer:${j}" class="answer ${done?v===b?'correct':v.slug===answer?'wrong':'': ''}" ${done?'disabled':''}><span>${'ABCD'[j]}</span>${nameOf(v)}${done&&v===b?I('check',19):done&&v.slug===answer?I('close',19):''}</button>`).join('')}</div>
 <div class="quiz-action" aria-live="polite">${done?`<div class="reason"><b class="${right?'right':'mistake'}">${right?t('答对了','Correct'):t('答案是 ','Answer · ')+nameOf(b)}</b><p>${d.marks.join(t('。',' '))}${t('。','')}</p></div><div class="tools">${pill(i+1===n?t('查看成绩','Results'):t('下一题','Next question'),'quiz-next',i+1===n?'check':'play','btn primary')}${H('model/'+b.slug,t('看标本','3D view'),'cube','plain')}</div>`:`${pill(hint?t('收起线索','Hide clue'):t('看线索','Show clue'),'clue','bulb','plain')}${hint?' <p class="hint">'+d.marks[0]+t('。','')+'</p>':''}`}</div>
 </div></section>${done?`<div class="quiz-credit">${credit(b.pics[0])}</div>`:''}
 <p class="fineprint">${I('info',16)} ${t('照片均来自图鉴。可用 A、B、C、D 键答题，答完一轮后可单独重练错题。','Use A, B, C or D to answer. Review missed species at the end of the round.')}</p>
 </div>`;
}
function answer(j){
 if(!quiz||quiz.over)return;
 const row=quiz.items[quiz.i];if(row.answer!==null||!row.options[j])return;
 row.answer=row.options[j].slug;
 if(row.answer===row.b.slug)quiz.score++;
 else quiz.errors.push(row.b.slug);
 drawQuiz();
 const btn=$('[data-do="quiz-next"]');btn?.focus({preventScroll:true});
 if(btn?.getBoundingClientRect().bottom>innerHeight)btn.scrollIntoView({block:'nearest',behavior:smooth()});
}
function quizNext(){
 if(!quiz||quiz.over||!quiz.items[quiz.i].answer)return;
 if(quiz.i===quiz.items.length-1){
  quiz.over=true;attempt={at:Date.now(),score:quiz.score,total:quiz.items.length,errors:quiz.errors.slice()};
  log.attempts=[attempt,...log.attempts].slice(0,50);save();
 }else quiz.i++;
 drawQuiz();window.scrollTo(0,0)
}
function quizPhoto(){
 const q=quiz.items[quiz.i];
 dialog(`<div class="view-head"><h2 id="dialog-title">${q.answer?nameOf(q.b):t('观察照片','Look closer')}</h2>${closeIcon()}</div><div class="big-art"><button class="view-focus" data-do="zoom-art" aria-label="${t('缩放','Zoom')}">${pic(q.b.pics[0],false,t('野外照片','Wild penguin'),'eager')}</button></div><div class="view-caption">${q.answer?credit(q.b.pics[0]):t('点照片放大，留意头纹和喙的颜色。','Zoom in to see the head and bill.')}</div>`,'photoViewer');
}
function quizResult(){
 const {score,items,errors}=quiz;
 main.innerHTML=`<div class="wrap result"><div class="final-score"><span class="overline">${I('star')} ${t('识鹅练习 · 本轮成绩','QUIZ RESULTS')}</span><h1>${score} <small>/ ${items.length}</small></h1><p>${errors.length?t('还有 '+errors.length+' 种可以再看一眼。点击图版查看辨认特征。',errors.length+' to revisit. Open a portrait to review its field marks.'):t('全对！这一轮的企鹅你都认出来了。','A perfect round. You recognised every penguin!')}</p>
 <div class="tools">${errors.length?pill(t('错题重练','Retry missed birds'),'quiz-retry','reset','btn primary'):''}${pill(t('再来一轮','New round'),'quiz-new','play',errors.length?'btn':'btn primary')}${H('journal',t('我的图鉴','Journal'),'book')}</div></div>
 <div class="quiz-records">${items.map(({b,answer})=>`<a href="#model/${b.slug}">${pic(b.pics[0],true,nameOf(b))}<div><h3>${nameOf(b)}</h3><small>${b.slug===answer?t('答对了','Correct'):t('你选了','You chose ')+nameOf(byId[answer])}</small></div><span class="${b.slug===answer?'right':'mistake'}">${I(b.slug===answer?'check':'close',21)}</span></a>`).join('')}</div></div>`;
}


// Private journal: explicit export/import supports offline use and moving devices.
const uniq=(xs,values)=>[...new Set((Array.isArray(xs)?xs:[]).filter(id=>typeof id==='string'&&Object.hasOwn(values,id)))];
const normalize=raw=>{
 if(!raw||typeof raw!=='object')return defaults();
 const clean=defaults();clean.lang=raw.lang==='en'?'en':'zh';clean.names=raw.names!==false;
 for(let k of ['favorites','seen','discovered','compare','art'])clean[k]=uniq(raw[k],k==='art'?byArt:byId);
 clean.compare=clean.compare.length?clean.compare.slice(0,4):defaults().compare;
 for(const id of Object.keys(raw.notes||{})){
   if(!Object.hasOwn(byId,id))continue;
   const r=raw.notes[id];if(!r||typeof r.body!=='string'||!r.body.trim())continue;
   clean.notes[id]={body:r.body.trim().slice(0,3200),at:Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=Date.now()+86400000?r.at:Date.now()}
 }
 const attempts=Array.isArray(raw.attempts)?raw.attempts:[];
 clean.attempts=attempts.filter(x=>x&&Number.isSafeInteger(x.at)&&x.at>0&&x.at<=Date.now()+86400000&&Number.isInteger(x.score)&&Number.isInteger(x.total)&&x.score>=0&&x.total>=1&&x.total<=6&&x.score<=x.total)
 .map(({score,total,at,errors})=>({score,total,at,errors:uniq(errors,byId).slice(0,total-score)})).sort((a,b)=>b.at-a.at).slice(0,50);
 return clean;
};
log=normalize(log);
let journalTab='favorites';
const journalSections=()=>[['favorites',t('我的收藏','Saved birds'),'save'],['art',t('插画','Art'),'brush'],['discovered',t('漫游发现','Discoveries'),'compass'],['notes',t('笔记','Notes'),'note'],['seen',t('最近看过','Recent'),'eye']];
const when=ms=>new Date(ms).toLocaleDateString(t('zh-CN','en-GB'),{year:'numeric',month:'short',day:'numeric'});
function journal(){
 const k=journalTab,last=log.attempts[0];
 const tabs=journalSections().map(([id,v,icon])=>[id,v+' <span>'+Object.keys(log[id]).length+'</span>',icon]);
 let body;
 if(!Object.keys(log[k]).length){
  const dest={art:'art',discovered:'habitats',notes:'studio',seen:'home',favorites:'studio'}[k];
  body=empty({art:t('在插画上点书签，把喜欢的作品留在这里。','Bookmark artwork in the gallery to save it here.'),discovered:t('点亮漫游中的企鹅，留下你的发现。','Tap birds in the 360° tour to record your discoveries.'),notes:t('在物种页点铅笔，写下第一条观察笔记。','Use the pencil on a species page to write a note.'),seen:t('打开物种页，这里会保留你的足迹。','Visit a species page to start your history.'),favorites:t('点击图版上的书签，收藏喜欢的企鹅。','Use the bookmark on a portrait to save a penguin.')}[k],H(dest,k==='art'?t('去插画馆','Visit gallery'):k==='discovered'?t('进入漫游','Start tour'):t('探索企鹅','Explore penguins'),k==='art'?'brush':'compass'))
 }else if(k==='art')body=masonry(log.art.map(id=>byArt[id]));
 else if(k==='notes')body=`<div class="notes">${Object.entries(log.notes).sort((a,b)=>b[1].at-a[1].at).map(([id,r])=>`<article class="writenote"><div class="strip"><a href="#model/${id}">${plate(id)}<span><strong>${nameOf(byId[id])}</strong><small>${when(r.at)}</small></span></a>${iconBtn('note',t('编辑笔记','Edit note'),'note:'+id)}</div><p class="notecontent">${esc(r.body)}</p></article>`).join('')}</div>`;
 else body=`<div class="bird-grid">${log[k].map(id=>birdCard(byId[id])).join('')}</div>`;
 main.innerHTML=`<div class="wrap journal">
 ${heading(t('已发现','Discovered')+' · '+log.discovered.length+' / 19',t('我的图鉴','My journal'),memoryOnly?t('当前浏览器未开放本地存储，请在离开前导出记录。','Storage unavailable. Export your journal before leaving.'):t('收藏、笔记和漫游记录只保存在当前浏览器。导出文件后可在另一台设备合并。','Your entries stay in this browser. Export a copy to merge them on another device.'),`<div class="tools">${pill(t('导出图鉴','Export'),'export','download')}${pill(t('导入合并','Import & merge'),'import','upload')}</div>`,'book')}
 ${chips(tabs,k,'journal')}<section class="journal-body">${body}</section>
 <section class="quiz-history"><div><h2>${t('识鹅练习','Quiz')}</h2><p>${last?when(last.at)+'　·　'+t('上轮答对 ','Last score ')+last.score+' / '+last.total:t('还没有练习记录','No practice rounds yet')}</p></div><div class="tools">${last?.errors.length?pill(t('复习错题','Review errors'),'quiz-history','reset'):''}${pill(t('开始练习','New quiz'),'quiz-start','focus','btn primary')}</div></section></div>`;
}
function writeNote(id){
 const note=log.notes[id];
 dialog(`${dialogHeader(nameOf(byId[id])+' · '+t('观察笔记','Observation'))}<form id="entry-form"><textarea rows="7" id="entry" class="autofocus" maxlength="3200" aria-label="${t('笔记','Notes')}" placeholder="${t('观察它的眼睛、喙和羽毛。你发现了什么？','Look closely at the eyes, bill and feathers. What stands out?')}">${esc(note?.body||'')}</textarea><div class="strip"><span id="charcount"></span><div class="tools">${note?pill(t('删除','Delete'),'delete-note:'+id,'','plain delete'):''}<button type="submit" class="btn primary">${I('check',16)}${t('保存笔记','Save note')}</button></div></div></form>`,'noteDialog');
 const area=$('#entry'),update=()=>{$('#charcount').textContent=area.value.length+' / 3200';$('#entry-form [type=submit]').disabled=!area.value.trim()};
 area.oninput=update;update();
 $('#entry-form').onsubmit=e=>{e.preventDefault();if(!area.value.trim())return;log.notes[id]={body:area.value.trim(),at:Date.now()};refreshNote(id);toast(t('已保存笔记','Note saved'))}
}
function refreshNote(id){
 dismiss();save();
 if(page==='journal')journal();
 else{
   const current=$('.writenote .notecontent');if(current)current.textContent=log.notes[id]?.body||t('记下你观察到的特征，下次翻开图鉴还能读到。','Describe what stands out to you. Your note will be here next time.');
   const b=$('.writenote button');if(b)b.innerHTML=I('note',17)+(log.notes[id]?t('编辑','Edit'):t('记一笔','Add note'));
   $('.field-tools [data-do="note:'+id+'"]')?.setAttribute('aria-pressed',!!log.notes[id])
 }
}
function deleteNote(id,btn){
 if(!btn.dataset.confirm){btn.dataset.confirm=1;btn.textContent=t('确认删除','Confirm deletion');return}
 delete log.notes[id];refreshNote(id);toast(t('已删除笔记','Note deleted'))
}
function exportJournal(){
 const record={type:'penguin-atlas',version:1,exported:new Date().toISOString(),log};
 const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='penguin-atlas-'+record.exported.slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
async function importJournal(file){
 if(!file)return;
 try{
  if(file.size>1_200_000)throw Error();
  const json=JSON.parse(await file.text());
  if(json.type!=='penguin-atlas'||json.version!==1||!json.log||!Array.isArray(json.log.favorites))throw Error();
  const other=normalize(json.log),merged=normalize(log);
  for(const k of ['art','seen','favorites','discovered'])merged[k]=[...new Set([...log[k],...other[k]])];
  for(const [id,r] of Object.entries(other.notes)){
   const a=merged.notes[id];if(!a){merged.notes[id]=r;continue}
   if(a.body.includes(r.body))continue;
   if(r.body.includes(a.body)){merged.notes[id]=r;continue}
   if(a.body.length+r.body.length+2>3200)throw Error('size');
   merged.notes[id]={body:a.body+'\n\n'+r.body,at:Math.max(a.at,r.at)};
  }
  merged.attempts=[...new Map([...merged.attempts,...other.attempts].map(r=>[r.at,r])).values()].sort((a,b)=>b.at-a.at).slice(0,50);
  log=merged;save();if(page==='journal')journal();toast(t('图鉴已合并','Journals merged'));
 }catch(e){toast(e.message==='size'?t('合并后单篇笔记超出 3200 字，原记录未改动。','Merged note too long. Journal unchanged.'):t('文件无效，请选择从企鹅大全导出的 JSON 文件。','Choose a JSON file exported from Penguin Atlas.'))}
}
function sources(){
 const notes=[
 [t('为什么是 19 种？','Why 19 species?'),t('本图鉴按 AviList v2026 收录企鹅科现生 6 属 19 种。部分资料把东、西跳岩企鹅合为南跳岩企鹅，因而列为 18 种。全球保护等级参考 IUCN 红色名录和 BirdLife，年份采用名录的发布版本，记录与实地调查可能分属不同年份。','This guide follows AviList v2026, with 19 species in six genera. Lists with 18 combine the Eastern and Western Rockhoppers. Global Red List categories follow IUCN and BirdLife, with the year of the published Red List entry. Survey years may differ.'),
 [['https://www.avilist.org/checklist/v2026/','AviList v2026'],['https://www.birds.cornell.edu/clementschecklist/updates-and-corrections-october-2025','Cornell Lab of Ornithology'],['https://www.penguinsg.org/penguin-species','Penguin Specialist Group'],['https://forums.birdlife.org/wp-content/uploads/2026/02/Red_List_status_changes_2026.1.pdf','BirdLife 2026.1']]],
 [heightHint(),t('标本全图、标本室、同尺对比和导出的 3D 模型共用一套身高参考值。模型图版与转台来自同一套三维网格，按轮廓最高点至脚底的距离等比缩放。17 种企鹅使用 Penguins International 的成鸟身高资料。区间值取中点，四舍五入至厘米。东、西跳岩企鹅借用南跳岩企鹅 45–55 cm 的合并范围，以 * 标注。体长保留在物种页。','The wall, cards, comparisons and 3D exports use the same reference heights. Plates and turntable frames use the same models, scaled from foot to highest point. Heights for 17 species come from Penguins International. We round the midpoint of each range to a centimetre. The * marks species that share the Southern Rockhopper range of 45–55 cm. Body lengths are listed separately.'),
 [[byId.emperor.sources[0],'Penguins International'],[scale.groupRef,t('南极与南大洋联盟','ASOC')]]],
 [t('十九种企鹅同框','The group portrait'),t('《谁按了快门？》使用 19 个独立模型合成。横图和方图分别调整了站位、镜头与遮挡，背景由 OpenAI 图像工具生成。场景是虚构的，点击任一只企鹅可查看对应物种的野外实拍和署名。','Who took the selfie? uses 19 separate 3D models. The square and landscape compositions have independent camera layouts. The empty bay was generated with OpenAI’s image tool. The gathering is fictional. Select a bird for real photographs and credits.'),[[evidence.upstream+'/tree/'+evidence.revision+'/atlas',t('立绘来源 · PenguinTeo','Original artwork · PenguinTeo')]]],
 [t('字体','Typefaces'),t('中文版采用 Noto Sans SC，英文和数字采用 Plus Jakarta Sans。两款字体按 SIL 开源字体许可 1.1 使用，网页内嵌字形子集和完整许可。','Noto Sans SC and Plus Jakarta Sans are served as local subsets with the SIL Open Font License 1.1.'),[['https://github.com/google/fonts/tree/main/ofl/notosanssc','Noto Sans SC'],['https://github.com/google/fonts/tree/main/ofl/plusjakartasans','Plus Jakarta Sans']]],
 [t('极地展厅','Polar exhibition'),t('晨光远景采用 PenguinTeo 的 AI 场景。水面波动、浮冰、光线与雪粒由浏览器实时绘制。展厅统一使用极地布景，物种的野外栖息地请看各自的分布资料与实拍。','The horizon uses an AI landscape by PenguinTeo. Water, ice, lighting and snow are rendered in real time. This shared display environment does not represent the range of every penguin. Refer to each species account for its habitat.'),[[evidence.upstream+'/blob/'+evidence.revision+'/atlas/reunion-iceblue.webp',t('晨光远景 · 原图','Sky plate · original')]]],
 [t('模型制作','3D reconstruction'),methodCopy(),[[evidence.upstream,'PenguinTeo / penguin-atlas'],[evidence.tripo,'Tripo H3.5'],[evidence.feathers,t('澳大利亚南极计划 · 羽被','Australian Antarctic Program · plumage')],[evidence.emperorStudy,t('帝企鹅羽被研究 · 2015','Emperor plumage study · 2015')]]],
 [t('照片与画作','Photography & art'),photoRights()+t(' 照片来自维基共享资源。除 3D 合影外，原图鉴的四幅场景合影、插画和全景均由 AI 生成。画中体型比例和地点为艺术设定。',' Photographs come from Wikimedia Commons. The other four group scenes, illustrations and panoramas are AI-generated. Sizes and settings are illustrative.'),[]],
 [t('关于企鹅大全','About Penguin Atlas'),t('交互参考「林息菌书」「森息虫书」等自然图鉴。本作独立制作。「切换」中的其他图鉴由原作者提供，在新标签页打开。笔记与收藏只在浏览器本地保存。','An independent work inspired by the linked Nature Atlas series. Other guides open at their original sites. Notes and bookmarks are stored in this browser.'),
 [['https://www.waytoagi.com/p/fungibook/#art',t('林息菌书','Understory')],['https://www.waytoagi.com/p/insectbook/',t('森息虫书','Forestbreath')],['https://www.waytoagi.com/p/spatial/fishbook/',t('鲸息鱼书','Whalebreath')]]]
 ];
 main.innerHTML=`<div class="wrap sources">${heading(t('企鹅大全','PENGUIN ATLAS'),t('图版与来源','Sources & credits'),'',pill(t('返回','Back'),'back','prev'),'book')}
 <nav class="species-references" aria-label="${t('按物种查出处','References by species')}">${birds.map(b=>H('sources/'+b.slug,nameOf(b),'','plain')).join('')}</nav>
 ${notes.map(([title,body,urls])=>`<section class="source-line"><h2>${title}</h2><div><p>${body}</p><div class="links">${urls.map(([url,n])=>ext(url,n)).join('')}</div></div></section>`).join('')}
 <div class="section"><div class="strip"><h2>${t('物种资料和摄影署名','References and photo credits')}</h2><span class="metatext">19 / 38</span></div>
 ${birds.map(b=>`<section class="source-line"><div><h3>${contentLink(b.slug)}</h3><i>${b.scientific}</i><div class="links">${H('sources/'+b.slug,t('分项出处','References by topic'),'book','plain')}</div></div>
 <div><div class="links">${sourceLinks(b)}</div>${b.pics.map((p,i)=>`<div class="source-photo"><a href="#photo/${b.slug}/${i+1}">${pic(p,true,captionFor(b,i))}</a><div>${ext(p.url,esc(p.title))}${credit(p)}</div></div>`).join('')}</div></section>`).join('')}</div></div>`;
}


// Asset shelf for the original models and plates. Photographs stay with
// their individual author and licence links on Wikimedia Commons.
function downloadLink(path,file,label,icon='download',cls='btn'){
 const loose=location.protocol==='file:'&&!window.penguinAsset;
 return `<a class="${cls}" href="${asset(path)}" download="${esc(file)}" ${loose?'target="_blank" rel="noopener"':''}>${I(icon,17)}${label}</a>`
}
let exporting=false;
async function exportModel(id,btn){
 if(exporting)return;
 exporting=true;
 const initial=btn.innerHTML;
 btn.disabled=true;btn.innerHTML=I('cube',17)+t('正在生成…','Preparing…');
 try{
  const blob=await Flock.exportModel(id);
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=id+'.glb';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast(t('已生成 ','Ready · ')+id+'.glb');
 }catch{toast(t('无法生成模型，请用新版浏览器重试。','Model export failed. Try a current browser.'))}
 finally{exporting=false;btn.innerHTML=initial;btn.disabled=false}
}
function materials(){
 const b=byId[arg],id=b.slug,prints=showing(b);
 main.innerHTML=`<div class="wrap materials">
 <div class="detail-head"><div class="tools">${pill(t('返回','Back'),'back','prev','plain')}${pill(t('切换图鉴','Switch guides'),'switch','swap','plain')}</div>${selectField('asset-id',birds.map(x=>[x.slug,nameOf(x)]),id)}</div>
 <div class="shelf"><a href="#model/${id}" class="sample-cutout" title="${t('看 3D 标本','View model')}">${boothImage(b)}<span class="stage-label">${I('cube',17)}${t('观察 3D 标本','View 3D model')}</span></a>
 <div class="shelf-info"><span class="overline">${I('download',15)}${t('企鹅素材库','PENGUIN ASSETS')}</span><h1>${nameOf(b)}</h1><i>${b.scientific}</i>
 <p>${t('GLB 内含短羽、纹理、双鳍骨骼、展鳍动画和资料出处，可导入 Blender 等三维软件。','The GLB includes short feather geometry, textures, a flipper rig, a spreading animation and embedded references. It can be opened in Blender.')}</p>
 <div class="tools">${pill(t('下载模型 · GLB','Model · GLB'),'export-model:'+id,'cube','btn primary')}${downloadLink('reunion/'+id+'.webp',id+'-portrait.webp',t('照相馆透明图','Booth cutout'))}${downloadLink('plates/'+id+'.webp',id+'-model.webp',t('模型透明图','Model cutout'))}</div>
 <small>${t('模型身高','Model height')} ${stature(b)}　${cite(b,'scale',t('比例依据','Scale'))}　${cite(b,'model',t('模型出处','Credits'))}</small>
 <div class="source-shelf"><strong>${t('野外照片原片','Original photographs')}</strong>${b.pics.map((p,i)=>`<p>${num(i+1)}　${credit(p)}</p>`).join('')}<small>${t('点击摄影师姓名前往原片页面，使用时请遵守标明的许可。','Open the original via the photographer’s name and follow the stated licence.')}</small></div></div></div>
 <section class="section"><div class="strip"><h2>${t('插画','Artwork')} · ${prints.length}</h2>${pill(t('进入插画馆','View gallery'),'species-art:'+id,'brush','plain')}</div><div class="detail-prints shelf-grid">${prints.map(a=>`<article><div class="artboard"><button class="artOpen" data-do="show-art:${a.id}">${picture(a)}</button></div>${downloadLink('art/'+a.id+'.webp',titleOf(a)+'.webp',titleOf(a),'download','plain')}</article>`).join('')}</div></section>
 <p class="fineprint">${I('info',15)}${t('插画由 AI 辅助创作。模型与插画仅用于展示，核对辨认特征请看野外照片。','Artwork is AI-assisted. For identification use field photographs and species accounts.')}</p>
 </div>`;
 const sel=$('#asset-id');sel.setAttribute('aria-label',t('选择企鹅素材','Choose a species'));sel.onchange=e=>navigate('materials/'+e.target.value);
}

// English accounts and field-photo captions in catalogue order.
const englishAccounts=[
 [
  "Pale yellow ear patches shade into the upper breast.",
  "A stripe of pinkish orange runs along the lower edge of the long, slightly curved bill.",
  "The Antarctic coast, especially fast ice attached to land.",
  "Fish, squid and krill.",
  "An egg on his feet",
  "Through the Antarctic winter a male holds the single egg on his feet and covers it with a fold of skin. Incubation takes roughly 65 to 75 days. The males huddle together for warmth during blizzards.",
  "A downy chick between two adults on Snow Hill Island, Antarctica.",
  "An adult leaps out of Antarctic waters towards the ice edge.",
  "On 9 April 2026 IUCN announced a change from Near Threatened to Endangered."
 ],
 [
  "A vivid orange, spoon-shaped patch curves down each side of the neck.",
  "Look for a silvery back and a long orange stripe on the lower bill.",
  "Subantarctic islands including South Georgia, Crozet, Kerguelen and Macquarie.",
  "Mostly lanternfish, with some squid.",
  "A year is too short",
  "A breeding cycle can take 13 to 16 months, counting the preparatory moult. In winter, parents may travel so far to feed that a chick waits months between meals.",
  "A bird tilts its head to reveal an orange patch at Fortuna Bay, South Georgia.",
  "A colony extends from the beach to the hills of Salisbury Plain, South Georgia."
 ],
 [
  "A white eye ring stands out against a jet-black head.",
  "The throat is black and feathers cover the base of the bill, making it look short.",
  "Exposed rocky ground around the Antarctic mainland and nearby islands.",
  "Krill, fish and other crustaceans.",
  "The pebble next door",
  "Building a nest involves many trips to fetch pebbles. Occasionally a bird finds a shortcut, quietly taking one from the edge of a neighbour’s nest.",
  "A clear white eye ring at Hope Bay, Antarctic Peninsula.",
  "From the top of an iceberg, one bird peers out to sea."
 ],
 [
  "A fine black line runs from ear to ear beneath the chin.",
  "The white face contrasts with a black cap and a slim dark bill.",
  "The Antarctic Peninsula, South Shetland, South Orkney and South Sandwich Islands.",
  "Almost exclusively Antarctic krill, with occasional small fish.",
  "Ten thousand naps",
  "Researchers recorded nesting birds nodding off more than 10,000 times a day for about four seconds at a time. Together those brief naps gave each side of the brain over eleven hours of sleep.",
  "A narrow black strap is visible on Deception Island in the South Shetlands.",
  "Penguins gather on exposed rocks near Orne Harbour."
 ],
 [
  "White patches above the eyes meet in a broad band across the crown.",
  "The bill and feet are bright orange, and the tail feathers are long.",
  "The Antarctic Peninsula and subantarctic islands including the Falklands, South Georgia and Kerguelen.",
  "Krill and other crustaceans, small fish and squid.",
  "Growing up together",
  "At about 26 days old chicks start to gather in groups called crèches. They are about 80 to 90 days old when their new plumage is ready for the sea.",
  "Bright bill and white brow at Brown Bluff, Antarctic Peninsula.",
  "A group walks along the sand on Saunders Island."
 ],
 [
  "Fine blue-grey feathers cover the head and back above white underparts.",
  "Look for a small, dark grey bill and pale pink feet.",
  "Southern Australia, Tasmania and the shores of New Zealand.",
  "Small fish such as anchovies and sardines, also krill and squid.",
  "Home after dark",
  "Off Phillip Island in Australia, small groups gather on the water before heading ashore. As twilight falls, they cross the beach and follow familiar paths back to their burrows.",
  "Heading to a burrow after nightfall on Kāpiti Island, New Zealand.",
  "A bird surfaces with a slender fish near Auckland, New Zealand."
 ],
 [
  "A bare pink patch sits just above each eye.",
  "Dark spots dot the belly below a single black chest band.",
  "Coasts and offshore islands of Namibia and South Africa.",
  "Shoaling fish such as sardines and anchovies.",
  "A pattern to remember",
  "Each penguin has a distinctive arrangement of spots. In a study using photographs, birds could use these patterns to tell a mate from another member of the colony.",
  "Pink skin and a single chest band at Boulders Beach, South Africa.",
  "A colony among coastal rocks and houses at Boulders Beach."
 ],
 [
  "A narrow white stripe curves from behind the eye to the throat.",
  "The lower bill is mostly pink with a dark tip, often above a small white chin patch.",
  "Ecuador’s Galápagos Islands, especially Isabela and Fernandina.",
  "Small fish such as anchovies and sardines, and some crustaceans.",
  "Shade for bare feet",
  "On sunlit rocks near the equator, a penguin holds its flippers away from its sides to catch the breeze. By hunching over, it shades its bare feet with its own body.",
  "Fine white markings frame the face at Elizabeth Bay, Isabela Island.",
  "An overhead view of a bird gliding through turquoise water."
 ],
 [
  "Bare pink skin around the bill reaches towards the eyes.",
  "A broad dark band crosses the breast and runs down both flanks.",
  "Peru and Chile along the Humboldt Current on the west coast of South America.",
  "Anchovies, jack mackerel, squid and small crustaceans.",
  "A clue in the scent",
  "In a study in human care, penguins spent more time near the scent of unrelated individuals than that of unfamiliar relatives. This suggests that smell may help them recognise kin.",
  "Pink skin surrounds the bill on Chiloé Island, Chile.",
  "An adult stands on a kelp-covered rock on Chiloé Island."
 ],
 [
  "Two black bands cross the throat and breast, the lower one an inverted U.",
  "A broad white stripe curves from above the eye to meet at the throat.",
  "Southern Argentina and Chile, and the Falkland Islands.",
  "Anchovies and other small fish, squid and crustaceans.",
  "North along the coast",
  "In the southern autumn some birds breeding on the Atlantic side of South America swim north as far as Brazil. They spend about half of each year at sea.",
  "A clear view of two dark bands on the Valdés Peninsula, Argentina.",
  "A bird rests in a low burrow on Magdalena Island, Chile."
 ],
 [
  "A band of pale yellow feathers joins the eyes around the back of the head.",
  "The pale yellow iris is surrounded by finely streaked dark and yellow plumage.",
  "Southeast New Zealand, Stewart Island, the Auckland Islands and Campbell Island.",
  "Small fish close to the seabed, along with squid and other cephalopods.",
  "A nest hidden in leaves",
  "Both parents gather twigs, grass and leaves to form a shallow bowl under thick vegetation. They begin incubating in earnest after the second egg is laid, so the chicks often hatch close together.",
  "A pale band extends behind the eye at Curio Bay, New Zealand.",
  "A bird raises its head to call on New Zealand’s South Island."
 ],
 [
  "Golden-orange plumes meet on the forehead and sweep outwards.",
  "A robust orange-red bill contrasts with a black face and throat.",
  "Subantarctic islands including South Georgia, Crozet and Heard Island, and a few Antarctic Peninsula sites.",
  "Krill, lanternfish and cephalopods.",
  "Greek for golden crest",
  "The Greek roots of the name chrysolophus describe a golden crest. On Heard Island, breeding colonies occupy steep slopes above the water.",
  "Golden plumes fan out at Cooper Bay, South Georgia.",
  "A penguin dives into the surf at Cooper Bay, South Georgia."
 ],
 [
  "A white or pale grey face and throat distinguish it from a black-faced Macaroni.",
  "Golden-orange plumes fan out from the middle of the forehead.",
  "Australia’s Macquarie Island and nearby islets.",
  "Krill and lanternfish.",
  "Changing shifts",
  "While one bird incubates, its partner is free to travel. Researchers have tracked foraging birds more than 600 kilometres from Macquarie Island on journeys lasting up to three weeks.",
  "A bright white cheek beneath a tousled golden crest on Macquarie Island.",
  "A crowded colony reaches up a misty hillside on Macquarie Island."
 ],
 [
  "Broad yellow eyebrows taper to a point towards the bill and sweep back beyond the eyes.",
  "Several thin white streaks may cross the black cheeks.",
  "Southwestern South Island, Stewart Island and nearby islets of New Zealand.",
  "Squid, crustaceans and fish.",
  "In the rainforest",
  "Along the southwest coast of New Zealand, these birds nest in temperate rainforest or dense coastal scrub. Sea caves and the spaces beneath boulders can hide nests too.",
  "A bird lowers its head, showing thin cheek streaks on Stewart Island.",
  "Two penguins beside coastal scrub on Monro Beach, New Zealand."
 ],
 [
  "Bare pink skin outlines the base of a heavy orange-brown bill.",
  "Yellow eyebrows begin near the nostrils and extend out behind the eyes.",
  "The Snares, south of Stewart Island, New Zealand.",
  "Crustaceans, small fish and squid.",
  "The walk home",
  "On the two main islands of the Snares, some birds walk nearly 900 metres inland to reach their colonies. Many nests are concealed beneath trees or among shrubs.",
  "A patch of pink at the base of the bill in the Snares, New Zealand.",
  "Birds jump into the water from a shore covered in kelp."
 ],
 [
  "Two upright fans of bright yellow feathers rise above the eyes.",
  "The heavy orange bill has a pale pink or white patch at the corners.",
  "Mainly the Antipodes and Bounty Islands, southeast of New Zealand.",
  "Small crustaceans and squid. Details of the diet are still poorly understood.",
  "Two very different eggs",
  "At one study site in the Antipodes, first eggs were much smaller than second eggs. Roughly four in five first eggs were lost by the day the second one was laid.",
  "Upright feather fans on the Bounty Islands, New Zealand.",
  "Two birds at a nest among the boulders on the Bounty Islands."
 ],
 [
  "Long, thick yellow plumes drape below the boundary of the black throat and white breast.",
  "Look for red eyes, an orange-red bill and black skin at its base.",
  "Tristan da Cunha and Gough Island in the South Atlantic, and Amsterdam and Saint Paul islands in the southern Indian Ocean.",
  "Mostly krill and other crustaceans, with fish and some cephalopods.",
  "Dad on duty",
  "The male guards the newly hatched chick for the first 20 to 26 days while the female forages. Once the young join a crèche both parents can go to sea.",
  "Two long crests overlap on Amsterdam Island in the Indian Ocean.",
  "A penguin on a beach below the cliffs of Tristan da Cunha."
 ],
 [
  "Bare skin at the bill base is black. The yellow eyebrow widens into a wedge in front of the eye.",
  "The plumes are shorter than a Northern Rockhopper’s, ending near the lower edge of the black throat.",
  "The Falkland Islands and islands off southern Chile and Argentina.",
  "Mostly krill, with fish and squid.",
  "An albatross next door",
  "In the Falklands these birds hop up steep rock faces to their colonies. Their neighbours can include long-winged Black-browed Albatrosses and blue-eyed shags.",
  "Fine yellow plumes above a red eye on Saunders Island, Falklands.",
  "A group among uneven rock ledges on Saunders Island.",
  "AviList uses Western Rockhopper and BirdLife uses Southern Rockhopper for this South American species after the Eastern split."
 ],
 [
  "A pale pink or whitish patch at the base of the bill sets it apart from the Western Rockhopper.",
  "A narrow yellow line in front of the eye widens only as it fans out behind it.",
  "Crozet, Kerguelen and other southern Indian Ocean islands, Macquarie, Campbell and other New Zealand subantarctic islands.",
  "Small fish, squid, octopus and krill, in proportions that vary by location.",
  "A hundred metres up",
  "Some nests are built about 100 metres above sea level. The birds arrange pebbles among boulders or in rock cavities, sometimes adding a layer of plant material.",
  "A turn of the head reveals the pink bill margin on Heard Island.",
  "A penguin stands before a dark cliff in New Zealand’s Auckland Islands.",
  "Formerly grouped with the Southern Rockhopper. AviList v2026 recognises a separate species and BirdLife lists it as Vulnerable."
 ]
];
birds.forEach((b,i)=>{
 const [m1,m2,range,diet,factTitle,fact,first,second,statusNote]=englishAccounts[i];
 b.text={marks:[m1,m2],range,diet,factTitle,fact,captions:[first,second],statusNote};
});


// Four continuous landscapes. Each main figure has a separate keyboard and
// touch target. Coordinates follow the source plate, including its full bleed.
// Two separate group shots with targets derived from the camera layout.
// Each coordinate tuple stores the label anchor and the face hit rectangle.
const reunion={id:'selfie',zh:'谁按了快门？',en:'Who took the selfie?',w:1816,h:866,start:50,
 alt:['冰湾里的十九种企鹅挤进同一张自拍。小蓝企鹅歪头凑近镜头，北跳岩企鹅从右下方伸出一只鳍。','Nineteen penguins huddle together beside a glacier. A little penguin peers at us while a northern rockhopper reaches towards the shutter.'],
 birds:Object.values(window.PenguinGroup.wide)};
const portraits=[
 {id:'ice',zh:'浮冰初晓',en:'First light on ice',w:1851,start:43,
  alt:['薄曦里，帝企鹅俯身望着幼鸟。冰沿有企鹅正要扎入海里，水下的同伴从镜头前游过。','An emperor bends toward its chick while gentoos dive and swim on either side of the waterline.'],
  birds:[
   ['southern-rockhopper',99,320,20,210,176,416],
   ['adelie',311,382,182,288,429,476],
   ['king',525,296,431,117,615,474],
   ['emperor',797,310,616,18,976,480],
   ['chinstrap',1090,366,1015,274,1154,431],
   ['gentoo',1606,372,1437,255,1733,548]],
  more:[['gentoo',1174,243,1307,438],['gentoo',165,561,971,822],['gentoo',1125,635,1402,770]]},
 {id:'isles',zh:'逆风一跃',en:'Into the wind',w:1852,start:47,
  alt:['风扬起了北跳岩企鹅的冠羽。白脸的皇家企鹅身边，东跳岩企鹅从浪花中跃起。','The wind lifts the long head plumes of a northern rockhopper as an eastern rockhopper leaps above the spray.'],
  birds:[
   ['northern-rockhopper',323,232,40,8,467,399],
   ['royal',636,418,416,35,908,821],
   ['macaroni',1034,508,899,208,1293,750],
   ['eastern-rockhopper',1499,415,1326,216,1764,580]]},
 {id:'forest',zh:'林间归途',en:'Through the ferns',w:1853,start:41,
  alt:['一只小蓝企鹅从树蕨下探出头，黄眼企鹅踏过海边湿润的卵石，三种冠企鹅在礁石间落脚。','A little penguin peers out of a fern forest as a yellow-eyed penguin steps past three crested penguins.'],
  birds:[
   ['fiordland',232,279,81,55,414,457],
   ['little',466,612,300,414,620,775],
   ['yellow-eyed',867,426,657,68,1099,792],
   ['snares',1216,392,1100,195,1362,530],
   ['erect-crested',1634,427,1405,165,1843,650]]},
 {id:'banded',zh:'潮池落日',en:'Tide at dusk',w:1851,start:49,
  alt:['海面被落日染成金色。四种环企鹅各自俯身、鸣叫、涉水、理羽，可以对照它们的胸带。','Four banded penguins lean, call, wade and preen in a warm tidal pool at sunset.'],
  birds:[
   ['galapagos',217,333,27,197,393,456],
   ['magellanic',651,352,469,30,808,588],
   ['african',1104,411,859,20,1352,708],
   ['humboldt',1531,345,1389,99,1807,612]]}
];
const album=[reunion,...portraits];
const platePath=sc=>(sc===reunion?'reunion/':'scenes/')+sc.id+'.webp';
const overview={id:'all',zh:'四景同看',en:'All four scenes',w:1852,start:50,birds:portraits.flatMap(p=>p.birds)};
const portraitOf=k=>k==='all'?overview:album.find(v=>v.id===k)||reunion;
let sceneLabels=false,cleanFrame=false,wideScene=false,reunionZoom=false;
function wallBar(mode,standalone,sceneId='selfie'){
 const compact=(label,short)=>`<span class="long-mode">${label}</span><span class="short-mode">${short}</span>`;
 const modes=[
  ['family',compact(t('企鹅合影','Portraits'),t('合影','Group')),'photo'],
  ['booth',compact(t('企鹅照相馆','Photo booth'),t('照相馆','Booth')),'camera'],
  ['3d',compact(t('3D 标本','3D specimens'),'3D'),'cube'],
  ['art',compact(t('插画全图','Art plates'),t('插画','Art')),'brush'],
  ['photo',compact(t('实拍全图','Field photos'),t('实拍','Photo')),'camera']
 ];
 const route=mode==='family'?'home/'+sceneId:'home/'+mode;
 return `<div class="wall-top wrap">
 ${standalone?H(route,t('企鹅图鉴','Atlas'),'prev','plain'):mode==='3d'?pill(t('成鸟身高 · cm','Adult height · cm'),'height-info','ruler','plain scale-key','aria-haspopup="dialog"'):`<span class="overline">${I('star',17)}${t('6 属 · 19 种企鹅','6 genera · 19 species')}</span>`}
 ${chips(modes,mode,'wall','wall-modes')}
 <div class="tools">${standalone?iconBtn('search',t('搜索','Search'),'search','tool'):''}${mode==='3d'?iconBtn('download',saveChartLabel(),'save-height','tool chart-icon'):iconBtn('info',t('图版与来源','Sources and credits'),'sources','tool')}${standalone?H(route,'<span>'+t('收起','Exit')+'</span>','collapse','plain'):`<a class="plain" aria-label="${t('全屏浏览','Full view')}" href="#wall/${mode}${mode==='family'?'/'+sceneId:''}">${I('expand',17)}<span>${t('全屏浏览','Full view')}</span></a>`}</div></div>`
}
function familyPortrait(scene,standalone){
 const all=scene===overview,hero=scene===reunion,idx=album.indexOf(scene),ids=scene.birds.map(x=>x[0]);
 const file=platePath(scene),name=titleOf(scene);
 const sceneImage=(s,priority='auto')=>`<img src="${asset(platePath(s))}" draggable="false" fetchpriority="${priority}" data-file="${platePath(s)}" width="${s.w}" height="${s.h||849}" alt="${priority==='high'?t(...s.alt):''}">`;
 const point=(v,aux=false,src=scene)=>{
  const [id,cx,cy,x,y,r,b]=aux?[v[0],(v[1]+v[3])/2,(v[2]+v[4])/2,...v.slice(1)]:v;
  const bird=byId[id],media=t('看实拍','View photo');
  const rect=`left:${x*100/src.w}%;top:${y*100/(src.h||849)}%;width:${(r-x)*100/src.w}%;height:${(b-y)*100/(src.h||849)}%`;
  const align=cx<175?'edge-spot':'';
  const label=nameOf(bird);
  return `<a class="flock-spot ${aux?'extra-spot':''} ${align}" href="#photo/${id}" aria-label="${label} · ${media}" data-bird="${id}" ${aux?'tabindex="-1" aria-hidden="true"':''} style="${rect};--x:${(cx-x)*100/(r-x)}%;--y:${(cy-y)*100/(b-y)}%">${aux?`<span class="spot-info"><strong>${smallName(bird)}</strong></span>`:`<span class="spot-dot"></span><span class="spot-info"><strong>${smallName(bird)}</strong><em>${I('camera',13)}${media}</em></span>`}</a>`
 };
 const panel=s=>`<div class="group-photo" data-view="${s.id}">
  ${sceneImage(s,'high')}<div class="face-map">${s.birds.map(a=>point(a,false,s)).join('')}${(s.more||[]).map(a=>point(a,true,s)).join('')}
   ${hero?`<button data-do="wing-print" class="wing-print" aria-label="${t('碰一碰北跳岩企鹅伸出的鳍，制作全家福明信片','Press the outstretched flipper to make a postcard')}"><span>${I('camera',15)} ${t('做张明信片','Make a postcard')}</span></button>`:''}
   </div>
  ${all?`<a href="#${standalone?'wall/family':'home'}/${s.id}" class="open-panel">${titleOf(s)}${I('expand',14)}</a>`:''}
 </div>`;
 const controls=`<nav class="filmstrip" aria-label="${t('切换合影','Choose a group portrait')}">
 ${iconBtn('prev',t('上一幅合影','Previous portrait'),'scene-prev','round')}
 ${pill(t('四景同看','See all'),'scene:all','grid','all-shots',`title="${titleOf(overview)}" aria-label="${titleOf(overview)}" aria-pressed="${all}"`)}
 ${album.map((p,j)=>`<button class="film-shot" data-do="scene:${p.id}" aria-label="${num(j+1)} · ${titleOf(p)}${p===reunion?t(' · 19 种全家福',' · All 19'):''}" title="${titleOf(p)}" aria-pressed="${p===scene}">${sceneImage(p,'low')}</button>`).join('')}
 ${iconBtn('next',t('下一幅合影','Next portrait'),'scene-next','round')}</nav>`;
 const aid=t('点企鹅看实拍','Tap a penguin for photos');
 const smallCards=ids.map(id=>{
   const bird=byId[id];
   return `<article class="field-portrait" data-bird="${id}">
    <a class="field-snap" href="#photo/${id}">${pic(bird.pics[0],true,nameOf(bird))}<span>${I('camera',15)}</span></a>
    <div><a href="#photo/${id}">${nameOf(bird)}</a><a class="go-spin" href="#model/${id}" aria-label="${nameOf(bird)} · 3D">${I('cube',14)}3D</a></div>
    <i>${bird.scientific}</i></article>`
 }).join('');
 main.innerHTML=`<section class="group-view ${hero?'reunion':''} ${all?'all-scenes':''} ${standalone?'group-only wall-only':''}" aria-labelledby="sceneHeading" data-image="${scene.id}">
 ${wallBar('family',standalone,scene.id)}
 <div class="group-frame ${sceneLabels?'names-on':''} ${cleanFrame?'unmarked':''} ${!all&&(hero?!reunionZoom:wideScene)?'show-width':''}" data-scene="${scene.id}" style="--source:${scene.w}/${scene.h||849}">
  <div class="group-scroll">${all?portraits.map(panel).join(''):panel(scene)}</div>
  <div class="group-guide"><button class="see-width" data-do="scene-fit" aria-pressed="${wideScene}"></button><button class="frame-map" data-do="scene-map" aria-label="${t('移动画面','Pan through the scene')}"><span></span></button></div>
 </div>
 <div class="group-nav wrap">
  <div class="scene-titles"><div>${all?I('grid',20):`<span class="roll-no">${num(idx+1)} <small>/ 05</small></span>`}<h1 id="sceneHeading">${name}</h1></div>
   <span>${ids.length}${hero?t(' 种同框',' together'):t(' 种',' species')}<b>·</b>${hero?t('3D 合影','3D portrait'):t('AI 创作','AI art')}<b>·</b>${aid}</span></div>
  ${controls}
  <div class="group-tools">
   ${pill(t('名字','Names'),'scene-names','eye','plain',`aria-pressed="${sceneLabels}" aria-label="${t('显示名字','Show names')}"`)}
   ${hero?'':iconBtn('focus',t('隐藏标记','Hide markers'),'scene-dots','round',`aria-pressed="${cleanFrame}"`)}
   ${all?iconBtn('download',t('下载四景合影','Download all four scenes'),'scene-print'):`<a class="round" href="${asset(file)}" download="${name}.webp" aria-label="${t('下载合影','Download group portrait')}" title="${t('下载合影','Download group portrait')}">${I('download',18)}</a>`}
   <a class="booth-entry btn primary" href="#booth" aria-label="${t('进入企鹅照相馆','Open photo booth')}" title="${t('进入企鹅照相馆','Open photo booth')}">${I('camera',18)}${boothLabel()}</a>
  </div>
 </div>
 </section>
 ${standalone?'':`<section class="wrap field-cast">
 <div class="strip"><h2>${t('镜头里的企鹅','Meet the penguins')}</h2><div class="cast-tools">${hero?pill(t('做张明信片','Postcard'),'wing-print','photo','plain'):''}${H('photos',t('全部实拍','All photos'),'camera','plain')}</div></div>
 <div class="field-strip" style="--total:${all||hero?5:ids.length}">${smallCards}</div></section>
 <div class="wrap belowWall"><div class="strip"><h2>${t('沿海岸出发','Explore the coast')}</h2>${H('habitats',t('全部栖息地','All habitats'),'compass','plain')}</div><div class="places homeplaces">${places.slice(0,3).map(placeCard).join('')}</div></div>`}`;
 setupPortrait(scene);
}

let frameOps,activePlate='selfie';
function setupPortrait(sc){
 activePlate=sc.id;
 const frame=$('.group-frame'),scroller=$('.group-scroll'),box=$('.group-photo'),guide=$('.group-guide'),meter=$('.frame-map'),fit=$('.see-width');
 const nodes=$$('.flock-spot:not(.extra-spot)',frame);
 const smallScreen=matchMedia('(max-width:720px) and (orientation:portrait)');
 const wide=()=>sc===reunion?!reunionZoom:wideScene;
 function crop(){
  if(sc!==reunion)return;
  const square=smallScreen.matches&&wide(),photo=$('img',box),file=square?'reunion/square.webp':platePath(sc);
  frame.classList.toggle('square',square);
  const layout=window.PenguinGroup[square?'square':'wide'];
  const W=sc.w,H=square?W:sc.h;
  photo.width=W;photo.height=H;
  for(const el of nodes){
    const [,cx,cy,x,y,r,b]=layout[el.dataset.bird];
    el.style.cssText=`left:${x*100/W}%;top:${y*100/H}%;width:${(r-x)*100/W}%;height:${(b-y)*100/H}%;--x:${(cx-x)*100/(r-x)}%;--y:${(cy-y)*100/(b-y)}%`;
  }
  if(photo.dataset.file!==file){
   photo.dataset.file=file;photo.src=asset(file);
   const link=$('.group-tools [download]');
   link.href=asset(file);
  }
 }
 smallScreen.addEventListener('change',crop);crop();
 function sync(){
  if(sc===overview){guide.hidden=true;return}
  const width=scroller.clientWidth, total=scroller.scrollWidth,canPan=total>width+2;
  if(!width||!total)return;
  guide.hidden=!canPan&&!wide();
  meter.hidden=!canPan;
  meter.firstElementChild.style.width=(width*100/total)+'%';
  meter.firstElementChild.style.left=(scroller.scrollLeft*100/total)+'%';
  fit.innerHTML=wide()?I('plus',14)+t('近看','Zoom in'):I('expand',13)+t('看全图','Fit');
  fit.setAttribute('aria-pressed',wide());
 }
 function center(){
   if(!scroller.isConnected)return;
   scroller.scrollLeft=sc.start/100*scroller.scrollWidth-scroller.clientWidth*.5;
   sync()
 }
 function scrub(e){
  const r=meter.getBoundingClientRect();
  scroller.scrollLeft=(e.clientX-r.x)/r.width*scroller.scrollWidth-scroller.clientWidth*.5
 }
 meter.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();e.stopPropagation();scroller.scrollBy({left:scroller.clientWidth*(e.key==='ArrowLeft'?-.6:.6),behavior:smooth()})
  }
  if(e.key==='Enter'||e.key===' '){e.preventDefault();scroller.scrollTo({left:scroller.scrollLeft+scroller.clientWidth<scroller.scrollWidth-2?scroller.scrollLeft+scroller.clientWidth*.6:0,behavior:smooth()})}
 };
 meter.onpointerdown=e=>{meter.setPointerCapture(e.pointerId);scrub(e)};
 meter.onpointermove=e=>{if(meter.hasPointerCapture(e.pointerId))scrub(e)};
 scroller.onscroll=sync;
 let start,dragged=false;
 scroller.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  start=[e.clientX,e.clientY,scroller.scrollLeft,e.pointerType];dragged=false
 });
 scroller.addEventListener('pointermove',e=>{
  if(!start)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];
  if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.25){
   dragged=true;
   if(start[3]==='mouse'){
     scroller.setPointerCapture(e.pointerId);scroller.scrollLeft=start[2]-dx;
   }
  }
 });
 scroller.addEventListener('pointerup',e=>{
   if(!start)return;
   const dx=e.clientX-start[0];start=null;
   if(dragged&&Math.abs(dx)>65&&scroller.scrollWidth-scroller.clientWidth<3)movePortrait(dx<0?1:-1);
 });
 scroller.onpointercancel=()=>{start=null};
 scroller.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopPropagation();dragged=false}},true);
 $$('.flock-spot',frame).forEach(a=>{
  const pair=[...(a.matches('.extra-spot')?[]:nodes),$('.field-portrait[data-bird="'+a.dataset.bird+'"]')].filter(n=>n?.dataset.bird===a.dataset.bird);
  const on=()=>{pair.forEach(p=>p.classList.add('on'))};
  const off=()=>{pair.forEach(p=>p.classList.remove('on'))};
  a.onmouseenter=on;a.onmouseleave=off;a.onfocus=on;a.onblur=off
 });
 $$('.field-portrait').forEach((card,i)=>{
  card.onmouseenter=()=>nodes[i].classList.add('on');
  card.onmouseleave=()=>nodes[i].classList.remove('on')
 });
 const repaint=()=>{
  frame.classList.toggle('names-on',sceneLabels);
  frame.classList.toggle('unmarked',cleanFrame);
  frame.classList.toggle('show-width',sc!==overview&&wide());crop();
  $('[data-do="scene-names"]').setAttribute('aria-pressed',sceneLabels);
  const toggle=$('[data-do="scene-dots"]');
  if(!toggle)return;
  toggle.setAttribute('aria-pressed',cleanFrame);
  toggle.title=cleanFrame?t('显示标记','Show markers'):t('隐藏标记','Hide markers');
  toggle.setAttribute('aria-label',toggle.title)
 };
 frameOps=action=>{
   if(action==='scene-names'){
    sceneLabels=!sceneLabels;cleanFrame=false;
   }
   if(action==='scene-dots'){cleanFrame=!cleanFrame;sceneLabels=false}
   if(action==='scene-fit'){
    if(sc===reunion){reunionZoom=!reunionZoom;if(!reunionZoom)sceneLabels=false}
    else wideScene=!wideScene;
   }
   repaint();if(action==='scene-fit'||(action==='scene-names'&&sc===reunion))center()
 };
 const ro=new ResizeObserver(center);
 ro.observe(frame);ro.observe(box);center();repaint();
 dispose=()=>{frameOps=null;ro.disconnect();smallScreen.removeEventListener('change',crop);scroller.onscroll=null}
}
function movePortrait(step){
 const index=album.indexOf(portraitOf(activePlate));
 const p=typeof step==='string'?portraitOf(step):album[wrap((index<0&&step<0?1:index<0?0:index)+step,album.length)];
 if(!frameOps||p.id===activePlate)return;
 const key=document.activeElement?.dataset.do;
 const path=(page==='wall'?'wall/family/':'home/')+p.id;
 try{history.replaceState(history.state,'','#'+path)}catch{navigate(path);return}
 renderPage(true);
 if(window.scrollY>10)window.scrollTo({top:0,behavior:'instant'});
 if(key&&key.startsWith('scene'))$('[data-do="'+key+'"]')?.focus({preventScroll:true});
}

// Save a full resolution contact sheet with no markers or UI.
async function downloadPortraits(sender){
 const imgs=$$('.all-scenes .group-photo>img');
 if(imgs.length!==4)return;
 sender.disabled=true;
 try{
  await Promise.all(imgs.map(im=>im.decode()));
  const board=document.createElement('canvas'),g=board.getContext('2d');
  board.width=3704;board.height=1698;
  imgs.forEach((im,i)=>g.drawImage(im,(i%2)*1852,Math.floor(i/2)*849,1852,849));
  const blob=await new Promise(done=>board.toBlob(done,'image/png'));
  if(!blob)throw Error();
  const a=document.createElement('a'),src=URL.createObjectURL(blob);
  a.href=src;a.download=titleOf(overview)+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(src),30000);
 }catch{toast(t('暂时没能下载合影，请重新打开本页。','The file was not saved. Please reopen this page.'))}
 finally{sender.disabled=false}
}


// Hash routes can be copied directly and also work from a local file.
const scrolls=new Map();
let entry=0,entryCounter=0;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function renderPage(refresh=false){
 const route=location.hash.slice(1)||'studio';
 const before=window.scrollY;
 if(currentRoute)scrolls.set(entry,before);
 const saved=history.state?.atlasEntry;
 const returning=saved!=null&&entry!==saved;
 const restore=refresh?before:returning?scrolls.get(saved)||0:0;
 if(saved==null){
  entry=++entryCounter;
  try{history.replaceState({atlasEntry:entry,local:!!currentRoute},'')}catch{}
 }else{entry=saved;entryCounter=Math.max(entryCounter,entry)}
 currentRoute=route;
 dismiss();stopSpeech();if(stageExpanded)frameExpand(false);
 dispose?.();dispose=null;
 const lastPage=page;
 [page,arg='',extra='']=route.split('/');
 if(page==='wall'&&arg==='photos')arg='photo';
 if(page==='studio'&&arg==='3d')arg='';
 if(page==='walk'){if(/^\d+$/.test(arg))arg=places[Number(arg)]?.key;if(!Object.hasOwn(byPlace,arg))arg='ice'}
 const profilePage=['photo','model','plate'].includes(page);
 if(profilePage||page==='materials'){
  arg=safeId(/^\d+$/.test(arg)?birds[Number(arg)]?.slug:arg);
  if(!refresh)medium=Math.max(0,parseInt(extra,10)-1||0);
 }
 if(!['home','wall','booth','studio','materials','photos','habitats','art','model','photo','plate','walk','compare','quiz','journal','sources'].includes(page))page='art';
 if(page==='journal'&&journalSections().some(([k])=>k===arg))journalTab=arg;
 if(page==='art'&&arg&&Object.hasOwn(byId,arg))gf={kind:'all',style:'',bird:arg};
 mast.hidden=footer.hidden=page==='wall'||page==='walk';
 head();
 const nav=navItems().find(v=>v[0]===currentNav()),title=page==='sources'&&Object.hasOwn(byId,arg)?nameOf(byId[arg])+t('资料出处',' references'):page==='materials'?nameOf(byId[arg])+t('素材',' assets'):profilePage?nameOf(byId[arg]):page==='walk'?titleOf(byPlace[arg]):nav?t(nav[1],nav[2]):t('图版与来源','Sources');
 document.title=title+' · '+t('企鹅大全','Penguin Atlas');
 document.body.dataset.page=page;
 if(page!=='walk'&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 switch(page){
 case 'home':case 'wall':wallView(page==='wall');break;
 case 'booth':
  dispose=window.PenguinBooth.mount({main,asset,t,I,esc,toast,dialog,dismiss,closeIcon,modal,reduceMotion,smallName,nameOf,byId,birds,back:()=>goBack('home')});
  break;
 case 'studio':if(['all','head'].includes(arg))catalog(true);else exhibit();break;
 case 'photos':catalog(false);break;
 case 'materials':materials();break;
 case 'habitats':habitats();break;
 case 'art':gallery();break;
 case 'photo':case 'model':case 'plate':detail();break;
 case 'walk':walk();break;
 case 'compare':compare();break;
 case 'quiz':if(quiz?.over&&lastPage!=='quiz'&&!returning&&!refresh)quiz=null;drawQuiz();break;
 case 'journal':journal();break;
 case 'sources':if(Object.hasOwn(byId,arg))speciesBibliography(byId[arg]);else sources();break;
 }
 if(!refresh&&lastPage)main.focus({preventScroll:true});
 window.scrollTo({top:restore,behavior:'instant'});
}
const newRound=(ids)=>{quiz=null;if(page==='quiz'){newQuiz(ids);window.scrollTo(0,0)}else{if(ids?.length){const use=()=>{if(page==='quiz')newQuiz(ids)};window.addEventListener('hashchange',use,{once:true})}navigate('quiz')}};
function switchWall(key){
 if(key==='booth')return navigate('booth');
 if(key===wallMode)return;
 const where=page==='wall'?'wall/':'home/';
 navigate(where+(key==='family'?(page==='wall'?'family/':'')+activePlate:key));
}
function action(cmd,btn){
 const [k,v,id]=cmd.split(':');
 switch(k){
 case 'close':return dismiss();
 case 'switch':return switchGuide();
 case 'menu':return menu();
 case 'language':return language();
 case 'lang':log.lang=v;save();return renderPage(true);
 case 'search':return picker();
 case 'replace':return picker('replace');
 case 'top':return window.scrollTo({top:0,behavior:smooth()});
 case 'sources':dismiss();return navigate('sources');
 case 'save':return toggle(id,v);
 case 'art-kind':gf.kind=v;return gallery();
 case 'art-reset':gf={kind:'all',style:'',bird:''};return gallery();
 case 'style-index':return styleIndex();
 case 'go-style':dismiss();gf={kind:'all',style:'',bird:''};gallery();return $('#style-'+v)?.scrollIntoView({block:'start',behavior:smooth()});
 case 'show-art':return viewArt(v,page==='art'?artResults:page==='journal'?log.art.map(x=>byArt[x]):byId[arg]?showing(byId[arg]):art);
 case 'prev-art':return nextArt(-1);
 case 'next-art':return nextArt(1);
 case 'zoom-art':case 'still-zoom':{
  const zoom=btn.classList.toggle('zoomed');
  if(zoom){btn.scrollTop=(btn.scrollHeight-btn.clientHeight)/2;btn.scrollLeft=(btn.scrollWidth-btn.clientWidth)/2}
  else btn.scrollTop=btn.scrollLeft=0;
  return
 }
 case 'random':if(artResults.length)return viewArt(artResults[Math.floor(Math.random()*artResults.length)].id,artResults);return;
 case 'wall':return switchWall(v);
 case 'scene-print':return downloadPortraits(btn);
 case 'wing-print':return window.PenguinBooth.souvenir({modal,t,dialog,closeIcon,I,esc,dismiss,toast},$('.reunion .group-photo img'));
 case 'scene':return movePortrait(v);
 case 'scene-prev':case 'scene-next':return movePortrait(k==='scene-next'?1:-1);
 case 'scene-names':case 'scene-dots':case 'scene-fit':return frameOps?.(k);
 case 'names':log.names=!log.names;save();$('.wall-stage').classList.toggle('no-names',!log.names);btn.setAttribute('aria-pressed',log.names);return;
 case 'height-info':return heightInfo();
 case 'save-height':return downloadHeightChart(btn);
 case 'wall-reset':case 'line-mode':case 'line-prev':case 'line-next':case 'wall-minus':case 'wall-plus':
  if(heightStage)return heightStage.update(k);
  if(k==='wall-reset'){wallZoom=1;return changeWallZoom(0)}
  return changeWallZoom(k.endsWith('plus')?.2:-.2);
 case 'feature':stopSpeech();featuredIndex=Number(v);return featured();
 case 'clan':category=v;return catalog(page==='studio');
 case 'catalog-reset':category='all';selectText=guard='';orderBy='order';return catalog(page==='studio');
 case 'evidence':return showEvidence(v,id);
 case 'model':return sceneControl?.(v);
 case 'back':return goBack(page==='model'?'studio':page==='photo'?'photos':page==='plate'?'art':'home');
 case 'expand':return frameExpand();
 case 'screen':return (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast(t('请使用浏览器的全屏选项','Use your browser’s full-screen option')));
 case 'medium':return changeStill(medium+Number(v));
 case 'media-index':return changeStill(Number(v));
 case 'species-art':gf={kind:'all',style:'',bird:v};return navigate('art/'+v);
 case 'pronounce':case 'read':return speak(v,k==='pronounce');
 case 'tour-list':return tourList();
 case 'discover':return walkControl?.('discover',Number(v));
 case 'look':return walkControl?.(v);
 case 'compare-pick':picks=log.compare.slice();return picker('compare');
 case 'pick':return pick(v);
 case 'apply-pick':dismiss();return selectPair(...picks);
 case 'pair':return selectPair(v,id);
 case 'swap':dismiss();return selectPair(...log.compare.map(x=>x===id?v:x));
 case 'add-compare':return addCompare(v);
 case 'preset':return selectPair(...presets()[Number(v)][1]);
 case 'remove':if(log.compare.length>1)selectPair(...log.compare.filter(x=>x!==v));return;
 case 'clue':if(quiz&&!quiz.over)quiz.items[quiz.i].hint=!quiz.items[quiz.i].hint;return drawQuiz();
 case 'answer':return answer(Number(v));
 case 'quiz-photo':return quizPhoto();
 case 'quiz-next':return quizNext();
 case 'export-model':return exportModel(v,btn);
 case 'quiz-new':case 'quiz-start':return newRound();
 case 'quiz-retry':return newRound(quiz.errors);
 case 'quiz-history':return newRound(log.attempts[0]?.errors);
 case 'journal':journalTab=v;return journal();
 case 'note':return writeNote(v);
 case 'delete-note':return deleteNote(v,btn);
 case 'export':return exportJournal();
 case 'import':return $('#import-file').click();
 }
}
document.addEventListener('click',e=>{
 const cmd=e.target.closest('[data-do]');if(cmd&&!cmd.disabled){action(cmd.dataset.do,cmd);return}
 const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const href=a.getAttribute('href').slice(1);
 if(href==='main'){e.preventDefault();main.focus();return}
 if(modal.open)dismiss();
 if(href==='art'&&page!=='art')gf={kind:'all',style:'',bird:''};
 if(href===currentRoute){e.preventDefault();window.scrollTo({top:0,behavior:smooth()})}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(modal.open){
   if(modal.classList.contains('lightbox')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();nextArt(e.key==='ArrowLeft'?-1:1)}
   if(e.key==='Enter'&&e.target.id==='query'&&pickMode!=='compare')$('#found a')?.click();
   return;
 }
 if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
 if(e.key==='Escape'){
  if(stageExpanded){frameExpand(false);return}
  if(page==='booth'){goBack('home');return}
  if(page==='wall')navigate(wallMode==='family'?'home/'+activePlate:'home/'+wallMode);if(page==='walk'&&!document.fullscreenElement)navigate('habitats');return;
 }
 if(frameOps&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();movePortrait(e.key==='ArrowRight'?1:-1);return}
 if(e.key==='/'&&!stageExpanded){e.preventDefault();picker();return}
 if(['photo','plate'].includes(page)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changeStill(medium+(e.key==='ArrowLeft'?-1:1))}
 if(page==='quiz'&&/^[a-d]$/i.test(e.key)&&!e.repeat)answer('abcd'.indexOf(e.key.toLowerCase()));
});
$('#import-file').addEventListener('change',e=>{importJournal(e.target.files[0]);e.target.value=''});
let ncols=0;const colCount=()=>innerWidth<620?2:innerWidth<925?3:innerWidth<1160?4:5;ncols=colCount();
window.addEventListener('resize',()=>{
 const n=colCount();if(n===ncols)return;ncols=n;
 if(page==='art')gallery();if(page==='journal'&&journalTab==='art')journal();
});
window.addEventListener('hashchange',()=>renderPage());
window.addEventListener('pagehide',stopSpeech);
renderPage();
})();
