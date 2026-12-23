/* 이미지의 우클릭과 끌기만 막고 글과 단축키는 그대로 둡니다. */
for(const action of ['contextmenu','dragstart']){
 document.addEventListener(action,e=>{
   if(e.target.closest('img,.zoom,.lb-photo'))e.preventDefault();
 });
}

/* 이미지 전체 보기. 확대하기 전에는 화면 전체가 들어옵니다. */
{
 const lb=document.getElementById('lb'),img=lb.querySelector('img'),caption=lb.querySelector('figcaption');
 const stage=lb.querySelector('.lb-stage'),photo=lb.querySelector('.lb-photo');
 const exit=lb.querySelector('.lb-close'),toggle=lb.querySelector('.lb-scale');
 const points=new Map();
 let last,scale=1,x=0,y=0,tap=null;
 function paint(){
   const dx=Math.max(0,(photo.offsetWidth*scale-stage.clientWidth)/2);
   const dy=Math.max(0,(photo.offsetHeight*scale-stage.clientHeight)/2);
   x=Math.max(-dx,Math.min(dx,x));y=Math.max(-dy,Math.min(dy,y));
   photo.style.transform=scale===1?'':'translate('+x+'px,'+y+'px) scale('+scale+')';
   if(lb.classList.contains('magnified')!==(scale>1)){
     lb.classList.toggle('magnified',scale>1);
     toggle.textContent=scale>1?'−':'+';
     toggle.setAttribute('aria-label',scale>1?'전체 보기':'사진 확대');
   }
 }
 function reset(){
   points.clear();tap=null;scale=1;x=y=0;paint();
 }
 function toggleZoom(cx=0,cy=0){
   if(scale>1){reset();return}
   scale=3;x=cx*(1-scale);y=cy*(1-scale);paint();
 }
 function close(){
   if(lb.hidden)return;
   lb.hidden=true;reset();photo.replaceChildren(img);img.removeAttribute('src');setInert(false);
   document.documentElement.style.overflow='';
   if(last?.isConnected)last.focus({preventScroll:true});
 }
 toggle.addEventListener('click',()=>toggleZoom());
 exit.addEventListener('click',close);
 lb.addEventListener('keydown',e=>{
   trapTab(lb,e);
   if(scale===1)return;
   const move={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowUp:[0,70],ArrowDown:[0,-70]}[e.key];
   if(move){e.preventDefault();x+=move[0];y+=move[1];paint()}
 });
 document.addEventListener('click',e=>{
   const z=e.target.closest('.zoom');if(!z)return;
   last=z;setInert(true,lb);
   const strip=z.hasAttribute('data-phones')?z.parentElement.querySelector('.rd-trio'):z.querySelector('.shot-strip');
   const doc=!!strip||/^img\/(docai-|mapi-|speakup-|(?:dark\/)?stepnav-)/.test(z.dataset.src);
   photo.querySelector('.shot-notes')?.remove();
   const notes=z.querySelector('.shot-notes');
   if(notes) photo.append(notes.cloneNode(true));
   lb.classList.toggle('doc-view',doc);toggle.hidden=!doc;
   caption.textContent=z.dataset.cap;
   if(strip){
     const copy=strip.cloneNode(true);
     copy.querySelectorAll('.phone-shot').forEach(el=>el.style.removeProperty('width'));
     copy.querySelectorAll('img').forEach(el=>el.loading='eager');
     photo.replaceChildren(copy);
   }else{
     img.alt=z.dataset.cap;img.src=z.dataset.phone&&matchMedia('(max-width:700px)').matches?z.dataset.phone:z.dataset.src;
   }
   document.documentElement.style.overflow='hidden';lb.hidden=false;
   caption.scrollTop=0;reset();exit.focus({preventScroll:true});
 });
 lb.addEventListener('click',e=>{
   if(e.target===lb||e.target===caption||(!lb.classList.contains('doc-view')&&e.target===stage))close();
 });
 // 포인터 좌표는 화면에 맞춘 이미지의 중심 기준입니다.
 function locationInStage(e){
   const r=stage.getBoundingClientRect();
   return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
 }
 function gesture(){
   const [a,b]=points.values();
   return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,d:1};
 }
 stage.addEventListener('pointerdown',e=>{
   if(toggle.hidden||e.button!==0||points.size>=2)return;
   const p=locationInStage(e);points.set(e.pointerId,p);
   tap=points.size===1?{...p,photo:photo.contains(e.target)}:null;
   stage.setPointerCapture(e.pointerId);
 });
 stage.addEventListener('pointermove',e=>{
   if(!points.has(e.pointerId))return;
   const before=gesture(),p=locationInStage(e);
   points.set(e.pointerId,p);
   if(tap&&Math.hypot(tap.x-p.x,tap.y-p.y)>6)tap=null;
   if(points.size===1&&scale===1)return;
   const after=gesture(),next=Math.max(1,Math.min(6,scale*after.d/before.d));
   x=after.x+(x-before.x)*next/scale;
   y=after.y+(y-before.y)*next/scale;
   scale=next;paint();
 });
 stage.addEventListener('pointerup',e=>{
   if(!points.delete(e.pointerId))return;
   if(tap){if(tap.photo)toggleZoom(tap.x,tap.y);else close()}
   tap=null;
 });
 stage.addEventListener('lostpointercapture',e=>{if(points.delete(e.pointerId))tap=null});
 window.addEventListener('resize',()=>{if(!lb.hidden)reset()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 window.addEventListener('hashchange',close);
}
