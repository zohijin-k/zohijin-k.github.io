const AR='<svg class="arrow" aria-hidden="true"><use href="#ar"/></svg>';
const LISTS = {
  personal: ALL.filter(id=>P[id].cat==='personal'),
  team: ALL.filter(id=>P[id].cat==='team'),
};
const VIEWS=['home','about','projects'];
const FILTERS=['projects','personal','team','awards'];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const pad=n=>String(n).padStart(2,'0');
const titleHTML=p=>esc(p.title).replace('신청·심사','<span class="nw">신청·심사</span>');

// 썸네일이 없는 카드와 프로젝트 상세에서는 원본을 사용합니다.
const THUMB_WIDTHS={
  'img/eaai-landing.webp':[360,720],
  'img/mapi-monitor.webp':[360,720],
  'img/speakup-home.webp':[360,720],
  'img/stepnav-national.webp':[360,720],
  'img/syne-home.webp':[720]
};
function coverImage(src,alt,hero,list){
  if(hero&&src==='img/stepnav-guide.webp')return `<img src="${src}" width="1920" height="1200" style="height:auto" alt="${esc(alt)}" loading="eager" decoding="async">`;
  const widths=!hero && THUMB_WIDTHS[src];
  const variants=widths && widths.map(w=>src.replace('img/','img/thumbs/').replace(/\.\w+$/, '-'+w+'.webp')+' '+w+'w');
  const sizes=list?'(max-width:680px) 75vw, min(70vw, 690px)':'(max-width:680px) 28vw, min(36vw, 332px)';
  const responsive=variants?' srcset="'+variants.join(', ')+'" sizes="'+sizes+'"':'';
  return '<img src="'+src+'"'+responsive+' alt="'+esc(alt)+'" loading="lazy" decoding="async">';
}
function coverHTML(p,hero,list){
  const whole=p.cover.whole;
  const c=whole && (hero||list) && !(hero&&whole.keepHero)
    ? {...p.cover,...whole,list:whole.img,hero:whole.img,mobile:whole.mobile}
    : p.cover;
  if(c.type==='browser'){
    const img=coverImage((hero&&c.hero)||(list&&c.list)||c.img,(hero&&c.heroAlt)||c.alt,hero,list);
    const shot=c.mobile?`<picture><source media="(max-width:700px)" srcset="${esc(c.mobile)}">${img}</picture>`:img;
    return `<div class="browser"><div class="bar"><i></i><i></i><i></i><span>${esc(c.url)}</span></div>${shot}</div>`;
  }
  if(c.type==='screen') return `<div class="screen">${coverImage(c.img,c.alt,hero,list)}</div>`;
  if(c.type==='phones'){
    const shots=c.imgs.map(([src,alt])=>{
      const image=coverImage(src,alt,hero,list);
      return `<span class="phone-shot">${c.imgs.length===3?`<span class="phone-display">${image}</span>`:image}</span>`;
    });
    return `<div class="phones${c.imgs.length===3?' rd-trio':''}">${shots.join('')}</div>`;
  }
  return `<div class="mark"><span class="mono"><span>${esc(c.label)}</span><span>${esc(p.year.split(' · ')[0])}</span></span><b>${esc(p.title)}</b><p>${esc(p.sub)}</p>${c.logo?`<img src="${c.logo}" alt="">`:''}</div>`;
}
function wcHTML(k,extra=''){const p=P[k];const gh=(p.links||[]).find(l=>l[0]==='GitHub');
  const lab=(c,b,t)=>`<p class="${c}"><b>${b}</b>${esc(t)}</p>`;
  const res=p.perf?lab('wc-aw wc-lab','성과',p.perf):p.ops?lab('wc-aw wc-lab','운영',p.ops):p.award?lab('wc-aw wc-lab','수상',p.award):'';
  return `<article class="wc"${extra}><div class="cover" style="${pcs(k)}">${coverHTML(p,false,true)}</div><h3><a class="wc-link" href="#${k}">${esc(p.title)}</a><small>${esc(p.sub)}</small></h3><div class="wc-meta"><span class="wc-chip">${esc(p.scope)}</span>${p.award?'<span class="wc-chip aw">Award</span>':''}<span>${esc(p.year)}</span></div><p>${esc(p.desc)}</p>${p.crole?lab('wc-impl wc-role','역할',p.crole):''}${p.impl?lab('wc-impl','핵심 구현',p.impl):''}${res}<div class="wc-foot"><span class="wc-tags">${p.tags.map(t=>'#'+esc(t)).join(' ')}</span>${gh?`<a class="wc-gh" href="${gh[1]}" target="_blank" rel="noopener" aria-label="${esc(p.title)} GitHub" title="GitHub"><svg class="gh-ico" aria-hidden="true"><use href="#gh"/></svg></a>`:''}</div></article>`}
