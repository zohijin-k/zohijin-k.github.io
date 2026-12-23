/* 떠 있는 버튼의 굴절. contact-glass.js의 광선 추적으로 버튼 크기에 맞는 볼록 유리를 만들어
   뒤쪽 화면을 가장자리에서 휘게 합니다. 배경 굴절을 그리는 Chromium에서만 켜고,
   Safari와 Firefox에서는 CSS의 반투명 유리를 그대로 씁니다. */
(()=>{
 const draws=CSS.supports('backdrop-filter','url(#a)')&&!CSS.supports('-webkit-backdrop-filter','blur(1px)')&&!CSS.supports('-moz-appearance','none');
 const defs=document.querySelector('#contact-refraction')?.parentElement;
 if(!draws||!window.traceGlass||!defs)return;
 const TARGETS='.rd-circle,.d-cover-hint,.demo-player button span,.detail-list';
 const made=new Set();
 function lens(w,h){
   const id=`glass-${w}x${h}`;
   if(made.has(id))return id;
   // 작은 버튼일수록 유리도 얇게 해 같은 비율로 휘게 합니다.
   const k=h/44,scale=Math.round(h*1.2);
   const href=window.traceGlass({w,h,radius:h/2,scale,shape:[10*k,9*k,3*k,1.38],background:-34*k,band:1e4,density:2});
   defs.insertAdjacentHTML('beforeend',`<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB">
     <feFlood flood-color="#808000" result="neutral"/>
     <feImage preserveAspectRatio="none" x="0" y="0" width="${w}" height="${h}" href="${href}" result="lens"/>
     <feComposite in="lens" in2="neutral" operator="over" result="offsets"/>
     <feDisplacementMap in="SourceGraphic" in2="offsets" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
   made.add(id);
   return id;
 }
 const sizes=new ResizeObserver(entries=>{
   for(const {target:el} of entries){
     const w=el.offsetWidth,h=el.offsetHeight;
     if(!w||!h)continue;
     try{
       el.style.setProperty('--lens-map',`url(#${lens(w,h)})`);
       el.dataset.lens='';
     }catch(error){
       // 하나라도 실패하면 모두 반투명 유리로 돌아갑니다.
       sizes.disconnect();
       document.querySelectorAll('[data-lens]').forEach(el=>el.removeAttribute('data-lens'));
       console.warn('Button glass:',error.message);
       return;
     }
   }
 });
 const watch=()=>{sizes.disconnect();document.querySelectorAll(TARGETS).forEach(el=>sizes.observe(el))};
 window.addEventListener('portfolio-view',watch);
 watch();
})();
