'use strict';
const projects=[
 ['The Same Sip, Redesigned','Augmented reality','cup',1,8,'An Ottoman coffee cup'],
 ['Liquemotion','Game design','remy',9,16,'Remy, a guest at the bar'],
 ['Synesthetic Color Maze','Spatial design','model',17,23,'Architectural model of the maze'],
 ['Yuan Journey','Service design','m3',24,31,'The tea house souvenir magnet'],
 ['Twenty Minutes in Plain Sight','Wearable design','wrap',32,37,'Nimbi, a silent wearable alarm']
].map(([title,type,key,start,end,alt],i)=>({title,type,key,start,end,alt,id:i+1}));
const $=q=>document.getElementById(q),num=n=>String(n).padStart(2,'0'), body=document.body;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const buttons=[], savedPages=Array(5).fill(0);
let selected=-1,active=-1,offset=0,scale=1,origin=null,scrollTimer,trackTimer;
function select(i){
 if(i===selected)return;
 selected=i;buttons.forEach((b,j)=>b.classList.toggle('active',j===i));
 const p=projects[i];
 $('label').innerHTML=p?p.title+'<small>'+p.type+' &nbsp; / &nbsp; '+(p.end-p.start+1)+' pages</small>':'Choose <i>an object</i><small>Open a project to read its pages</small>';
}
projects.forEach((p,i)=>{
 const item=document.createElement('button');item.setAttribute('aria-label','Read '+p.title);
 item.className='obj '+p.key;item.dataset.no=num(p.id);
 item.innerHTML='<span class="plinth" aria-hidden="true"></span><span class="art"><img draggable="false" alt="'+p.alt+'" src="assets/'+p.key+'.webp"></span>';
 item.addEventListener('pointerenter',e=>{if(e.pointerType!='touch')select(i)});
 item.addEventListener('pointerleave',()=>select(-1));
 item.onfocus=()=>select(i);item.onblur=()=>select(-1);
 item.onclick=()=>go('book',i);
 const short=document.createElement('button');short.innerHTML='<i>'+num(p.id)+'</i>'+p.title;short.onclick=()=>go('book',i);$('shortIndex').append(short);
 buttons.push(item);$('paperStage').append(item);
 const row=document.createElement('button');row.className='row';
 row.innerHTML='<span class="number">'+num(p.id)+'</span><img alt="" src="assets/'+p.key+'.webp"><strong>'+p.title+'</strong><span class="kind">'+p.type+'</span><span class="format">PDF</span>';
 row.onclick=()=>go('index',i);$('rows').append(row)
});
function view(v){
 const flipped=v==='book';
 body.dataset.view=v;
 $('intro').inert=flipped;$('paperStage').inert=!flipped;$('legend').inert=!flipped;
 $('indexPage').hidden=v!=='index';$('aboutPage').hidden=v!=='about';$('stage').hidden=v==='index'||v==='about';
 $('bookNav').setAttribute('aria-current',String(v==='cover'||flipped));
 for(let part of ['index','about']) $(part+'Nav').setAttribute('aria-current',String(v===part));
 $('atlas').classList.remove('tracking');clearTimeout(trackTimer);
 if(v==='cover')trackTimer=setTimeout(()=>$('atlas').classList.add('tracking'),1230);
 selected=-2;select(-1);$('shortIndex').inert=!flipped;
 window.scrollTo(0,0)
}
function go(v,i){
 const hash='#'+v+(i==null?'':'/'+projects[i].key);
 if(location.hash!==hash)history.pushState({project:i!=null},'',hash);
 sync()
}
function sync(){
 const [key,work]=location.hash.substring(1).split('/');
 const v=['book','index','about'].includes(key)?key:'cover';
 const i=projects.findIndex(p=>p.key===work);
 if(i>=0){
  if(body.dataset.view!==v)view(v);
  read(i);
 }else{
  if($('reader').open){$('reader').close();active=-1;clearTimeout(scrollTimer);if(origin?.isConnected)origin.focus({preventScroll:true})}
  if(body.dataset.view!==v||!$('bookNav').hasAttribute('aria-current'))view(v)
 }
}
window.addEventListener('popstate',sync);
window.addEventListener('hashchange',()=>{if(!history.state)sync()});
$('logo').onclick=$('shut').onclick=()=>go('cover');
$('open').onclick=$('tapCover').onclick=$('seeWork').onclick=$('bookNav').onclick=()=>go('book');
$('indexNav').onclick=$('list').onclick=()=>go('index');
$('aboutNav').onclick=()=>go('about');
let pointerX=0,pointerY=0,raf=0;
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||reduced()||$('reader').open)return;
 pointerX=e.clientX/innerWidth-.5;pointerY=e.clientY/innerHeight-.5;
 if(!raf)raf=requestAnimationFrame(()=>{
  raf=0;
  $('atlas').style.setProperty('--ry',pointerX*12+'deg');$('atlas').style.setProperty('--rx',-pointerY*11+'deg');
  if(body.dataset.view==='book')buttons.forEach((b,k)=>{
   const depth=[.48,.74,1,.73,.45][k];b.style.setProperty('--dx',pointerX*depth*13+'px');b.style.setProperty('--dy',pointerY*depth*10+'px')
  })
 })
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
 const i=(active+1)%5;history.replaceState(history.state,'','#'+body.dataset.view+'/'+projects[i].key);read(i)
};
vp.addEventListener('scroll',()=>{
 clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{
  if(active<0)return;
  offset=Math.max(0,Math.min(pages.children.length-1,Math.floor((vp.scrollTop+Math.min(vp.clientHeight,step())*.36)/step())));
  hint()
 },90)
},{passive:true});
window.addEventListener('resize',size);
function back(){if(history.state?.project)history.back();else go(body.dataset.view)}
$('leave').onclick=back;dlg.oncancel=e=>{e.preventDefault();back()};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(active>=0){
  if(['ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key)){
   e.preventDefault();jump(offset+(['ArrowRight','PageDown'].includes(e.key)?1:-1))
  }
  if(e.key==='Home'||e.key==='End'){e.preventDefault();jump(e.key==='Home'?0:pages.children.length-1)}
 }else if(e.key==='Escape')go('cover');
 else if(body.dataset.view==='book'&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();buttons[(selected<0?(e.key==='ArrowRight'?0:4):(selected+(e.key==='ArrowRight'?1:4))%5)].focus()
 }
});
sync();