function cardHTML(k){const cats=Object.keys(LISTS).filter(L=>LISTS[L].includes(k)).join(' ');return wcHTML(k,` data-cats="${cats}"`)}
const fbtns=[...document.querySelectorAll('#filters button')];
let curFilter='all';
function applyFilter(f){
  const list=document.getElementById('list-projects');
  if(!list.childElementCount)list.innerHTML=ALL.map(cardHTML).join('');
  curFilter=f;
  fbtns.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.f===f)));
  list.querySelectorAll('.wc').forEach(c=>{c.hidden=f!=='all'&&!c.dataset.cats.split(' ').includes(f)});
  for(const id of ['awards-list','years'])document.getElementById(id).hidden=f!=='awards';
  list.hidden=f==='awards';
}
const fHash=f=>'#'+(f==='all'?'projects':f);
fbtns.forEach(b=>b.addEventListener('click',()=>{
  if(curFilter===b.dataset.f)return;
  applyFilter(b.dataset.f);
  history.replaceState(null,'',fHash(b.dataset.f));
  const list=document.getElementById('list-projects');
  list.querySelectorAll('.wc:not([hidden]) .cover').forEach(window.rdFit);
  if(!reduceMotion.matches)(list.hidden?document.getElementById('awards-list'):list).animate([{opacity:.8},{opacity:1}],{duration:160,easing:'ease-out'});
}));
fbtns.forEach(b=>{const f=b.dataset.f;b.querySelector('small').textContent=f==='all'?ALL.length:f==='awards'?document.querySelectorAll('#awards-list li').length:LISTS[f].length});

/* 수상 연도 필터: 목록의 <time>에서 연도를 모아 항목을 만듭니다. */
{
  const box=document.getElementById('years'),rows=[...document.querySelectorAll('.aw-set li')];
  const yearOf=li=>li.querySelector('time').dateTime;
  const years=[...new Set(rows.map(yearOf))].sort().reverse();
  box.innerHTML='<button type="button" aria-haspopup="menu" aria-expanded="false"><span></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button><div role="menu" aria-label="수상 연도" hidden>'
    +['All years',...years].map(y=>`<button type="button" role="menuitemradio" tabindex="-1" data-y="${y}">${y}<small>${rows.filter(li=>!years.includes(y)||yearOf(li)===y).length}</small></button>`).join('')+'</div>';
  const [btn,menu]=box.children,items=[...menu.children];
  const open=o=>{menu.hidden=!o;btn.setAttribute('aria-expanded',String(o));if(o)menu.querySelector('[aria-checked="true"]').focus({preventScroll:true})};
  const pick=item=>{
    const y=item.dataset.y;
    items.forEach(x=>x.setAttribute('aria-checked',String(x===item)));
    btn.firstChild.textContent=y;btn.setAttribute('aria-label','수상 연도: '+y);
    rows.forEach(li=>{li.hidden=years.includes(y)&&yearOf(li)!==y});
    document.querySelectorAll('.aw-set').forEach(set=>{set.hidden=!set.querySelector('li:not([hidden])')});
  };
  pick(items[0]);
  btn.addEventListener('click',()=>open(menu.hidden));
  menu.addEventListener('click',e=>{const item=e.target.closest('button');if(!item)return;pick(item);open(false);btn.focus({preventScroll:true})});
  box.addEventListener('keydown',e=>{
    const step={ArrowDown:1,ArrowUp:-1}[e.key];
    if(step){e.preventDefault();if(menu.hidden)open(true);else items[(items.indexOf(document.activeElement)+step+items.length)%items.length].focus()}
    else if(e.key==='Escape'&&!menu.hidden){open(false);btn.focus({preventScroll:true})}
    else if(e.key==='Tab')open(false);
  });
  document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))open(false)});
}

