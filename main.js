'use strict';
const $ = id => document.getElementById(id);
const num = n => String(n).padStart(2,'0');
const body = document.body;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const portrait = matchMedia('(max-width: 550px), (max-aspect-ratio: 9/10)');
const projects = [
 ['The Same Sip, Redesigned','Augmented reality','cup',1,8,'An Ottoman coffee cup',
  'The Same Sip,<br><i>Redesigned</i>',
  'I can’t see the tulip on the far side of my cup as I drink. You can. In this AR installation, a gesture turns three cups to reveal who made them and how.', '#b3bfee','#344a8a'],
 ['Liquemotion','Game design','remy',9,16,'Remy, a guest at the bar',
  'Liquemotion',
  'You have a bar to run and a debt to pay. Your next drink calls for a little loneliness. How much would you take from the guest across the counter?', '#f3bacd','#9e3968'],
 ['Synesthetic Color Maze','Spatial design','model',17,23,'A model of the maze',
  'Synesthetic<br><i>Color Maze</i>',
  'For me, the number three is turquoise. I drew the digits in the colors I see, then turned their shapes into walls and ramps. Whose intuition do we design for?', '#e8e98c','#68408c'],
 ['Yuan Journey','Service design','m3',24,31,'The tea house magnet',
  'Yuan <i>Journey</i>',
  'At a tea house in Diaoyuan Village, guests whisk patterns into tea foam. A tiny bowl and whisk go home with them, one of eight magnets collected along the route.', '#afd2b1','#285f50'],
 ['Twenty Minutes in Plain Sight','Wearable design','wrap',32,37,'Nimbi, an inflatable wrap',
  'Twenty Minutes<br><i>in Plain Sight</i>',
  'How do you set an alarm in a quiet library? Nimbi inflates to support your head and neck during a nap. A gentle vibration wakes only you.', '#a9d5ea','#315d83']
].map(([title,type,key,start,end,alt,display,note,tab,ink],i)=>({title,type,key,start,end,alt,display,note,tab,ink,id:i+1}));

const spread = $('spread'), fold = $('fold'), stage = $('paperStage');
const savedPages = projects.map(()=>0);
let current=0, active=-1, offset=0, scale=1, origin=null, scrollTimer, trackTimer;
let transition=null, drag=null, motionFrame=0, suppressClick=false;
const clamp = n=>Math.max(0,Math.min(1,n));
const smooth = n=>{const t=clamp(n);return t*t*(3-2*t)};
const element = (type,cls,html='')=>{
 const el=document.createElement(type);
 el.className=cls;el.innerHTML=html;
 return el;
};

