/* 화면 전환 */
const views=[...document.querySelectorAll('.view')];
function show(id){views.forEach(v=>v.hidden=v.id!==id)}
let lastView='',projScroll=0;
let listObserver;
const detailView=document.getElementById('v-detail');
const mobileDetail=matchMedia('(max-width:900px)');
// 모바일에서는 기존 홈 링크를 남기고 나머지 탭을 잠시 비활성화합니다.
const dock=document.getElementById('navlinks');
const secondaryTabs=dock.querySelectorAll('a:not([data-v="home"])');
let dockAnchor=0,hideArrowTimer;
function setCompact(compact){
  if(dock.classList.contains('dock-compact')===compact)return;
  dock.classList.toggle('dock-compact',compact);
  secondaryTabs.forEach(tab=>tab.inert=compact);
}
function resetDock(){
  dockAnchor=Math.max(0,scrollY);
  setCompact(false);
}
function updateDock(){
  if(!mobileDetail.matches||!pop.hidden||!document.getElementById('lb').hidden)return;
  // 상세 화면에서는 펼친 메뉴 위에 목록으로 돌아가는 화살표를 보여 줍니다.
  if(!detailView.hidden){
    const link=detailView.querySelector('.detail-list');
    link.classList.add('scroll-visible');
    clearTimeout(hideArrowTimer);
    hideArrowTimer=setTimeout(()=>link.classList.remove('scroll-visible'),1400);
  }
  const end=document.documentElement.scrollHeight-innerHeight,y=Math.max(0,Math.min(scrollY,end));
  if(y<=12||y>=end-12||dock.matches(':has(:focus-visible)'))return resetDock();
  // 마지막 방향 전환 지점부터 거리를 측정합니다. 복원은 접기보다 빠르게 합니다.
  if(dock.classList.contains('dock-compact')){
    dockAnchor=Math.max(dockAnchor,y);
    if(dockAnchor-y>=10)resetDock();
  }else{
    dockAnchor=Math.min(dockAnchor,y);
    if(y-dockAnchor>=32){
      dockAnchor=y;
      setCompact(true);
    }
  }
}
window.addEventListener('scroll',updateDock,{passive:true});
window.addEventListener('portfolio-view',resetDock);
mobileDetail.addEventListener('change',resetDock);
// 터치로 홈을 누른 순간에는 메뉴가 다시 펼쳐져 클릭 위치가 바뀌지 않게 합니다.
dock.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))resetDock()});
window.addEventListener('keydown',e=>{if(e.key==='Tab')resetDock()});
// 작은 화면에서는 하단 Projects 아이콘으로 보던 분류와 위치에 돌아갑니다.
const projectsLink=document.querySelector('#navlinks [data-v="projects"]');
function watchListLinks(){
  listObserver?.disconnect();
  const inDetail=!detailView.hidden;
  projectsLink.setAttribute('href',inDetail&&mobileDetail.matches?fHash(curFilter):'#projects');
  if(!inDetail||!('IntersectionObserver' in window))return;
  const start=detailView.querySelector('.back'),footer=document.querySelector('body>footer'),link=detailView.querySelector('.detail-list');
  listObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===start)link.hidden=entry.isIntersecting;
      if(entry.target===footer)link.classList.toggle('at-end',entry.isIntersecting);
    }
  });
  listObserver.observe(start);
  listObserver.observe(footer);
}
mobileDetail.addEventListener('change',watchListLinks);
window.addEventListener('portfolio-view',watchListLinks);
detailView.addEventListener('click',e=>{
  const button=e.target.closest('button[data-video]');
  if(!button)return;
  const player=document.createElement('iframe');
  player.title=button.getAttribute('aria-label');
  player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.referrerPolicy='strict-origin-when-cross-origin';
  player.src='https://www.youtube-nocookie.com/embed/'+button.dataset.video+'?autoplay=1&playsinline=1';
  button.replaceWith(player);
  player.focus({preventScroll:true});
});
let routed=false;
function route(){
  detailView.querySelector(".demo-player iframe")?.remove();
  let h;try{h=decodeURIComponent(location.hash.slice(1))}catch(err){h='home';history.replaceState(null,'','#home')}
  setPop(false);
  if(lastView==='projects') projScroll=window.scrollY;
  let current='home',view;
  if(P[h]){
    if(lastView!=='projects' && lastView!=='detail'){curFilter='all';projScroll=0}
    document.getElementById('v-detail').innerHTML=detailHTML(h); show('v-detail');
    document.querySelectorAll('#v-detail .cs-tour').forEach(bindTour);
    document.title=P[h].title+' · ZohIjin'; current='projects'; view='detail'; window.scrollTo({top:0,behavior:'instant'});
  }else if(FILTERS.includes(h)){
    applyFilter(h==='projects'?'all':h); show('v-projects'); current='projects'; view='projects';
    document.title='Projects · ZohIjin';
    const y=lastView==='detail'?projScroll:0; window.scrollTo({top:y,behavior:'instant'});
  }else if(VIEWS.includes(h)&&h!=='home'){
    show('v-'+h); current=h; view=h; document.title=({about:'Profile'})[h]+' · ZohIjin'; window.scrollTo({top:0,behavior:'instant'});
  }else{
    show('v-home'); document.title='ZohIjin Portfolio'; view='home';
    const el=h&&h!=='home'&&document.getElementById(h);
    if(el) requestAnimationFrame(()=>el.scrollIntoView({block:'start'})); else window.scrollTo({top:0,behavior:'instant'});
  }
  lastView=view;
  if(h==='contact'){history.replaceState(null,'','#home');setTimeout(()=>setPop(true),200)}
  document.body.classList.toggle('at-home',!document.getElementById('v-home').hidden);
  if(routed){const v=document.querySelector('main.view:not([hidden])');const t=v&&(v.querySelector('.d-head h1')||v.querySelector('h1')||v);if(t){if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}}
  routed=true;
  aimMenu(menuTabs.findIndex(a=>a.dataset.v===current));
  document.querySelectorAll('#navlinks [data-v]').forEach(a=>{
    if(a.dataset.v===current)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  showStepNavTheme(document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches));
  window.dispatchEvent(new Event('portfolio-view'));
}
// 화면이 바뀌는 동안에도 상단과 하단 메뉴는 그대로 둡니다.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function switchView(update){
  if(reduceMotion.matches||document.hidden||!document.startViewTransition){
    update();
    return;
  }
  const transition=document.startViewTransition(update);
  transition.ready.catch(error=>{if(error.name!=='AbortError')console.error(error)});
}
window.addEventListener('hashchange',()=>switchView(route));
route();
const io='IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches ? new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'}) : null;
const reveal=()=>{
  if(!io)return;
  const items=document.querySelectorAll('.view:not([hidden]) .d-sec:not(.rv)');
  const edge=innerHeight*0.92;
  const below=[...items].filter(el=>el.getBoundingClientRect().top>=edge);
  below.forEach(el=>{el.classList.add('rv');io.observe(el)});
};
window.addEventListener('portfolio-view',()=>requestAnimationFrame(reveal)); requestAnimationFrame(reveal);
const PAWSVG='<svg viewBox="-9 -9 18 22" fill="currentColor" aria-hidden="true"><path d="M0 3.2c-3.6 0-7 3.2-7 6.4 0 2.6 2.4 3.6 4 3.6 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 4-1 4-3.6 0-3.2-3.4-6.4-7-6.4z"/><ellipse cx="-6.2" cy="-1.2" rx="2.1" ry="2.8" transform="rotate(-20 -6.2 -1.2)"/><ellipse cx="-2.3" cy="-5" rx="2.2" ry="3"/><ellipse cx="2.3" cy="-5" rx="2.2" ry="3"/><ellipse cx="6.2" cy="-1.2" rx="2.1" ry="2.8" transform="rotate(20 6.2 -1.2)"/></svg>';
document.getElementById('toTop').addEventListener('click',e=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce){
    const r=e.currentTarget.getBoundingClientRect();
    for(let i=0;i<6;i++){
      const p=document.createElement('span'); p.className='pawstep'; p.innerHTML=PAWSVG;
      const x=r.left+6+(i%2?14:0), y=r.top-24-i*34;
      p.style.left=x+'px'; p.style.top=y+'px'; p.style.transform='rotate('+(i%2?12:-12)+'deg)';
      p.style.animationDelay=(i*90)+'ms'; document.body.appendChild(p);
      setTimeout(()=>p.remove(),1400+i*90);
    }
    window.scrollTo({top:0,behavior:'smooth'});
  } else window.scrollTo(0,0);
});
document.querySelectorAll('.logo').forEach(l=>l.addEventListener('pointerdown',()=>{l.classList.remove('nod');void l.offsetWidth;l.classList.add('nod');setTimeout(()=>l.classList.remove('nod'),950)}));