/* 키보드: Esc로 연락처 창 닫기 */
document.addEventListener('keydown',e=>{if(e.key==='Escape')setPop(false)});
const scrim=document.getElementById('scrim'),pop=document.getElementById('pop');
const FOCUSABLE='a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
const setInert=(on,keep)=>{[...document.body.children].forEach(el=>{if(el===keep||el.id==='scrim'||el.tagName==='SCRIPT')return;if(on)el.setAttribute('inert','');else el.removeAttribute('inert')})};
const trapTab=(box,e)=>{if(e.key!=='Tab')return;const f=[...box.querySelectorAll(FOCUSABLE)].filter(x=>x.offsetParent!==null||x===document.activeElement);if(!f.length){e.preventDefault();return}const first=f[0],last=f[f.length-1];if(e.shiftKey&&(document.activeElement===first||!box.contains(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!box.contains(document.activeElement))){e.preventDefault();first.focus()}};
let popReturn=null;
const canFocus=el=>{if(!el||!document.contains(el)||el.closest('[hidden],[inert]'))return false;if(!el.getClientRects().length)return false;const cs=getComputedStyle(el);return cs.visibility!=='hidden'&&!el.disabled};
/* 메뉴의 유리 캡슐: 가는 방향의 앞쪽이 먼저 뻗고 뒤쪽이 따라붙습니다.
   이동 중에 다시 누르면 CSS 전환이 그 순간의 위치에서 이어집니다. */
const menu=document.getElementById('navlinks'),menuTabs=[...menu.children];
function aimMenu(slot){
  const now=Number(getComputedStyle(menu).getPropertyValue('--slot'));
  if(slot<0||slot===now)return;
  menu.dataset.to=slot>now?'right':'left';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // 늘어나는 동안에만 윗면에 옅은 반사광을 더합니다.
  menu.animate([{offset:.4,boxShadow:'inset 0 1px 1px var(--rim),inset 0 -1px 2px var(--edge),0 2px 5px var(--shade),inset 0 9px 9px -5px var(--rim)'}],{duration:375,easing:'ease-out',pseudoElement:'::before'});
}
const setPop=o=>{const was=!pop.hidden;
 if(o!==was)aimMenu(o?3:menuTabs.findIndex(a=>a.hasAttribute('aria-current')));
 pop.hidden=!o;scrim.hidden=!o;
 if(o&&!was){
   pop.scrollTop=0;
   pop.querySelector('[role="status"]').textContent='';
   pop.querySelector('.copy').classList.remove('copied');
   popReturn=document.activeElement;setInert(true,pop);requestAnimationFrame(()=>pop.querySelector('.pop-x').focus({preventScroll:true}))}
 else if(!o&&was){setInert(false);const r=popReturn;popReturn=null;const ok=canFocus(r)?r:document.querySelector('#navlinks [data-contact]');if(ok)ok.focus({preventScroll:true});if(pop.contains(document.activeElement))document.activeElement.blur()}};
scrim.addEventListener('click',()=>setPop(false));
pop.querySelector('.pop-x').addEventListener('click',()=>setPop(false));
pop.addEventListener('keydown',e=>trapTab(pop,e));
document.querySelectorAll('[data-contact]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();setPop(true)}));