// Individual pieces of the paper theatre. Each layer folds on its own score line.
const drawing = (cls,content)=>`<svg viewBox="0 0 400 420" class="${cls}" fill="none" aria-hidden="true">${content}</svg>`;
const sparkle=(x,y,r,color)=>`<path transform="translate(${x} ${y}) scale(${r/20})" d="M0 -23Q1 -1 18 0Q1 1 0 23Q-1 1 -18 0Q-1 -1 0 -23" fill="${color}"/>`;
const orbit=(x,y,rx,ry,a,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${c}" stroke-width="1.5" transform="rotate(${a} ${x} ${y})"/>`;
function paperArt(key) {
 let back='', middle='', front='';
 if(key==='cup'){
  // A porcelain arch, fluted saucer and gilded details.
  back='<path fill="#293e7a" d="M44 336V185Q44 68 151 65Q177 62 200 29Q223 62 249 65Q356 68 356 185V336Z"/>';
  const arch='<path d="M56 331V185Q56 83 153 78Q182 76 200 49Q218 76 247 78Q344 83 344 185V331Z"/>';
  back+='<g fill="#e1e8fc" stroke="#fff9dd" stroke-width="3">'+arch+'</g>';
  for(let j=0;j<22;j++){
   const a=(j/21)*Math.PI;
   back+='<ellipse rx="5.7" ry="15.5" fill="#788bcb" transform="translate('+(200+117*Math.cos(a))+' '+(202-107*Math.sin(a))+') rotate('+(j*180/21*-1+90)+')"/>';
  }
  middle='<ellipse cx="200" cy="319" rx="164" ry="47" fill="#273f83"/><ellipse cx="200" cy="314" rx="166" ry="46" fill="#fffcf5" stroke="#607abb" stroke-width="3"/><ellipse cx="200" cy="314" rx="151" ry="38" stroke="#304c8a" stroke-width="5" stroke-dasharray="3 5"/><ellipse cx="200" cy="314" rx="135" ry="30" fill="#b2c6e6" stroke="#3d5799" stroke-width="2"/>';
  front=sparkle(51,137,29,'#d6a044')+sparkle(322,196,24,'#c88e27')+sparkle(341,164,11,'#e0ae4d')+sparkle(89,261,15,'#fbfbff');
 }else if(key==='remy'){
  back='<circle cx="203" cy="202" r="164" fill="#4c407a"/><circle cx="202" cy="198" r="161" fill="#625399"/><circle cx="286" cy="120" r="56" fill="#ffcfad"/><circle cx="282" cy="115" r="53" fill="#ffb0b5"/>'+orbit(283,116,89,19,-27,'#ffefcd')+orbit(203,202,194,65,-29,'#ab94de');
  middle='<path fill="#bf9cdb" d="M26 290Q161 240 367 288L367 309Q175 427 26 309Z"/><ellipse fill="#ecd8ff" cx="197" cy="289" rx="171" ry="39"/><ellipse fill="#8c73c1" cx="198" cy="284" rx="136" ry="26"/>';
  front=sparkle(85,107,23,'#fef0c5')+sparkle(133,83,12,'#ffeeff')+sparkle(332,261,33,'#fff4c3')+sparkle(69,236,16,'#fff')+sparkle(312,305,12,'#e389b8');
 }else if(key==='model'){
  back='<path d="M44 289V126A81 81 0 0 1 206 126V289Z" fill="#ef8ca4"/><path d="M135 144A72 72 0 0 1 279 144V300H135Z" fill="#7664ad"/><path fill="#fcd753" d="M70 97h139a139 139 0 0 1-139 139z"/><path fill="#57bfc0" d="M189 293a168 168 0 0 1 168-168v168Z"/><path fill="#ec715c" d="M278 60h60v60h-60Z"/>'+sparkle(307,89,24,'#ffedf1');
  middle='<path fill="#90639c" d="M15 306 275 215 387 289 387 303 129 385 15 320Z"/><path fill="#e3d1eb" d="M15 306 275 215 387 289 129 373Z"/>';
  front=sparkle(53,213,21,'#fff9cf')+sparkle(352,212,15,'#fffaea');
 }else if(key==='m3'){
  back='<circle cx="202" cy="199" r="161" fill="#f7de9e"/><circle cx="139" cy="117" r="51" fill="#e5884f"/><path fill="#b2c7a4" d="M21 254Q77 171 143 184C211 189 234 25 292 104Q322 165 378 184V290H21Z"/><path fill="#629577" d="M19 261Q114 118 191 178C273 237 319 115 383 190V298H19Z"/><path fill="#347168" d="M12 276Q152 159 229 224Q319 267 386 232V313H12Z"/>';
  middle='<path d="M49 287Q115 215 191 268Q324 195 354 269V343Q183 394 49 343Z" fill="#adbf82"/><path fill="#e6d6a5" d="M49 284Q124 301 199 262Q120 314 291 347L238 364Q116 316 149 295Z"/><path d="M241 165H363M262 177H333M39 126H111M62 137H131" stroke="#fff5d9" stroke-linecap="round" stroke-width="7"/>';
  front=sparkle(66,213,18,'#fff6db')+sparkle(349,231,15,'#f7eab3');
 }else{
  back='<circle cx="200" cy="202" r="160" fill="#446690"/><path d="M196 68a87 87 0 1 0 83 99 81 81 0 0 1-83-99" fill="#fff0bf"/>';
  for(let j=0;j<60;j++)back+='<path transform="rotate('+j*6+' 200 202)" stroke="#e3f4ff" stroke-width="'+(j%5?1:3)+'" d="M200 52v'+(j%5?6:13)+'"/>';
  middle='<path fill="#b3d8ed" d="M65 301a56 56 0 0 1 9-110 75 75 0 0 1 136 9 62 62 0 0 1 96-27 57 57 0 0 1 26 111Z"/><ellipse fill="#a6c7db" cx="197" cy="301" rx="150" ry="63"/>';
  front=sparkle(105,156,18,'#fff')+sparkle(302,145,20,'#f8e199')+sparkle(270,108,8,'#ffecac');
 }
 return drawing('setBack',back)+drawing('setMid',middle)+
  '<span class="stand"><img draggable="false" src="assets/'+key+'.webp" alt=""></span>'+drawing('setFront',front);
}
function chapter(i){
 const p=projects[i];
 const left=element('article','verso',
  '<header class="running"><span class="serial">Nº '+num(p.id)+'</span><span>'+p.type+'</span></header>'+
  '<div class="chapterText"><h2>'+p.display+'</h2><p>'+p.note+'</p></div>'+
  '<div class="chapterFoot"><button class="readWork" aria-label="Read '+p.title+'">View project <span>↗</span></button>'+
  '<a class="direct" target="_blank" rel="noopener" href="assets/'+num(p.id)+'.pdf" aria-label="Open '+p.title+' PDF in a new tab">PDF <span>('+num(p.end-p.start+1)+' pp.)</span></a></div>');
 const right=element('div','recto',
  '<button class="theatre '+p.key+'" aria-label="Explore '+p.title+'">'+
  '<span class="stageShadow"></span><span class="props">'+paperArt(p.key)+'</span></button>'+
  '<div class="caption"><i>Fig. '+num(p.id)+'</i> '+p.alt+'</div>');
 for(const side of [left,right]){side.style.setProperty('--print',p.ink);side.dataset.id=p.id}
 return {left,right,i};
}
projects.forEach((p,i)=>{
 const tab=element('button','bookmark',num(p.id));
 tab.setAttribute('aria-label','Show '+p.title);
 tab.style.setProperty('--tab',p.tab);
 tab.onclick=()=>turnTo(i);
 $('bookmarks').append(tab);
 const row=element('button','row','<span class="number">'+num(p.id)+'</span><img alt="" src="assets/'+p.key+'.webp"><strong>'+p.title+'</strong><span class="kind">'+p.type+'</span><span class="format">↗</span>');
 row.setAttribute('aria-label','Turn to '+p.title);
 row.onclick=()=>go('book',i);
 $('rows').append(row);
});
const tabs=[...$('bookmarks').children];
function announce(i){
 const p=projects[i];
 $('counter').textContent=num(p.id)+' / '+num(projects.length);
 $('announce').textContent='Project '+p.id+' of '+projects.length+', '+p.title;
 $('earlier').disabled=i===0;
 $('later').disabled=i===projects.length-1;
 tabs.forEach((tab,j)=>tab.setAttribute('aria-current',String(i===j)));
}
function displayChapter(i){
 current=i;
 const {left,right}=chapter(i);
 spread.replaceChildren(left,right);announce(i);
}
function resetTurn(){
 if(transition)displayChapter(current);
 transition=null;drag=null;cancelAnimationFrame(motionFrame);motionFrame=0;
 fold.replaceChildren();spread.style.removeProperty('--rise');
 stage.classList.remove('inMotion');
}
function chapterHash(i){return '#book/'+num(i+1)}
function go(v,i=current){
 const hash=v==='book'?chapterHash(i):'#'+v;
 if(hash!==location.hash)history.pushState({chapter:i},'',hash);
 sync();
}
function commitPosition(i){
 current=i;
 history.replaceState({chapter:i},'',chapterHash(i));
 announce(i);
}
function showProject(){
 if(transition||drag||body.dataset.view!=='book')return;
 history.replaceState({chapter:current},'',chapterHash(current));
 history.pushState({project:true},'','#book/'+projects[current].key);
 read(current);
}
spread.addEventListener('click',e=>{
 if(e.target.closest('button'))showProject();
});
stage.addEventListener('click',e=>{
 if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false}
},true);