/* 이메일 복사 */
const copyEmail=document.querySelector('#pop .copy');
let copyTimer;
copyEmail.addEventListener('click',async()=>{
  const status=pop.querySelector('[role="status"]');
  clearTimeout(copyTimer);
  try{
    await navigator.clipboard.writeText(pop.querySelector('.mail').textContent);
    copyEmail.classList.add('copied');
    status.textContent='이메일 주소를 복사했습니다.';
  }catch{
    copyEmail.classList.remove('copied');
    const range=document.createRange();
    range.selectNodeContents(document.querySelector('#pop .mail'));
    const selection=getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent='선택한 주소를 직접 복사해 주세요.';
  }
  copyTimer=setTimeout(()=>{
    copyEmail.classList.remove('copied');
    status.textContent='';
  },2200);
});

/* 테마 전환 */
{const btn=document.getElementById('theme-btn'),root=document.documentElement,mq=matchMedia('(prefers-color-scheme: dark)');
 const isDark=()=>{const t=root.getAttribute('data-theme');return t?t==='dark':mq.matches};
 const sync=()=>{const d=isDark();btn.classList.toggle('is-dark',d);btn.setAttribute('aria-label',d?'라이트 모드로 바꾸기':'다크 모드로 바꾸기');btn.title=d?'라이트 모드':'다크 모드';showStepNavTheme(d)};
 btn.addEventListener('click',()=>switchView(()=>{
   const next=isDark()?'light':'dark';
   root.setAttribute('data-theme',next);
   try{localStorage.setItem('theme',next)}catch(e){}
   sync();
 }));
 mq.addEventListener&&mq.addEventListener('change',sync);sync();}