// The upright pieces hinge down first. While the leaf turns, only the ink
// travels across the spine. The front and back belong to different spreads.
function beginTurn(to) {
 const from=current,forward=to>from;
 const a={left:spread.children[0],right:spread.children[1]},b=chapter(to);
 const single=portrait.matches;
 transition={from,to,forward,single,a,b,pos:0,phase:0,strips:[]};
 stage.classList.remove('opening');stage.classList.add('inMotion');
}
function makeLeaf(t){
 const {a,b,forward,single}=t;
 const l=forward?b.left:a.left,r=forward?a.right:b.right;
 if(single)spread.replaceChildren(...(forward?[b.left,b.right]:[a.left,a.right]));
 else spread.replaceChildren(forward?a.left:b.left,forward?b.right:a.right);
 const width=spread.clientWidth/(single?1:2);
 const count=single?7:10;
 t.width=width;
 const front=single?(forward?a.left:b.left):r, rear=l;
 const face=(side,cls)=>{
  const el=side.cloneNode(true);
  el.querySelector('.theatre')?.remove();
  el.classList.add(cls);
  el.style.width=width+'px';
  return el;
 };
 const sides=[face(front,'printed'),face(rear,'reverse')];
 const batch=document.createDocumentFragment();
 for(let j=0;j<count;j++){
  const strip=element('div','strip');
  const partWidth=width/count;
  strip.style.width=(partWidth+.6)+'px';
  for(let k=0;k<2;k++){
   const window=element('div','slice '+(k?'back':'face'));
   const panel=sides[k].cloneNode(true);
   panel.style.left=-(k?(count-1-j):j)*partWidth+'px';
   window.append(panel);
   strip.append(window);
  }
  batch.append(strip);t.strips.push(strip);
 }
 fold.replaceChildren(batch);
}
function bend(t,angle){
 const light=Math.sin(angle),bend=light*.32,units=t.strips.length,w=t.width/units;
 const shadow=edge=>(.06+.20*edge)*light;
 let x=0,z=0;
 t.strips.forEach((strip,j)=>{
  const rad=angle+bend*(.5-(j+.5)/units);
  strip.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+(-rad)+'rad)';
  strip.style.setProperty('--shade-a',shadow(j/units));
  strip.style.setProperty('--shade-b',shadow((j+1)/units));
  x+=w*Math.cos(rad);z+=w*Math.sin(rad);
 });
 fold.style.setProperty('--cast',light*.19);
}
function pose(t,pos) {
 t.pos=clamp(pos);
 const leaf=smooth((t.pos-.22)/.54);
 const phase=leaf===0?0:leaf===1?2:1;
 if(phase!==t.phase){
  t.phase=phase;
  if(phase===1)makeLeaf(t);
  else{
   t.strips=[];fold.replaceChildren();
   const page=phase===2?t.b:t.a;
   spread.replaceChildren(page.left,page.right);
  }
 }
 if(phase===1)bend(t,Math.PI*(t.forward?leaf:1-leaf));
 spread.style.setProperty('--rise',phase===0 ? 1-smooth(t.pos/.22) : smooth((t.pos-.76)/.24));
}
function finishTurn(forward){
 const t=transition;
 if(!t)return;
 const page=forward?t.b:t.a;
 spread.replaceChildren(page.left,page.right);
 fold.replaceChildren();
 stage.classList.remove('inMotion');spread.style.removeProperty('--rise');
 transition=null;motionFrame=0;
 if(forward)commitPosition(t.to);
}
function settle(commit){
 const t=transition;
 if(!t)return;
 if(reduced()){finishTurn(commit);return}
 const target=commit?1:0;
 let stamp=performance.now();
 const advance=now=>{
  if(t!==transition)return;
  const delta=Math.min(50,Math.max(0,now-stamp))/1000;
  stamp=now;
  const next=t.pos+Math.sign(target-t.pos)*delta;
  pose(t,commit?Math.min(next,1):Math.max(next,0));
  if(t.pos===target)finishTurn(commit);
  else motionFrame=requestAnimationFrame(advance);
 };
 motionFrame=requestAnimationFrame(advance);
}
function turnTo(i){
 if(i<0||i>=projects.length||drag)return;
 if(transition){
  cancelAnimationFrame(motionFrame);
  finishTurn(transition.pos>=.5);
 }
 if(i===current)return;
 if(reduced()){displayChapter(i);commitPosition(i);return}
 beginTurn(i);settle(true);
}
function relative(dir){
 const dest=(transition?.to??current)+dir;
 if(dest>=0&&dest<projects.length)turnTo(dest);
}
$('earlier').onclick=()=>relative(-1);
$('later').onclick=()=>relative(1);

// Horizontal intent is decided before capture, so a vertical swipe still scrolls.
stage.addEventListener('pointerdown',e=>{
 suppressClick=false;
 if(!e.isPrimary||e.button!==0||e.target.closest('#bookmarks,a')||transition||drag)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,time:e.timeStamp,velocity:0,held:false};
});
stage.addEventListener('pointermove',e=>{
 const d=drag;
 if(!d||e.pointerId!==d.id)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;
 if(!d.held){
  if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
  if(Math.abs(dx)<8||Math.abs(dx)<=Math.abs(dy))return;
  d.dir=dx<0?1:-1;
  const dest=current+d.dir;
  if(dest<0||dest>=projects.length){suppressClick=true;drag=null;return}
  d.held=true;stage.setPointerCapture(d.id);beginTurn(dest);
 }
 d.velocity=(d.px-e.clientX)*d.dir/Math.max(1,e.timeStamp-d.time);
 d.time=e.timeStamp;d.px=e.clientX;
 d.distance=-dx*d.dir;
 d.progress=clamp(d.distance/Math.min(520,Math.max(190,spread.clientWidth*(portrait.matches ? .83 : .48))));
 if(!reduced())pose(transition,d.progress);
});
function release(e) {
 const d=drag;
 if(!d||d.id!==e.pointerId)return;
 drag=null;
 if(!d.held)return;
 suppressClick=true;
 setTimeout(()=>{suppressClick=false},350);
 const flick=d.distance>35&&d.velocity>.45&&e.timeStamp-d.time<100;
 settle(e.type==='pointerup'&&(d.progress>.23||flick));
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,release);
window.addEventListener('resize',()=>{if(transition||drag)resetTurn()});

function view(v){
 resetTurn();
 const flipped=v==='book';
 body.dataset.view=v;
 stage.classList.toggle('opening',flipped);
 if(flipped)setTimeout(()=>stage.classList.remove('opening'),1850);
 $('intro').inert=flipped;stage.inert=!flipped;$('legend').inert=!flipped;
 $('indexPage').hidden=v!=='index';$('aboutPage').hidden=v!=='about';$('stage').hidden=v==='index'||v==='about';
 $('bookNav').setAttribute('aria-current',String(v==='cover'||flipped));
 for(const part of ['index','about'])$(part+'Nav').setAttribute('aria-current',String(v===part));
 $('atlas').classList.remove('tracking');clearTimeout(trackTimer);
 if(v==='cover')trackTimer=setTimeout(()=>$('atlas').classList.add('tracking'),1230);
 window.scrollTo(0,0);
}
function sync(){
 const [key,work]=location.hash.substring(1).split('/');
 const v=['book','index','about'].includes(key)?key:'cover';
 const i=projects.findIndex(p=>p.key===work);
 const chapterIndex=projects.findIndex(p=>num(p.id)===work);
 const changed=body.dataset.view!==v||!$('bookNav').hasAttribute('aria-current');
 if(changed)view(v);
 if(v==='book'){
  const dest=i>=0?i:Math.max(0,chapterIndex);
  if(changed||dest!==current||!spread.children.length){resetTurn();displayChapter(dest)}
 }
 if(i>=0){
  if(active!==i||!dlg.open)read(i);
 }else if(dlg.open){
  dlg.close();active=-1;clearTimeout(scrollTimer);
  const button=origin?.isConnected?origin:spread.querySelector('.readWork');
  button?.focus({preventScroll:true});
 }
}
window.addEventListener('popstate',sync);
window.addEventListener('hashchange',sync);
$('logo').onclick=$('shut').onclick=()=>go('cover');
$('open').onclick=$('tapCover').onclick=$('seeWork').onclick=()=>go('book',0);
$('bookNav').onclick=()=>{if(body.dataset.view!=='book')go('book')};
$('indexNav').onclick=()=>go('index');
$('aboutNav').onclick=()=>go('about');
let pointerX=0,pointerY=0,raf=0;
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||reduced()||$('reader').open||drag||transition)return;
 pointerX=e.clientX/innerWidth-.5;pointerY=e.clientY/innerHeight-.5;
 if(!raf)raf=requestAnimationFrame(()=>{
  raf=0;
  if(body.dataset.view==='cover'){
   $('atlas').style.setProperty('--ry',pointerX*12+'deg');$('atlas').style.setProperty('--rx',-pointerY*11+'deg');
  }else if(body.dataset.view==='book'){
   stage.style.setProperty('--dx',pointerX*19+'px');stage.style.setProperty('--dy',pointerY*14+'px');
  }
 });
},{passive:true});
function applyTone(name){
 body.dataset.theme=name;document.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tone===name)));
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(body).getPropertyValue('--bg');
}
try{const fav=localStorage.getItem('folio-palette');if(['iris','rose','sage'].includes(fav))applyTone(fav)}catch{}
document.querySelectorAll('[data-tone]').forEach(b=>b.onclick=()=>{applyTone(b.dataset.tone);try{localStorage.setItem('folio-palette',body.dataset.theme)}catch{}});
const vp=$('viewport'), pages=$('pages'),dlg=$('reader');
function read(i){
 if(!dlg.open)origin=document.activeElement;clearTimeout(scrollTimer);
 active=i;scale=1;offset=savedPages[i];const p=projects[i];
 $('projectName').textContent=p.title;$('projectNo').textContent=num(p.id);
 $('pdf').href='assets/'+num(p.id)+'.pdf';
 $('pdf').setAttribute('aria-label','Open PDF of '+p.title+' in a new tab');
 pages.replaceChildren();
 for(let n=p.start;n<=p.end;n++){
  const w=document.createElement('div');w.className='sheet';
  const image=new Image();image.alt=p.title+', page '+(n-p.start+1)+' of '+(p.end-p.start+1);
  image.loading=Math.abs(n-p.start-offset)<2?'eager':'lazy';image.src='assets/p'+num(n)+'.jpg';
  w.append(image);
  for(let rec of window.sources[n]||[]){
   const link=document.createElement('a');link.href=rec.href;link.target='_blank';link.rel='noopener noreferrer';
   link.setAttribute('aria-label','Source on '+new URL(rec.href).hostname);
   const [x,y,width,height]=rec.box;
   Object.assign(link.style,{left:x+'%',top:y+'%',width:width+'%',height:height+'%'});w.append(link)
  }
  pages.append(w)
 }
 if(!dlg.open)dlg.showModal();
 size();vp.focus({preventScroll:true})
}
function hint(){
 if(active<0)return;
 savedPages[active]=offset;
 $('pageCount').value=num(offset+1)+' / '+num(pages.children.length);
 $('prev').disabled=offset===0;$('next').disabled=offset===pages.children.length-1;
 $('less').disabled=scale<=1;$('more').disabled=scale>=4;
 $('fit').textContent=scale===1?'Fit':Math.round(scale*100)+'%';
 $('nextWork').textContent=active===4?'First project':'Next project'
}
function step(){return pages.children[1].offsetTop-pages.children[0].offsetTop}
function jump(n,instant=false){
 if(active<0)return;
 offset=Math.min(pages.children.length-1,Math.max(0,n));
 vp.scrollTo({top:offset*step(),left:0,behavior:instant||reduced()?'instant':'smooth'});hint()
}
function size(){
 if(active<0)return;
 const fit=Math.min(vp.clientWidth,1.5*vp.clientHeight);
 const sheet=Math.floor(fit*scale);
 vp.style.scrollSnapType=scale>1||fit<vp.clientHeight?'none':'y proximity';
 pages.style.setProperty('--sheet',sheet+'px');
 pages.style.paddingBottom=Math.max(1,vp.clientHeight-sheet/1.5)+'px';
 jump(offset,true)
}
function zoom(n){scale=Math.max(1,Math.min(4,n));size();if(scale>1)vp.scrollLeft=(vp.scrollWidth-vp.clientWidth)/2}
$('less').onclick=()=>zoom(scale-.5);$('more').onclick=()=>zoom(scale+.5);$('fit').onclick=()=>zoom(1);
$('prev').onclick=()=>jump(offset-1);$('next').onclick=()=>jump(offset+1);
$('nextWork').onclick=()=>{
 const i=(active+1)%projects.length;history.replaceState({...history.state,advanced:true},'','#'+body.dataset.view+'/'+projects[i].key);if(body.dataset.view==='book')displayChapter(i);read(i)
};
vp.addEventListener('scroll',()=>{
 clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{
  if(active<0)return;
  offset=Math.max(0,Math.min(pages.children.length-1,Math.floor((vp.scrollTop+Math.min(vp.clientHeight,step())*.36)/step())));
  hint()
 },90)
},{passive:true});
window.addEventListener('resize',size);
function back(){
 if(history.state?.project&&!history.state.advanced)history.back();
 else{
  history.replaceState({},'',body.dataset.view==='book'?chapterHash(current):'#'+body.dataset.view);
  sync();
 }
}
$('leave').onclick=back;dlg.oncancel=e=>{e.preventDefault();back()};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const dir=({ArrowRight:1,ArrowLeft:-1,PageDown:1,PageUp:-1})[e.key];
 if(active>=0){
  if(dir){e.preventDefault();jump(offset+dir)}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();jump(e.key==='Home'?0:pages.children.length-1)}
 }else if(e.key==='Escape')go('cover');
 else if(body.dataset.view==='book'){
  if(dir){e.preventDefault();relative(dir)}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();turnTo(e.key==='Home'?0:projects.length-1)}
 }
});
sync();
